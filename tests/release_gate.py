"""Isolated release gate for the personal marketplace plugin.

Installs a candidate release tree with the real OMP plugin manager into a
disposable profile and observes what a fresh OMP process actually loads:
commands, tools and system prompt through RPC, resource metadata through the
MCP URI resolver, and language-server selection through an interactive session.
No provider credential, model request, or real OMP state is involved.
Run through the native launcher:

    bun run check:installed-release
"""

import json
import os
import queue
import re
import shutil
import signal
import subprocess
import sys
import tempfile
import time
import unittest
import threading
from unittest.mock import patch

if os.name != "nt":
    import pty
from pathlib import Path

REPOSITORY = Path(__file__).resolve().parents[1]
CATALOG = Path(".omp-plugin") / "marketplace.json"
PAYLOAD = "plugin"
PLUGIN_ID = "personal@glockyco"
PACKAGE = "@glockyco/personal-omp-plugin"

SOURCE_PAYLOAD = REPOSITORY / PAYLOAD
EXTENSION_TOOLS = {"personal_commit", "vault"}
MAIL_TOOL_PREFIX = "mcp__personal_mail_"
MAIL_TOOLS = {f"{MAIL_TOOL_PREFIX}{name}" for name in ("search", "read", "thread", "save", "draft", "discard")}
MAIL_THREAD_TEMPLATE = "mail://{backend}/thread/{id}"
LANGUAGE_SERVERS = ["marksman", "markdown-oxide", "Microsoft.CodeAnalysis.LanguageServer", "svelteserver"]

# Variables that would select another profile, agent directory or provider.
LEAKING_PREFIXES = ("PI_", "OMP_", "ANTHROPIC_", "OPENAI_", "GEMINI_", "GOOGLE_", "AZURE_",
                    "AWS_", "OPENROUTER_", "XAI_", "GROQ_", "MISTRAL_", "COHERE_", "DEEPSEEK_")
LEAKING_NAMES = {
    "ANTHROPIC_API_KEY",
    "OPENAI_API_KEY",
    "GEMINI_API_KEY",
    "OPENROUTER_API_KEY",
    "XAI_API_KEY",
    "GROQ_API_KEY",
    "MISTRAL_API_KEY",
    "CLAUDE_CONFIG_DIR",
    "CODEX_HOME",
    "HOMEDRIVE",
    "HOMEPATH",
}

# RPC and interactive sessions need a selectable model. This one is local and
# unreachable, so any accidental model request fails instead of reaching a provider.
MODELS_YML = """providers:
  release-gate:
    baseUrl: http://127.0.0.1:9/v1
    api: openai-completions
    auth: none
    models:
      - id: unreachable
"""
# Use the explicit RPC tool registry instead of compact shell-command descriptions.
CONFIG_YML = """tools:
  commands: false
mcp:
  shared: false
  startupTimeoutMs: 5000
lsp:
  lazy: false
  shared: false
"""


def omp_binary():
    binary = os.environ.get("OMP_BIN", "")
    if not Path(binary).is_absolute() or not Path(binary).is_file():
        raise SystemExit("OMP_BIN must name an absolute OMP executable under test")
    return binary




class WindowsProcesses:
    """One parent snapshot, with creation times read only for the PIDs asked about."""

    def __init__(self):
        import psutil
        from psutil import _psplatform

        self.psutil = psutil
        # Process.ppid() rebuilds the whole parent map on Windows for every call,
        # so reading it per process makes one snapshot quadratic in the process count.
        self.parents = _psplatform.ppid_map()
        self.times = {}

    def created(self, pid):
        """Creation time, or None when the PID is not in the snapshot or has exited."""
        if pid not in self.parents:
            return None
        if pid not in self.times:
            try:
                self.times[pid] = self.psutil.Process(pid).create_time()
            except self.psutil.NoSuchProcess:
                self.times[pid] = None
            except self.psutil.AccessDenied:
                raise AssertionError(f"owned process query denied for PID {pid}") from None
        return self.times[pid]

    def children(self, parents):
        return [pid for pid, parent in self.parents.items() if parent in parents]

    def profile_omp(self, executable, home):
        """Find this profile's OMP images even after their launching parent has exited."""
        for candidate in self.psutil.process_iter(["name"]):
            name = candidate.info["name"]
            if not name or name.casefold() != executable.name.casefold():
                continue
            try:
                process = self.psutil.Process(candidate.pid)
                try:
                    image = Path(process.exe())
                except self.psutil.AccessDenied:
                    # The basename alone does not establish ownership.
                    continue
                if image != executable:
                    continue
                created = self.created(candidate.pid)
                if created is None:
                    continue
                process_home = process.environ().get("HOME")
                if process_home and Path(process_home) == home:
                    yield process.pid, created
            except self.psutil.NoSuchProcess:
                continue


class OwnedTree:
    """Creation-qualified Windows descendants or one Unix process group."""

    def __init__(self, pid, *, created=None):
        self.pid = pid
        self.identities = {} if created is None else {pid: created}
        self.remember()

    def remember(self):
        if os.name != "nt":
            return
        rows = WindowsProcesses()
        if not self.identities and rows.created(self.pid) is not None:
            self.identities[self.pid] = rows.created(self.pid)
        pending = {pid for pid, created in self.identities.items() if rows.created(pid) == created}
        while pending:
            # ParentProcessId survives parent exit and can name a reused PID.
            children = set()
            for pid in rows.children(pending):
                created = rows.created(pid)
                if (pid not in self.identities and created is not None
                        and created >= rows.created(rows.parents[pid])):
                    self.identities[pid] = created
                    children.add(pid)
            pending = children

    def survivors(self):
        rows = WindowsProcesses()
        return [pid for pid, created in self.identities.items() if rows.created(pid) == created]

    def taskkill(self, pid, force):
        if pid not in self.survivors():
            return
        # /T rebuilds ancestry from bare PIDs and can include unrelated processes.
        args = [str(Path(os.environ["SystemRoot"]) / "System32/taskkill.exe"), "/PID", str(pid)]
        if force:
            args.append("/F")
        result = subprocess.run(args, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=15,
                                creationflags=subprocess.CREATE_NO_WINDOW)
        if result.returncode:
            output = (result.stdout + result.stderr).strip()
            lowered = output.lower()
            alive = pid in self.survivors()
            reasons = re.findall(r"Reason:\s*([^\r\n]+)", output, re.IGNORECASE) or [output]
            expected = all("can only be terminated forcefully" in reason.lower() or
                           "child processes of this process were still running" in reason.lower()
                           for reason in reasons) and "denied" not in lowered
            if not force and expected:
                return
            if not alive and ("not found" in lowered or "no running instance" in lowered):
                return
            exiting = ("the operation attempted is not supported", "the parameter is incorrect")
            if all(reason.strip().lower().rstrip(".") in exiting for reason in reasons) and "denied" not in lowered:
                # Windows refuses termination with these reasons while the owned process exits.
                deadline = time.monotonic() + 1.0
                while alive and time.monotonic() < deadline:
                    time.sleep(.05)
                    alive = pid in self.survivors()
                if not alive:
                    return
            raise AssertionError(f"owned tree termination failed: {output}")

    def stop(self, grace=1.0, reap_root=None):
        if os.name == "nt":
            self.remember()
            for pid in reversed(self.survivors()):
                self.taskkill(pid, False)
            time.sleep(grace)
            self.remember()
            for pid in reversed(self.survivors()):
                self.taskkill(pid, True)
            # Successful taskkill requests can return before native exit is
            # observable. Require disappearance, not just a successful request.
            deadline = time.monotonic() + 1.0
            while self.survivors():
                if time.monotonic() >= deadline:
                    raise AssertionError("owned Windows subprocess tree survived force termination")
                time.sleep(.05)
        else:
            for sig in (signal.SIGTERM, signal.SIGKILL):
                if reap_root is not None:
                    reap_root()
                try:
                    try:
                        os.killpg(self.pid, sig)
                    except PermissionError:
                        # Darwin reports EPERM for a group containing only an
                        # unreaped root; retry only after our handle reaps it.
                        if reap_root is None or reap_root() is None:
                            raise
                        os.killpg(self.pid, sig)
                except ProcessLookupError:
                    return
                if sig == signal.SIGTERM:
                    time.sleep(grace)


def stop_profile_omp(executable, home):
    # OMP can start a breakaway daemon after the launch snapshot and exit
    # before the shutdown snapshot. Its image and inherited fake HOME still
    # identify it without relying on a dead parent's PID.
    deadline = time.monotonic() + 10
    while workers := list(WindowsProcesses().profile_omp(executable, home)):
        if time.monotonic() >= deadline:
            raise AssertionError(f"owned OMP workers still running for {home}: {workers}")
        for pid, created in workers:
            OwnedTree(pid, created=created).stop(grace=0)


def stop_spawned_process(process, tree=None, grace=1.0):
    """Keep query failures visible, but still stop a live, handle-owned root."""
    try:
        (tree or OwnedTree(process.pid)).stop(grace, None if os.name == "nt" else process.poll)
    except BaseException:
        alive = process.isalive() if hasattr(process, "isalive") else process.poll() is None
        if alive and os.name == "nt":
            result = subprocess.run(
                [str(Path(os.environ["SystemRoot"]) / "System32/taskkill.exe"),
                 "/PID", str(process.pid), "/F"],
                capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=15, creationflags=subprocess.CREATE_NO_WINDOW,
            )
            if result.returncode:
                raise AssertionError(f"emergency owned-root termination failed: {result.stdout}{result.stderr}")
        raise


class Terminal:
    """Continuously drains Unix PTY or native ConPTY while observing OMP."""

    def __init__(self, argv, cwd, env):
        self.output = bytearray()
        self.read_error = None
        self.main = None
        self.process = None
        self.tree = None
        try:
            if os.name == "nt":
                from winpty import PtyProcess
                from winpty.enums import Backend
                self.process = PtyProcess.spawn(argv, cwd=str(cwd), env=env, backend=Backend.ConPTY)
            else:
                self.main, secondary = pty.openpty()
                try:
                    self.process = subprocess.Popen(argv, cwd=cwd, env=env, stdin=secondary,
                                                    stdout=secondary, stderr=secondary, start_new_session=True)
                finally:
                    os.close(secondary)
            self.tree = OwnedTree(self.process.pid)
            self.reader = threading.Thread(target=self._drain, daemon=True)
            self.reader.start()
        except BaseException:
            if self.process is not None:
                try:
                    stop_spawned_process(self.process, self.tree, 0)
                finally:
                    self._close_handles()
                    if os.name != "nt":
                        self.process.wait(timeout=10)
            elif self.main is not None:
                os.close(self.main)
            raise

    def _drain(self):
        try:
            while True:
                chunk = self.process.read(65536).encode() if os.name == "nt" else os.read(self.main, 65536)
                if not chunk:
                    break
                self.output.extend(chunk)
                del self.output[:-65536]
        except EOFError:
            pass
        except OSError as error:
            # Unix PTYs report EIO when the last slave handle closes.
            if os.name == "nt" or error.errno != 5:
                self.read_error = error
        except Exception as error:
            self.read_error = error

    def alive(self):
        return self.process.isalive() if os.name == "nt" else self.process.poll() is None

    def _close_handles(self):
        if os.name == "nt":
            # pywinpty's isalive() sets closed before close() can release sockets.
            self.process.fileobj.close()
            self.process._server.close()
            self.process._thread.join(timeout=10)
            if self.process._thread.is_alive():
                self.process.pty.cancel_io()
                self.process._thread.join(timeout=10)
            if self.process._thread.is_alive():
                raise AssertionError("ConPTY reader failed to release its terminal")
            del self.process.pty
            self.process.closed = True
        elif self.main is not None:
            os.close(self.main)
            self.main = None

    def close(self):
        try:
            stop_spawned_process(self.process, self.tree)
            if os.name != "nt":
                self.process.wait(timeout=10)
            self.reader.join(timeout=10)
            if self.reader.is_alive():
                raise AssertionError("terminal output did not drain after owned-tree termination")
            if self.read_error:
                raise AssertionError(f"terminal output failed: {self.read_error}")
        finally:
            self._close_handles()


class Profile:
    """A disposable OMP home with a candidate release tree and a work directory."""

    def __init__(self):
        self.root = Path(tempfile.mkdtemp(prefix="personal release gate "))
        try:
            self.root = Path(os.path.realpath(self.root, strict=True))
            self._prepare()
        except BaseException:
            self.close()
            raise

    def _prepare(self):
        self.home = self.root / "home"
        self.work = self.home / "work"
        self.bin = self.root / "bin"
        self.release = self.home / "release"
        self.temp = self.root / "temp"
        self.bun = shutil.which("bun")
        if not self.bun:
            raise AssertionError("the pinned development Bun is required for release probes")
        for path in (self.home / ".omp" / "agent", self.work, self.bin, self.temp,
                     self.home / "AppData/Roaming", self.home / "AppData/Local"):
            path.mkdir(parents=True)
        (self.home / ".omp" / "agent" / "models.yml").write_text(MODELS_YML)
        (self.home / ".omp" / "agent" / "config.yml").write_text(CONFIG_YML)
        shutil.copytree(REPOSITORY / CATALOG.parent, self.release / CATALOG.parent)
        shutil.copytree(SOURCE_PAYLOAD, self.release / PAYLOAD, symlinks=True)
        # A Nix check reads the repository from the read-only store; the
        # candidate copy must stay editable for version bumps and damage.
        for path in [self.release, *self.release.rglob("*")]:
            path.chmod(path.stat().st_mode | 0o200)
        self.lsp_log = self.root / "lsp.log"

    def close(self):
        if os.name == "nt" and (binary := os.environ.get("OMP_BIN")):
            stop_profile_omp(Path(binary).resolve(), self.root / "home")
        shutil.rmtree(self.root)

    def environment(self, path=None):
        env = {
            key: value
            for key, value in os.environ.items()
            if key.upper() not in LEAKING_NAMES and not key.upper().startswith(LEAKING_PREFIXES)
        }
        env.update(
            HOME=str(self.home),
            USERPROFILE=str(self.home),
            APPDATA=str(self.home / "AppData/Roaming"),
            LOCALAPPDATA=str(self.home / "AppData/Local"),
            TEMP=str(self.temp),
            TMP=str(self.temp),
            XDG_CONFIG_HOME=str(self.home / ".config"),
            XDG_DATA_HOME=str(self.home / ".local" / "share"),
            XDG_CACHE_HOME=str(self.home / ".cache"),
            XDG_STATE_HOME=str(self.home / ".local" / "state"),
            TMPDIR=str(self.temp),
            TERM="xterm-256color",
            PATH=path if path is not None else os.pathsep.join(
                (str(self.bin), str(Path(sys.executable).parent), os.environ.get("PATH", ""))
            ),
            PI_SKIP_VERSION_CHECK="1",
            PYTHONUTF8="1",
            RELEASE_GATE_LSP_LOG=str(self.lsp_log),
        )
        return env

    def omp(self, *args, check=True):
        process = subprocess.Popen(
            [omp_binary(), *args], cwd=self.work, env=self.environment(),
            stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True,
            encoding="utf-8", errors="replace", start_new_session=os.name != "nt",
        )
        tree = None
        try:
            tree = OwnedTree(process.pid)
            stdout, stderr = process.communicate(timeout=120)
            result = subprocess.CompletedProcess(process.args, process.returncode, stdout, stderr)
        finally:
            try:
                stop_spawned_process(process, tree, 0 if process.poll() is not None else 1)
                process.wait(timeout=10)
            finally:
                process.stdout.close()
                process.stderr.close()
        if check and result.returncode != 0:
            raise AssertionError(f"omp {' '.join(args)} failed: {result.stdout}{result.stderr}")
        return result

    def set_version(self, version):
        catalog_path = self.release / CATALOG
        catalog = json.loads(catalog_path.read_text())
        for entry in catalog["plugins"]:
            entry["version"] = version
        catalog_path.write_text(json.dumps(catalog, indent="\t") + "\n")
        manifest_path = self.release / PAYLOAD / "package.json"
        manifest = json.loads(manifest_path.read_text())
        manifest["version"] = version
        manifest_path.write_text(json.dumps(manifest, indent="\t") + "\n")

    def manager(self, *args):
        """Run a plugin-manager command, retrying the Windows rename refusals of freshly copied caches."""
        for attempt in range(4):
            result = self.omp(*args, check=False)
            output = result.stdout + result.stderr
            # OMP renames a just-copied staging directory into place without retrying, and Windows
            # refuses that rename with EPERM while another process, such as a scanner, holds a new file.
            if result.returncode == 0 or os.name != "nt" or "EPERM" not in output or attempt == 3:
                break
            time.sleep(2)
        if result.returncode != 0:
            raise AssertionError(f"omp {' '.join(args)} failed: {output}")
        return result

    def install(self):
        if self.installed():
            raise AssertionError("disposable profile must have an empty plugin list before installation")
        self.manager("plugin", "marketplace", "add", str(self.release))
        self.manager("plugin", "install", "--scope", "user", PLUGIN_ID)

    def upgrade(self):
        self.manager("plugin", "marketplace", "update", "glockyco")
        self.manager("plugin", "upgrade", "--scope", "user", PLUGIN_ID)

    def installed(self):
        listing = json.loads(self.omp("plugin", "list", "--json").stdout)
        installed = [
            (entry, plugin["id"])
            for plugin in listing.get("marketplace", [])
            for entry in plugin.get("entries", [])
        ]
        for entry, identifier in installed:
            path = Path(entry["installPath"]).resolve()
            if not path.is_relative_to(self.root.resolve()):
                raise AssertionError(f"foreign plugin path discovered for {identifier}: {path}")
        return installed

    def probe_path(self, name):
        return self.bin / (name + (".exe" if os.name == "nt" else ""))

    def restricted_path(self):
        paths = [str(self.bin), str(Path(omp_binary()).parent)]
        paths.extend([str(Path(os.environ["SystemRoot"]) / "System32")] if os.name == "nt"
                     else ["/bin", "/usr/bin"])
        return os.pathsep.join(paths)

    def language_server_probes(self, names):
        executable = self.root / ("lsp-probe.exe" if os.name == "nt" else "lsp-probe")
        if not executable.exists():
            source = self.root / "lsp-probe.ts"
            source.write_text(
                'import { appendFileSync } from "node:fs";\n'
                'import { basename } from "node:path";\n'
                'appendFileSync(process.env.RELEASE_GATE_LSP_LOG!, JSON.stringify({'
                'name: basename(process.execPath).replace(/\\.exe$/i, ""), '
                'args: process.argv.slice(2)}) + "\\n");\n'
                'setInterval(() => {}, 1000);\n'
            )
            result = subprocess.run([self.bun, "build", "--compile", str(source), "--outfile", str(executable)],
                                    env=self.environment(), capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=120)
            if result.returncode:
                raise AssertionError(f"native LSP probe compilation failed: {result.stdout}{result.stderr}")
        for name in names:
            probe = self.probe_path(name)
            probe.unlink(missing_ok=True)
            os.link(executable, probe)
            if os.name != "nt":
                probe.chmod(0o755)


def rpc_observe(profile):
    """Return the registry and prompt from a bounded, continuously drained RPC session."""
    process = subprocess.Popen(
        [omp_binary(), "--mode", "rpc", "--no-ui"], cwd=profile.work, env=profile.environment(),
        stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True,
        encoding="utf-8", errors="replace",
        start_new_session=os.name != "nt",
    )
    tree = None
    frames = []
    lines = queue.Queue()
    stderr = []

    def drain(stream, sink):
        try:
            for line in stream:
                sink(line)
        finally:
            if stream is process.stdout:
                lines.put(None)

    readers = [threading.Thread(target=drain, args=(process.stdout, lines.put), daemon=True),
               threading.Thread(target=drain, args=(process.stderr, stderr.append), daemon=True)]
    for reader in readers:
        reader.start()

    def response(identifier=None):
        deadline = time.monotonic() + 60
        while time.monotonic() < deadline:
            try:
                line = lines.get(timeout=min(0.25, max(0.001, deadline - time.monotonic())))
            except queue.Empty:
                continue
            if line is None:
                break
            try:
                frame = json.loads(line)
            except json.JSONDecodeError:
                continue
            frames.append(frame)
            if (identifier is None and frame.get("type") == "ready") or (
                    identifier is not None and frame.get("id") == identifier):
                if frame.get("success") is False:
                    raise AssertionError(f"RPC {identifier} failed: {frame}")
                return frame.get("data", {})
        raise AssertionError(f"no RPC {identifier or 'ready'} response; stderr: {''.join(stderr)[-2000:]}")

    def send(identifier, kind):
        process.stdin.write(json.dumps({"id": identifier, "type": kind}) + "\n")
        process.stdin.flush()
        return response(identifier)

    try:
        tree = OwnedTree(process.pid)
        response()
        commands = send("commands", "get_available_commands")["commands"]
        state = send("state", "get_state")
        tools = {tool["name"] for tool in state["dumpTools"]}
        prompt = "\n".join(state["systemPrompt"])
    finally:
        process.stdin.close()
        try:
            stop_spawned_process(process, tree)
            process.wait(timeout=10)
            for reader in readers:
                reader.join(timeout=10)
                if reader.is_alive():
                    raise AssertionError("RPC output did not drain after tree termination")
        finally:
            process.stdout.close()
            process.stderr.close()
    errors = [frame for frame in frames if "error" in str(frame.get("type", "")).lower()]
    return commands, tools, prompt, errors


def capability_findings(commands, tools, prompt, errors):
    """Name capabilities that failed to load from the reference payload."""
    findings = []
    for command in commands:
        name = command["name"]
        if re.search(r"(?:^|:)opsx[-:]", name):
            findings.append(f"retired OpenSpec command registered: {name}")
    for tool in sorted((EXTENSION_TOOLS | MAIL_TOOLS) - tools):
        findings.append(f"tool {tool} not registered")
    for tool in sorted(tools - MAIL_TOOLS):
        if tool.startswith(MAIL_TOOL_PREFIX):
            findings.append(f"unexpected mail tool registered: {tool}")
    skills_block = prompt.split("<skills>", 1)[-1].split("</skills>", 1)[0]
    for skill in sorted((SOURCE_PAYLOAD / "skills").glob("*/SKILL.md")):
        if f"- {skill.parent.name}:" not in skills_block:
            findings.append(f"skill {skill.parent.name} not discovered")
    prompt_lines = set(prompt.splitlines())
    for rule in sorted((SOURCE_PAYLOAD / "rules").glob("*.md")):
        # Use the source heading as the load marker, not a second copy of policy.
        heading = next(line for line in rule.read_text(encoding="utf-8").splitlines() if line.startswith("# "))
        if heading not in prompt_lines:
            findings.append(f"always-applied rule {rule.stem} not in the system prompt")
    findings.extend(f"extension error: {error}" for error in errors)
    return findings


def mail_thread_findings(profile):
    # An unadvertised URI returns OMP's live resource catalog after discovery.
    # It cannot match a mail thread, so OMP never calls resources/read on mail.
    result = profile.omp("read", "mcp://release-gate://unadvertised", check=False)
    if result.returncode == 0 or f"{MAIL_THREAD_TEMPLATE} (personal:mail, template)" not in result.stderr:
        return [f"mail thread template not discovered: {result.stdout}{result.stderr}"]
    return []


def language_servers_started(profile, expected, path=None, settle=4.0, deadline=40.0):
    """Observe every required native probe before evaluating server selection."""
    profile.lsp_log.unlink(missing_ok=True)
    terminal = Terminal([omp_binary()], profile.work, profile.environment(path))
    started = time.monotonic()
    first_spawn = None
    observed = set()
    try:
        while time.monotonic() - started < deadline:
            if profile.lsp_log.exists():
                # A concurrent append is observable only after its complete newline.
                observed = {json.loads(line)["name"]
                            for line in profile.lsp_log.read_text().split("\n")[:-1]}
                if first_spawn is None and observed:
                    first_spawn = time.monotonic()
            if (first_spawn is not None and time.monotonic() - first_spawn >= settle
                    and expected <= observed):
                break
            if not terminal.alive():
                raise AssertionError(f"OMP terminal exited early: {terminal.output.decode(errors='replace')[-2000:]}")
            terminal.tree.remember()
            time.sleep(0.2)
        else:
            raise AssertionError(f"LSP observation timed out (missing {sorted(expected - observed)}): "
                                 f"{terminal.output.decode(errors='replace')[-2000:]}")
    finally:
        terminal.close()
    servers = {}
    for line in profile.lsp_log.read_text().splitlines():
        row = json.loads(line)
        servers[row["name"]] = row["args"]
    return servers


def language_server_findings(servers):
    """Checks the selection that the personal LSP overrides must produce in the full fixture."""
    findings = []
    if "marksman" in servers:
        findings.append("Marksman is active although the personal overrides disable it")
    if servers.get("markdown-oxide") != []:
        findings.append(f"Markdown Oxide was not selected with exact argv: {servers.get('markdown-oxide')}")
    if servers.get("Microsoft.CodeAnalysis.LanguageServer") != ["--stdio", "--autoLoadProjects"]:
        findings.append(f"Roslyn override not applied: {servers.get('Microsoft.CodeAnalysis.LanguageServer')}")
    if servers.get("svelteserver") != ["--stdio"]:
        findings.append(f"Svelte was not selected by svelte.config.js with exact argv: {servers.get('svelteserver')}")
    return findings


def full_language_fixture(profile):
    (profile.work / ".git").mkdir(exist_ok=True)
    (profile.work / "README.md").write_text("# Fixture\n")
    (profile.work / "svelte.config.js").write_text("export default {};\n")
    (profile.work / "fixture.csproj").write_text("<Project />\n")
    profile.language_server_probes(LANGUAGE_SERVERS)


def payload_files(root):
    return {
        path.relative_to(root).as_posix()
        for path in root.rglob("*")
        if path.is_file() and path != root / ".lsp.json"
    }


def cache_findings(path):
    expected = payload_files(SOURCE_PAYLOAD)
    cached = payload_files(path)
    findings = [f"installed payload missing: {name}" for name in sorted(expected - cached)]
    findings.extend(f"unexpected installed file: {name}" for name in sorted(cached - expected))
    for name in sorted(expected & cached):
        source = SOURCE_PAYLOAD / name
        installed = path / name
        if not os.access(installed, os.R_OK):
            findings.append(f"installed payload not readable: {name}")
        elif installed.read_bytes() != source.read_bytes():
            findings.append(f"installed payload changed: {name}")
        if os.name != "nt" and os.access(source, os.X_OK) and not os.access(installed, os.X_OK):
            findings.append(f"installed payload not executable: {name}")
    return findings


class InstalledRelease(unittest.TestCase):
    """The candidate release installs, loads completely, and runs from the installed cache."""

    @classmethod
    def setUpClass(cls):
        cls.profile = Profile()
        cls.addClassCleanup(cls.profile.close)
        cls.profile.install()
        cls.version = json.loads((REPOSITORY / CATALOG).read_text())["plugins"][0]["version"]


    def install_path(self):
        installed = self.profile.installed()
        self.assertEqual(len(installed), 1, installed)
        entry, identifier = installed[0]
        self.assertEqual(identifier, PLUGIN_ID)
        self.assertEqual(entry["scope"], "user")
        self.assertEqual(entry["version"], self.version)
        return Path(entry["installPath"])

    def test_listed_once_from_the_manager_cache(self):
        path = self.install_path()
        cache = self.profile.home / ".omp" / "plugins" / "cache"
        self.assertTrue(path.is_relative_to(cache), path)

    def test_scratch_beneath_a_configured_ancestor_does_not_discover_its_plugins(self):
        with tempfile.TemporaryDirectory(prefix="configured release ancestor ") as directory:
            ancestor = Path(directory)
            registry = ancestor / ".omp" / "plugins" / "installed_plugins.json"
            registry.parent.mkdir(parents=True)
            shutil.copyfile(self.profile.home / ".omp" / "plugins" / "installed_plugins.json", registry)
            root = ancestor / "physical scratch"
            root.mkdir()
            alias = ancestor / "nested scratch alias"
            subprocess.run(
                [self.profile.bun, "-e",
                 'import {symlinkSync} from "node:fs"; '
                 'symlinkSync(process.argv[1], process.argv[2], '
                 'process.platform === "win32" ? "junction" : "dir");',
                 str(root), str(alias)],
                cwd=self.profile.home, env=self.profile.environment(),
                check=True, capture_output=True, text=True,
            )
            with patch.object(tempfile, "mkdtemp", return_value=str(alias)):
                profile = Profile()
            try:
                self.assertTrue(profile.work.is_relative_to(profile.home))
                self.assertTrue(profile.release.is_relative_to(profile.home))
                self.assertEqual(profile.installed(), [])
                profile.install()
                [(entry, identifier)] = profile.installed()
                self.assertEqual(identifier, PLUGIN_ID)
                self.assertTrue(Path(entry["installPath"]).resolve().is_relative_to(root.resolve()))
            finally:
                profile.close()

    def test_cache_holds_the_complete_payload(self):
        path = self.install_path()
        self.assertEqual(cache_findings(path), [])
        delivered = json.loads((path / ".lsp.json").read_text())
        declared = json.loads((SOURCE_PAYLOAD / "lsp" / "lsp.json").read_text())
        self.assertEqual(delivered["servers"], declared["servers"])

    def test_fresh_session_exposes_every_capability(self):
        self.assertEqual(capability_findings(*rpc_observe(self.profile)), [])
        self.assertEqual(mail_thread_findings(self.profile), [])

    def test_language_server_overrides_select_servers(self):
        full_language_fixture(self.profile)
        servers = language_servers_started(self.profile, set(LANGUAGE_SERVERS) - {"marksman"})
        self.assertEqual(language_server_findings(servers), [], servers)

    def test_executables_without_svelte_or_roslyn_markers_are_not_selected(self):
        profile = Profile()
        self.addCleanup(profile.close)
        profile.install()
        (profile.work / ".git").mkdir()
        (profile.work / "README.md").write_text("# Fixture\n")
        profile.language_server_probes(LANGUAGE_SERVERS)
        servers = language_servers_started(profile, {"markdown-oxide"}, path=profile.restricted_path())
        self.assertEqual(servers.get("markdown-oxide"), [])
        self.assertNotIn("svelteserver", servers)
        self.assertNotIn("Microsoft.CodeAnalysis.LanguageServer", servers)
        self.assertNotIn("marksman", servers)

    def test_svelte_marker_without_its_executable_is_not_selected(self):
        profile = Profile()
        self.addCleanup(profile.close)
        profile.install()
        full_language_fixture(profile)
        profile.probe_path("svelteserver").unlink()
        servers = language_servers_started(profile, {"markdown-oxide", "Microsoft.CodeAnalysis.LanguageServer"},
                                           path=profile.restricted_path())
        self.assertNotIn("svelteserver", servers)
        self.assertEqual(servers.get("Microsoft.CodeAnalysis.LanguageServer"), ["--stdio", "--autoLoadProjects"])
        self.assertEqual(servers.get("markdown-oxide"), [])
        self.assertNotIn("marksman", servers)

    def test_svelte_and_roslyn_need_their_markers_and_executables(self):
        # package.json alone selects the built-in Svelte server, not the override;
        # a C# marker without the Roslyn executable must not start Roslyn.
        work = self.profile.work
        for name in ("svelte.config.js",):
            (work / name).unlink(missing_ok=True)
        (work / ".git").mkdir(exist_ok=True)
        (work / "README.md").write_text("# Fixture\n")
        (work / "package.json").write_text("{}\n")
        (work / "fixture.csproj").write_text("<Project />\n")
        self.profile.language_server_probes(["marksman", "markdown-oxide", "svelteserver"])
        self.profile.probe_path("Microsoft.CodeAnalysis.LanguageServer").unlink(missing_ok=True)
        restricted = self.profile.restricted_path()
        servers = language_servers_started(self.profile, {"markdown-oxide"}, path=restricted)
        self.assertIn("markdown-oxide", servers)
        self.assertNotIn("svelteserver", servers)
        self.assertNotIn("Microsoft.CodeAnalysis.LanguageServer", servers)
        self.assertNotIn("marksman", servers)

    def test_python_behavior_against_the_installed_cache(self):
        env = {**self.profile.environment(), "PERSONAL_PLUGIN_DIR": str(self.install_path()),
               "PYTHONDONTWRITEBYTECODE": "1"}
        python = subprocess.run(
            [sys.executable, "-m", "unittest", "test_fetch_pdf", "test_mail_server", "test_release_terminal",
             "test_search_index", "test_survey"],
            cwd=REPOSITORY / "tests",
            env=env,
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=600,
        )
        self.assertEqual(python.returncode, 0, python.stdout + python.stderr)


class LostCapabilities(unittest.TestCase):
    """Negative controls: each damaged candidate must fail on the capability it lost."""

    def setUp(self):
        self.profile = Profile()
        self.addCleanup(self.profile.close)

    def findings_after(self, damage):
        damage(self.profile.release)
        self.profile.install()
        return capability_findings(*rpc_observe(self.profile))

    def test_malformed_catalog_fails_installation(self):
        (self.profile.release / CATALOG).write_text("{")
        with self.assertRaises(AssertionError):
            self.profile.install()

    def test_missing_extension_entry(self):
        def damage(release):
            manifest_path = release / PAYLOAD / "package.json"
            manifest = json.loads(manifest_path.read_text())
            manifest["omp"]["extensions"] = ["./extensions/personal-commit.ts"]
            manifest_path.write_text(json.dumps(manifest))

        findings = self.findings_after(damage)
        self.assertIn("tool vault not registered", findings)

    def test_missing_extension_module(self):
        findings = self.findings_after(lambda release: (release / PAYLOAD / "extensions" / "personal-commit.ts").unlink())
        self.assertIn("tool personal_commit not registered", findings)

    def test_mail_declaration_with_a_broken_launcher_does_not_discover_tools(self):
        def damage(release):
            config = release / PAYLOAD / ".mcp.json"
            manifest = json.loads(config.read_text())
            manifest["mcpServers"]["mail"]["args"] = ["${CLAUDE_PLUGIN_ROOT}/mail/missing.py"]
            config.write_text(json.dumps(manifest))

        findings = self.findings_after(damage)
        self.assertTrue({f"tool {tool} not registered" for tool in MAIL_TOOLS}.issubset(findings), findings)
        self.assertTrue(mail_thread_findings(self.profile))

    def test_retired_openspec_command_is_rejected(self):
        def damage(release):
            commands = release / PAYLOAD / "commands"
            commands.mkdir()
            (commands / "opsx-apply.md").write_text("---\ndescription: Retired command\n---\nDo not run.")

        findings = self.findings_after(damage)
        self.assertIn("retired OpenSpec command registered: personal:opsx-apply", findings)

    def test_missing_openspec_router_is_rejected(self):
        findings = self.findings_after(
            lambda release: (release / PAYLOAD / "skills" / "openspec" / "SKILL.md").unlink()
        )
        self.assertIn("skill openspec not discovered", findings)

    def test_missing_skill(self):
        findings = self.findings_after(
            lambda release: shutil.rmtree(release / PAYLOAD / "skills" / "commit-policy")
        )
        self.assertIn("skill commit-policy not discovered", findings)

    def test_missing_notes_skill(self):
        findings = self.findings_after(lambda release: shutil.rmtree(release / PAYLOAD / "skills" / "notes"))
        self.assertIn("skill notes not discovered", findings)
        self.assertNotIn("skill weekly-review not discovered", findings)

    def test_missing_rule(self):
        findings = self.findings_after(lambda release: (release / PAYLOAD / "rules" / "personal-policy.md").unlink())
        self.assertIn("always-applied rule personal-policy not in the system prompt", findings)

    def test_missing_and_changed_skill_assets_are_visible_in_the_cache(self):
        skill = Path("skills/research-paper-writing")
        missing = skill / "references/introduction.md"
        changed = skill / "references/examples/index.md"
        (self.profile.release / PAYLOAD / missing).unlink()
        (self.profile.release / PAYLOAD / changed).write_text("# Incomplete index\n")
        self.profile.install()
        [(entry, _)] = self.profile.installed()
        self.assertEqual(cache_findings(Path(entry["installPath"])), [
            f"installed payload missing: {missing.as_posix()}",
            f"installed payload changed: {changed.as_posix()}",
        ])

    def test_catalog_without_lsp_delivery_keeps_marksman(self):
        catalog_path = self.profile.release / CATALOG
        catalog = json.loads(catalog_path.read_text())
        for entry in catalog["plugins"]:
            entry.pop("lspServers", None)
        catalog_path.write_text(json.dumps(catalog))
        self.profile.install()
        full_language_fixture(self.profile)
        findings = language_server_findings(language_servers_started(self.profile, {"marksman"}))
        self.assertIn("Marksman is active although the personal overrides disable it", findings)


class Upgrades(unittest.TestCase):
    """Catalog refresh plus the explicit user-scoped upgrade installs a newer release."""

    def setUp(self):
        self.profile = Profile()
        self.addCleanup(self.profile.close)
        self.profile.set_version("0.0.1")
        self.profile.install()
        self.profile.set_version("0.0.2")

    def test_upgrade_installs_the_newer_version_completely(self):
        self.profile.upgrade()
        [(entry, _)] = self.profile.installed()
        self.assertEqual(entry["version"], "0.0.2")
        self.assertIn("0.0.2", entry["installPath"])
        self.assertEqual(capability_findings(*rpc_observe(self.profile)), [])

    def test_forward_rollback_restores_a_bad_release(self):
        # 0.0.2 ships without the rule; the fix republishes known-good content as 0.0.3.
        rule = self.profile.release / PAYLOAD / "rules" / "personal-policy.md"
        good = rule.read_text()
        rule.unlink()
        self.profile.upgrade()
        self.assertIn(
            "always-applied rule personal-policy not in the system prompt",
            capability_findings(*rpc_observe(self.profile)),
        )
        rule.write_text(good)
        self.profile.set_version("0.0.3")
        self.profile.upgrade()
        [(entry, _)] = self.profile.installed()
        self.assertEqual(entry["version"], "0.0.3")
        self.assertEqual(capability_findings(*rpc_observe(self.profile)), [])

    def test_upgrade_keeps_disabled_state_and_settings(self):
        self.profile.omp("plugin", "disable", "--scope", "user", PLUGIN_ID)
        self.profile.omp("plugin", "config", "set", PACKAGE, "release-gate", "kept")
        self.profile.upgrade()
        [(entry, _)] = self.profile.installed()
        self.assertEqual(entry["version"], "0.0.2")
        self.assertIs(entry.get("enabled"), False)
        lock = json.loads((self.profile.home / ".omp" / "plugins" / "omp-plugins.lock.json").read_text())
        self.assertEqual(lock["settings"].get(PACKAGE), {"release-gate": "kept"})
        _, tools, prompt, _ = rpc_observe(self.profile)
        # Disabled means intentionally hidden, not lost: enabling restores everything.
        self.assertNotIn("- openspec:", prompt)
        self.assertFalse(tools.intersection(EXTENSION_TOOLS | MAIL_TOOLS), tools)
        self.profile.omp("plugin", "enable", "--scope", "user", PLUGIN_ID)
        self.assertEqual(capability_findings(*rpc_observe(self.profile)), [])


if __name__ == "__main__":
    # Native launchers enforce the exact official pin; the retained flake supplies its locked OMP.
    unittest.main(verbosity=2)
