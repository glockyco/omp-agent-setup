"""Native terminal/owned-tree failure controls; no OMP or provider is required."""
from contextlib import nullcontext
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import time
import unittest
from types import SimpleNamespace
from unittest.mock import Mock, patch

from release_gate import (
    OwnedTree,
    Profile,
    Terminal,
    WindowsProcesses,
    language_servers_started,
    owned_windows_handles,
    rpc_observe,
    stop_spawned_process,
    stop_windows_processes,
)


class TerminalTests(unittest.TestCase):
    @staticmethod
    def fake_psutil(parents, times):
        class NoSuchProcess(Exception):
            pass

        class AccessDenied(Exception):
            pass

        def process(pid):
            def create_time():
                value = times[pid]
                if isinstance(value, type) and issubclass(value, Exception):
                    raise value()
                return value
            return SimpleNamespace(create_time=create_time)

        ppid_map = Mock(return_value=parents)
        process = Mock(side_effect=process)
        platform = SimpleNamespace(ppid_map=ppid_map)
        module = SimpleNamespace(_psplatform=platform, Process=process,
                                 NoSuchProcess=NoSuchProcess, AccessDenied=AccessDenied)
        return module, ppid_map, process

    def test_windows_process_snapshot_reads_parents_once_and_times_on_demand(self):
        module, ppid_map, process = self.fake_psutil({1: 0, 10: 1, 11: 1, 20: 2}, {1: 50.0, 10: 100.0, 11: 90.0})
        with patch.dict(sys.modules, {"psutil": module, "psutil._psplatform": module._psplatform}), patch(
            "release_gate.subprocess.run", side_effect=AssertionError("snapshot spawned a process")
        ):
            rows = WindowsProcesses()
            self.assertEqual(sorted(rows.children({1})), [10, 11])
            self.assertEqual(rows.created(10), 100.0)
            self.assertEqual(rows.created(10), 100.0)
            self.assertIsNone(rows.created(99))
        ppid_map.assert_called_once()
        self.assertEqual([call.args for call in process.call_args_list], [(10,)])

    def test_windows_process_snapshot_keeps_query_failures_visible(self):
        times = {}
        module, _, _ = self.fake_psutil({10: 1, 11: 1}, times)
        times.update({10: module.AccessDenied, 11: module.NoSuchProcess})
        with patch.dict(sys.modules, {"psutil": module, "psutil._psplatform": module._psplatform}):
            rows = WindowsProcesses()
            with self.assertRaisesRegex(AssertionError, "query denied for PID 10"):
                rows.created(10)
            self.assertIsNone(rows.created(11))
        failing = SimpleNamespace(_psplatform=SimpleNamespace(ppid_map=Mock(side_effect=OSError("snapshot failed"))))
        with patch.dict(sys.modules, {"psutil": failing, "psutil._psplatform": failing._psplatform}):
            with self.assertRaisesRegex(OSError, "snapshot failed"):
                WindowsProcesses()

    @unittest.skipUnless(os.name == "nt", "native Windows process snapshot")
    def test_native_windows_snapshot_matches_current_process_quickly(self):
        started = time.monotonic()
        with patch("release_gate.subprocess.run", side_effect=AssertionError("snapshot spawned a process")):
            rows = WindowsProcesses()
            first = rows.created(os.getpid())
            second = WindowsProcesses().created(os.getpid())
        self.assertEqual(first, second)
        self.assertEqual(rows.parents[os.getpid()], os.getppid())
        self.assertGreater(first, 0)
        self.assertLess(time.monotonic() - started, 2)

    def test_completed_conpty_reader_releases_handles_without_cancelling_io(self):
        terminal = Terminal.__new__(Terminal)
        terminal.process = Mock(closed=False)
        reader = terminal.process._thread
        reader.is_alive.return_value = False
        pty_handle = terminal.process.pty
        pty_handle.cancel_io.side_effect = AssertionError("no pending I/O")
        with patch("release_gate.os.name", "nt"):
            terminal._close_handles()
        terminal.process.fileobj.close.assert_called_once()
        terminal.process._server.close.assert_called_once()
        reader.join.assert_called_once_with(timeout=10)
        pty_handle.cancel_io.assert_not_called()
        self.assertFalse(hasattr(terminal.process, "pty"))
        self.assertTrue(terminal.process.closed)

    def test_pending_conpty_reader_is_cancelled_and_joined_before_handle_release(self):
        terminal = Terminal.__new__(Terminal)
        terminal.process = Mock(closed=False)
        reader = terminal.process._thread
        reader.is_alive.side_effect = [True, False]
        pty_handle = terminal.process.pty
        with patch("release_gate.os.name", "nt"):
            terminal._close_handles()
        self.assertEqual(reader.join.call_count, 2)
        pty_handle.cancel_io.assert_called_once()
        self.assertFalse(hasattr(terminal.process, "pty"))
        self.assertTrue(terminal.process.closed)

    def test_live_conpty_reader_failures_remain_visible(self):
        for failure in ("cancel", "join"):
            with self.subTest(failure=failure):
                terminal = Terminal.__new__(Terminal)
                terminal.process = Mock(closed=False)
                reader = terminal.process._thread
                reader.is_alive.return_value = True
                if failure == "cancel":
                    terminal.process.pty.cancel_io.side_effect = OSError("Element not found.")
                with patch("release_gate.os.name", "nt"):
                    with self.assertRaisesRegex(
                        OSError if failure == "cancel" else AssertionError,
                        "Element not found.|ConPTY reader failed",
                    ):
                        terminal._close_handles()
                terminal.process.fileobj.close.assert_called_once()
                terminal.process._server.close.assert_called_once()
                self.assertFalse(terminal.process.closed)

    @unittest.skipIf(os.name == "nt", "Unix process-group reaping")
    def test_exited_unreaped_root_is_reaped_before_group_cleanup(self):
        process = subprocess.Popen([sys.executable, "-c", "pass"], stdout=subprocess.PIPE, start_new_session=True)
        try:
            self.assertEqual(process.stdout.read(), b"")
            stop_spawned_process(process, grace=0)
            self.assertEqual(process.returncode, 0)
        finally:
            process.stdout.close()
            process.wait(timeout=10)

    @unittest.skipIf(os.name == "nt", "Unix process-group reaping")
    def test_group_permission_race_retries_only_after_reaping_our_root(self):
        tree = OwnedTree.__new__(OwnedTree)
        tree.pid = 123
        process = Mock(pid=123)
        process.poll.side_effect = [None, 0]
        with patch("release_gate.os.killpg", side_effect=[PermissionError("zombie group"), ProcessLookupError()]) as kill:
            stop_spawned_process(process, tree, grace=0)
        self.assertEqual(process.poll.call_count, 2)
        self.assertEqual(kill.call_count, 2)
        process.poll.side_effect = [None, None]
        with patch("release_gate.os.killpg", side_effect=PermissionError("denied")) as kill:
            with self.assertRaisesRegex(PermissionError, "denied"):
                stop_spawned_process(process, tree, grace=0)
        kill.assert_called_once()
        process.poll.side_effect = [None, 0]
        with patch("release_gate.os.killpg", side_effect=PermissionError("live group denied")) as kill:
            with self.assertRaisesRegex(PermissionError, "live group denied"):
                stop_spawned_process(process, tree, grace=0)
        self.assertEqual(kill.call_count, 2)

    def test_real_terminal_drains_and_releases_descendant_after_root_exit(self):
        with tempfile.TemporaryDirectory(prefix="terminal tree with spaces ") as directory:
            root = Path(directory)
            heartbeat = root / "heartbeat"
            ready = root / "ready"
            exit_root = root / "exit root"
            child = root / "child.py"
            child.write_text(
                "import pathlib, signal, sys, time\n"
                "if sys.platform != 'win32': signal.signal(signal.SIGTERM, signal.SIG_IGN)\n"
                "heartbeat = pathlib.Path(sys.argv[1])\n"
                "print('x' * 262144, flush=True)\n"
                "print('drain complete', flush=True)\n"
                "while True:\n"
                " heartbeat.write_text(str(time.monotonic()))\n"
                " time.sleep(.05)\n"
            )
            parent = root / "parent.py"
            parent.write_text(
                "import os, pathlib, subprocess, sys, time\n"
                "child = subprocess.Popen([sys.executable, sys.argv[1], sys.argv[2]])\n"
                "pathlib.Path(sys.argv[3]).write_text(str(child.pid))\n"
                "while not pathlib.Path(sys.argv[4]).exists(): time.sleep(.05)\n"
                "os._exit(0)\n"
            )
            unrelated = subprocess.Popen(
                [sys.executable, "-c", "import time; time.sleep(60)"],
                stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                start_new_session=os.name != "nt",
            )

            def close_unrelated():
                if unrelated.poll() is None:
                    unrelated.kill()
                unrelated.wait(timeout=10)

            self.addCleanup(close_unrelated)
            terminal = Terminal([sys.executable, str(parent), str(child), str(heartbeat), str(ready), str(exit_root)], root, dict(os.environ))
            try:
                deadline = time.monotonic() + 20
                while time.monotonic() < deadline:
                    if ready.exists() and heartbeat.exists() and b"drain complete" in terminal.output:
                        break
                    time.sleep(.05)
                else:
                    self.fail("native terminal failed to drain the fixture output")
                if os.name == "nt":
                    import _winapi

                    child_handle = _winapi.OpenProcess(_winapi.SYNCHRONIZE, False, int(ready.read_text()))
                    self.addCleanup(_winapi.CloseHandle, child_handle)
                terminal.tree.remember()
                exit_root.touch()
                deadline = time.monotonic() + 10
                while terminal.alive() and time.monotonic() < deadline:
                    time.sleep(.05)
                self.assertFalse(terminal.alive(), "fixture root failed to exit")
            finally:
                terminal.close()
            self.assertFalse(terminal.reader.is_alive())
            self.assertIsNone(unrelated.poll(), "terminal cleanup killed an unrelated session")
            self.assertIn(b"drain complete", terminal.output)
            stopped = heartbeat.read_text()
            time.sleep(.3)
            self.assertEqual(heartbeat.read_text(), stopped, "orphan descendant still runs")
            if os.name == "nt":
                self.assertEqual(_winapi.WaitForSingleObject(child_handle, 0), _winapi.WAIT_OBJECT_0)
                self.assertTrue(terminal.process.fileobj._closed)
            else:
                self.assertIsNone(terminal.main)

    def test_observation_timeout_and_failure_always_close_terminal(self):
        for failure in ("timeout", "exited", "query"):
            with self.subTest(failure=failure), tempfile.TemporaryDirectory() as directory:
                profile = Mock()
                profile.work = Path(directory)
                profile.lsp_log = profile.work / "lsp.log"
                profile.environment.return_value = {}
                terminal = Mock()
                terminal.output = b"fixture failure"
                terminal.alive.return_value = failure != "exited"
                if failure == "query":
                    terminal.tree.remember.side_effect = AssertionError("query denied")
                with patch("release_gate.Terminal", return_value=terminal), patch("release_gate.omp_binary", return_value=sys.executable):
                    with self.assertRaisesRegex(AssertionError, "timed out|exited early|query denied"):
                        language_servers_started(profile, set(), deadline=.02)
                terminal.close.assert_called_once()

    def test_observation_requires_every_expected_probe_after_the_first_settle_window(self):
        for complete in (True, False):
            with self.subTest(complete=complete), tempfile.TemporaryDirectory() as directory:
                profile = Mock()
                profile.work = Path(directory)
                profile.lsp_log = profile.work / "lsp.log"
                profile.environment.return_value = {}
                terminal = Mock(output=b"fixture output")
                terminal.alive.return_value = True
                clock = [0.0]
                early = json.dumps({"name": "svelteserver", "args": ["--stdio"]}) + "\n"
                late = json.dumps({"name": "markdown-oxide", "args": []}) + "\n"

                def advance(seconds):
                    clock[0] += seconds
                    content = early
                    if clock[0] >= 6 and complete:
                        content += late
                    elif clock[0] >= 5:
                        content += '{"name":"markdown-oxide"'
                    profile.lsp_log.write_text(content)

                with patch("release_gate.Terminal", return_value=terminal), patch("release_gate.omp_binary", return_value=sys.executable), patch("release_gate.time.monotonic", side_effect=lambda: clock[0]), patch("release_gate.time.sleep", side_effect=advance):
                    if complete:
                        servers = language_servers_started(profile, {"svelteserver", "markdown-oxide"},
                                                           deadline=10)
                        self.assertEqual(servers, {"svelteserver": ["--stdio"], "markdown-oxide": []})
                        self.assertGreaterEqual(clock[0], 6)
                        self.assertLess(clock[0], 10)
                    else:
                        with self.assertRaisesRegex(AssertionError, "timed out.*markdown-oxide"):
                            language_servers_started(profile, {"svelteserver", "markdown-oxide"},
                                                     deadline=10)
                terminal.close.assert_called_once()

    def test_cli_timeout_releases_owned_tree_and_pipe_handles(self):
        profile = Profile.__new__(Profile)
        profile.work = Path.cwd()
        profile.environment = Mock(return_value={})
        process = Mock(pid=123)
        process.poll.return_value = None
        process.communicate.side_effect = subprocess.TimeoutExpired("fixture OMP", 120)
        tree = Mock()
        with patch("release_gate.subprocess.Popen", return_value=process), patch("release_gate.omp_binary", return_value=sys.executable), patch("release_gate.OwnedTree", return_value=tree), patch("release_gate.stop_spawned_process") as stop:
            with self.assertRaises(subprocess.TimeoutExpired):
                profile.omp("plugin", "install")
        stop.assert_called_once_with(process, tree, 1)
        process.wait.assert_called_once_with(timeout=10)
        process.stdout.close.assert_called_once()
        process.stderr.close.assert_called_once()

    def test_startup_query_failure_stops_spawned_root_and_closes_handles(self):
        process = Mock(pid=123)
        process._thread.is_alive.return_value = False
        target = "winpty.PtyProcess.spawn" if os.name == "nt" else "release_gate.subprocess.Popen"
        with patch(target, return_value=process), patch("release_gate.OwnedTree", side_effect=AssertionError("query denied")), patch("release_gate.stop_spawned_process") as stop:
            with self.assertRaisesRegex(AssertionError, "query denied"):
                Terminal([sys.executable], Path.cwd(), dict(os.environ))
        stop.assert_called_once_with(process, None, 0)
        if os.name == "nt":
            process.fileobj.close.assert_called_once()
            process._server.close.assert_called_once()
            process._thread.join.assert_called_once()
        else:
            process.wait.assert_called_once_with(timeout=10)

    def test_cleanup_failure_still_releases_terminal_handles(self):
        terminal = Terminal.__new__(Terminal)
        terminal.tree = Mock()
        terminal.process = Mock()
        terminal._close_handles = Mock()
        with patch("release_gate.stop_spawned_process", side_effect=AssertionError("termination denied")):
            with self.assertRaisesRegex(AssertionError, "termination denied"):
                terminal.close()
        terminal._close_handles.assert_called_once()

    def test_windows_creation_identity_prevents_pid_reuse_kill(self):
        identities = {10: "old", 11: "child"}
        module, _, _ = self.fake_psutil({10: 0, 11: 10}, {10: "reused", 11: "child"})
        with patch.dict(sys.modules, {"psutil": module}), patch(
            "release_gate.windows_process", side_effect=lambda pid: nullcontext(pid + 100)
        ), owned_windows_handles(identities) as targets:
            self.assertEqual(targets, [(11, 111)])

    def test_windows_ancestry_rejects_processes_older_than_their_apparent_parent(self):
        tree = OwnedTree.__new__(OwnedTree)
        tree.pid = 10
        tree.identities = {}
        times = {
            10: "2026-10-26T02:00:00.0000000Z",
            11: "2026-10-26T01:00:00.0000000Z",
            12: "2026-10-26T04:00:00.0000000Z",
            13: "2026-10-26T03:00:00.0000000Z",
            14: "2026-10-26T04:00:00.0000000Z",
            15: "2026-10-26T02:00:00.0000000Z",
        }
        module, _, _ = self.fake_psutil({10: 1, 11: 10, 12: 11, 13: 10, 14: 13, 15: 13}, times)
        with patch("release_gate.os.name", "nt"), patch.dict(
            sys.modules, {"psutil": module, "psutil._psplatform": module._psplatform}
        ):
            tree.remember()
        self.assertEqual(set(tree.identities), {10, 13, 14})

    def test_windows_termination_requires_the_original_handle_to_signal(self):
        for outcome in ("exited", "denied but exited", "survives", "denied", "query failed"):
            with self.subTest(outcome=outcome):
                handle = 234
                api = Mock(WAIT_OBJECT_0=0, WAIT_TIMEOUT=258)
                final = {
                    "exited": 0,
                    "denied but exited": 0,
                    "survives": 258,
                    "denied": 258,
                    "query failed": OSError("wait failed"),
                }[outcome]
                api.WaitForSingleObject.side_effect = [api.WAIT_TIMEOUT, final]
                if outcome.startswith("denied"):
                    api.TerminateProcess.side_effect = PermissionError("access denied")
                with patch("release_gate._winapi", api, create=True):
                    if outcome in ("exited", "denied but exited"):
                        stop_windows_processes([(123, handle)])
                    else:
                        reason = {
                            "survives": "123 did not exit",
                            "denied": "access denied",
                            "query failed": "wait failed",
                        }[outcome]
                        with self.assertRaisesRegex(AssertionError if outcome == "survives" else OSError, reason):
                            stop_windows_processes([(123, handle)])
                api.TerminateProcess.assert_called_once_with(handle, 1)
                self.assertEqual([call.args[0] for call in api.WaitForSingleObject.call_args_list], [handle, handle])

    @unittest.skipUnless(os.name == "nt", "Windows RPC shutdown")
    def test_rpc_keeps_draining_until_eof_shutdown_finishes(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            finished = root / "rpc disposed"
            script = root / "rpc.py"
            script.write_text(
                "import json, pathlib, sys, time\n"
                "print(json.dumps({'type': 'ready'}), flush=True)\n"
                "for line in sys.stdin:\n"
                "    frame = json.loads(line)\n"
                "    data = {'commands': [], 'dumpTools': [], 'systemPrompt': []}\n"
                "    print(json.dumps({'type': 'response', 'id': frame['id'], 'data': data}), flush=True)\n"
                "time.sleep(2)\n"
                "print('x' * 262144, flush=True)\n"
                "pathlib.Path(sys.argv[1]).touch()\n"
            )
            popen = subprocess.Popen

            def start(argv, **kwargs):
                return popen([argv[0], str(script), str(finished)], **kwargs)

            profile = SimpleNamespace(work=root, environment=lambda: dict(os.environ))
            with patch("release_gate.omp_binary", return_value=sys.executable), patch(
                "release_gate.subprocess.Popen", side_effect=start
            ):
                rpc_observe(profile)
            self.assertTrue(finished.is_file(), "RPC was killed instead of finishing its EOF shutdown")

    def test_profile_failure_and_environment_remain_scratch_owned(self):
        profile = Profile()
        root = profile.root
        try:
            with patch.dict(os.environ, {"OPENAI_API_KEY": "never leak", "PI_AGENT_DIR": "never leak"}):
                env = profile.environment()
            self.assertNotIn("OPENAI_API_KEY", env)
            self.assertNotIn("PI_AGENT_DIR", env)
            for path in (profile.work, profile.release):
                self.assertTrue(path.is_relative_to(profile.home), path)
            for key in ("HOME", "USERPROFILE", "APPDATA", "LOCALAPPDATA", "TEMP", "TMP", "TMPDIR", "XDG_CONFIG_HOME", "XDG_DATA_HOME", "XDG_CACHE_HOME", "XDG_STATE_HOME"):
                self.assertTrue(Path(env[key]).is_relative_to(root), (key, env[key]))
        finally:
            profile.close()
        self.assertFalse(root.exists())
        with tempfile.TemporaryDirectory() as directory:
            failed = Path(directory) / "failed profile"
            failed.mkdir()
            with patch("release_gate.tempfile.mkdtemp", return_value=str(failed)), patch.object(Profile, "_prepare", side_effect=RuntimeError("candidate copy failed")):
                with self.assertRaisesRegex(RuntimeError, "candidate copy failed"):
                    Profile()
            self.assertFalse(failed.exists())
            failed.mkdir()
            with patch("release_gate.tempfile.mkdtemp", return_value=str(failed)), patch("release_gate.os.path.realpath", side_effect=OSError("scratch resolution failed")):
                with self.assertRaisesRegex(OSError, "scratch resolution failed"):
                    Profile()
            self.assertFalse(failed.exists())

    def test_profile_cleanup_reaps_orphaned_omp_without_touching_another_home(self):
        import psutil

        executable = Path(sys._base_executable).resolve()
        launcher = (
            "import subprocess, sys; "
            "worker = subprocess.Popen([sys.executable, '-c', "
            "'from pathlib import Path; import time; "
            "Path(\"ready\").touch(); time.sleep(120)'], "
            "stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, "
            "start_new_session=sys.platform != 'win32', "
            "creationflags=(subprocess.DETACHED_PROCESS | subprocess.CREATE_NEW_PROCESS_GROUP) "
            "if sys.platform == 'win32' else 0); "
            "print(worker.pid)"
        )
        # Both OMP and Nix Python can launch a different executable image.
        image = Path(psutil.Process().exe()).resolve()
        runtime = {"OMP_BIN": str(executable), "OMP_PROCESS_IMAGE": str(image)}
        with tempfile.TemporaryDirectory() as foreign_home, patch.dict(os.environ, runtime):
            profile = Profile()
            workers = []
            try:
                for cwd, home in ((profile.work, profile.home), (Path(foreign_home), Path(foreign_home))):
                    result = subprocess.run(
                        [str(executable), "-c", launcher], cwd=cwd,
                        env={**profile.environment(), "HOME": str(home)},
                        capture_output=True, text=True, timeout=10, check=True,
                    )
                    process = psutil.Process(int(result.stdout))
                    workers.append(process)
                    deadline = time.monotonic() + 5
                    while not (cwd / "ready").exists():
                        if time.monotonic() >= deadline:
                            self.fail(f"detached worker {process.pid} did not start")
                        time.sleep(.025)
                    self.assertTrue(process.is_running())
                owned, foreign = workers
                profile.close()
                owned.wait(timeout=0)
                self.assertFalse(profile.root.exists())
                self.assertTrue(foreign.is_running())
            finally:
                for process in workers:
                    if process.is_running():
                        process.kill()
                        process.wait(10)
                if profile.root.exists():
                    profile.close()

    def test_plugin_manager_retries_only_windows_rename_refusals(self):
        eperm = subprocess.CompletedProcess([], 1, "", "Error: EPERM: operation not permitted, rename 'a.staging-1' -> 'a'")
        done = subprocess.CompletedProcess([], 0, "installed", "")
        other = subprocess.CompletedProcess([], 1, "", "Error: catalog is malformed")
        profile = Profile.__new__(Profile)
        for system, results, calls, fails in (
            ("nt", [eperm, done], 2, False),
            ("nt", [eperm] * 4, 4, True),
            ("nt", [other], 1, True),
            ("posix", [eperm], 1, True),
        ):
            with self.subTest(system=system, results=len(results)):
                profile.omp = Mock(side_effect=results)
                with patch("release_gate.os.name", system), patch("release_gate.time.sleep"):
                    if fails:
                        with self.assertRaises(AssertionError):
                            profile.manager("plugin", "install")
                    else:
                        self.assertEqual(profile.manager("plugin", "install").stdout, "installed")
                self.assertEqual(profile.omp.call_count, calls)


# Run the actual helper's __main__ through explicitly addressed Python, with only
# its HTTP boundary replaced. Unknown requests fail, never reach the network.
HELPER_DRIVER = '''import io, json, os, pathlib, runpy, sys, urllib.request
fixture = json.loads(pathlib.Path(os.environ['PDF_FIXTURE']).read_text())
def urlopen(request, timeout):
    url = request.full_url
    with open(os.environ['PDF_CALLS'], 'a') as log: log.write(url + '\\n')
    if url not in fixture: raise AssertionError('unexpected network request: ' + url)
    return io.BytesIO(fixture[url].encode())
urllib.request.urlopen = urlopen
sys.argv = sys.argv[1:]
runpy.run_path(sys.argv[0], run_name='__main__')
'''


class HelperInvocationTests(unittest.TestCase):
    def test_explicit_python_acquires_from_a_cache_path_with_spaces(self):
        payload = Path(os.environ.get("PERSONAL_PLUGIN_DIR", Path(__file__).parents[1] / "plugin"))
        with tempfile.TemporaryDirectory(prefix="installed cache with spaces ") as directory:
            root = Path(directory)
            if os.environ.get("PERSONAL_PLUGIN_DIR"):
                helper = payload / "skills/research-evidence/scripts/fetch_pdf.py"
            else:
                helper = root / "research evidence" / "fetch_pdf.py"
                helper.parent.mkdir()
                shutil.copy2(payload / "skills/research-evidence/scripts/fetch_pdf.py", helper)
            self.assertIn(" ", str(helper), "fixture must execute a path containing spaces")
            fixture = root / "http fixture.json"
            calls = root / "request log"
            output = root / "paper output.pdf"
            api = "https://api.unpaywall.org/v2/10.1000/example?email=writer@example.org"
            fixture.write_text(json.dumps({
                api: json.dumps({"is_oa": True, "oa_locations": [
                    {"host_type": "repository", "version": "acceptedVersion", "url_for_pdf": "https://repository.test/paper.pdf"},
                    {"host_type": "publisher", "version": "publishedVersion", "url_for_pdf": "https://publisher.test/paper.pdf"},
                ]}),
                "https://publisher.test/paper.pdf": "%PDF-publisher fixture",
            }))
            env = {**os.environ, "PDF_FIXTURE": str(fixture), "PDF_CALLS": str(calls), "UNPAYWALL_EMAIL": "writer@example.org", "PYTHONDONTWRITEBYTECODE": "1"}
            argv = [sys.executable, "-c", HELPER_DRIVER, str(helper), "fixture_key", "--doi", "10.1000/example", "--arxiv", "2401.00001", "--out", str(output)]
            result = subprocess.run(argv, env=env, capture_output=True, text=True, timeout=30)
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            self.assertEqual(output.read_bytes(), b"%PDF-publisher fixture")
            self.assertIn("OA publisher https://publisher.test/paper.pdf", result.stdout)
            self.assertEqual(calls.read_text().splitlines(), [api, "https://publisher.test/paper.pdf"])
            output.unlink()
            calls.unlink()
            env.pop("UNPAYWALL_EMAIL")
            rejected = subprocess.run(argv, env=env, capture_output=True, text=True, timeout=30)
            self.assertEqual(rejected.returncode, 2, rejected.stderr)
            self.assertIn("UNPAYWALL_EMAIL", rejected.stderr)
            self.assertFalse(calls.exists())
            self.assertFalse(output.exists())


if __name__ == "__main__":
    unittest.main()
