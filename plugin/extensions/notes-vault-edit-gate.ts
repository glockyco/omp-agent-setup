import { execFile } from "node:child_process";
import { readFileSync, realpathSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { promisify } from "node:util";
import type { ExtensionAPI, ToolCallEvent, ToolResultEvent } from "@oh-my-pi/pi-coding-agent";

const SKILL = "skill://notes";
// Workbench's tool actions that write notes. Link and item only read the vault and the session link.
const WORKBENCH_WRITES: Record<string, true> = { step: true, wait: true, log: true };
const DARWIN_OBSIDIAN = "/Applications/Obsidian.app/Contents/MacOS/obsidian";
const runFile = promisify(execFile);

function registryPath(home: string): string {
	switch (process.platform) {
		case "win32":
			return join(
				process.env.APPDATA || join(home, "AppData", "Roaming"),
				"obsidian",
				"obsidian.json",
			);
		case "darwin":
			return join(home, "Library", "Application Support", "obsidian", "obsidian.json");
		default:
			return join(process.env.XDG_CONFIG_HOME || join(home, ".config"), "obsidian", "obsidian.json");
	}
}

function record(value: unknown): Record<string, unknown> | undefined {
	return value !== null && typeof value === "object"
		? (value as Record<string, unknown>)
		: undefined;
}

function isDirectory(path: string): boolean {
	try {
		return statSync(path).isDirectory();
	} catch {
		return false;
	}
}

function sameName(a: string, b: string): boolean {
	return process.platform === "win32" ? a.toLowerCase() === b.toLowerCase() : a === b;
}

function discoverNotesRoot(registry: string, fallback: string): string | undefined {
	let best: { path: string; open: boolean; ts: number } | undefined;
	try {
		const vaults = record(record(JSON.parse(readFileSync(registry, "utf8")))?.vaults);
		for (const value of Object.values(vaults ?? {})) {
			const entry = record(value);
			const path = entry?.path;
			if (typeof path !== "string" || !isAbsolute(path) || !sameName(basename(path), "notes")) {
				continue;
			}
			if (!isDirectory(path)) continue;
			const open = entry?.open === true;
			const ts = typeof entry?.ts === "number" ? entry.ts : 0;
			if (!best || (open && !best.open) || (open === best.open && ts > best.ts)) {
				best = { path, open, ts };
			}
		}
	} catch {
		// Obsidian may not have registered this clone or may be updating the registry.
	}
	return best?.path ?? (isDirectory(fallback) ? fallback : undefined);
}

async function activeVaultPath(): Promise<string | undefined> {
	const binary = Bun.which("obsidian") ?? (process.platform === "darwin" ? DARWIN_OBSIDIAN : null);
	if (!binary) return undefined;
	const { stdout, stderr } = await runFile(binary, ["vault", "info", "path"], {
		timeout: 2_000,
		windowsHide: true,
	});
	if (stderr.trimStart().startsWith("Error:") || stdout.trimStart().startsWith("Error:")) {
		return undefined;
	}
	const lines = stdout.trim().split(/\r?\n/);
	for (const line of lines) {
		const path = /^path[:\t]\s*(.+)$/i.exec(line.trim())?.[1];
		if (path) return path;
	}
	return lines.length === 1 ? lines[0] : undefined;
}

function canonical(path: string): string | undefined {
	const suffix: string[] = [];
	for (;;) {
		try {
			return join(realpathSync.native(path), ...suffix.reverse());
		} catch (error) {
			if (record(error)?.code !== "ENOENT") return undefined;
			const parent = dirname(path);
			if (parent === path) return undefined;
			suffix.push(basename(path));
			path = parent;
		}
	}
}

function contains(root: string, path: string): boolean {
	const offset = relative(root, path);
	return !isAbsolute(offset) && offset !== ".." && !offset.startsWith(`..${sep}`);
}

function unwrap(path: string): string {
	const trimmed = path.trimEnd();
	return /^\[(.+)#[\da-f]{4}\]$/i.exec(trimmed)?.[1] ?? /^\[([^#]+)\]$/.exec(trimmed)?.[1] ?? path;
}

function* editTargets(input: Record<string, unknown>): Generator<string> {
	if (Array.isArray(input.paths)) {
		for (const path of input.paths) if (typeof path === "string") yield path;
	}
	if (Array.isArray(input.edits)) {
		for (const entry of input.edits) {
			const rename = record(entry)?.rename;
			if (typeof rename === "string") yield rename;
		}
	}
	const patch = typeof input.input === "string" ? input.input : input._input;
	if (typeof patch !== "string") return;
	let mode: "hashline" | "patch" | "sloppy" | "magic" | undefined;
	let fenced = false;
	for (const row of patch.split(/\r?\n/)) {
		const line = row.trim();
		if (!mode || mode === "magic") {
			const header = fenced ? undefined : /^# +(\S.*?)\s*$/.exec(row)?.[1];
			if (header) {
				mode = "magic";
				yield header;
				continue;
			}
			if (mode === "magic") {
				if (line.startsWith("```")) fenced = !fenced;
				continue;
			}
		}
		if (!mode || mode === "hashline") {
			const legacy = /^¶+\s*(.*?)#[\da-f]{4}$/i.exec(line)?.[1];
			const header = legacy ?? unwrap(line);
			if (header !== line) {
				mode = "hashline";
				yield /^(["'])(.*)\1$/.exec(header)?.[2] ?? header;
				continue;
			}
			const move = /^MV\s+(.+)$/.exec(line)?.[1];
			if (mode === "hashline" && move) yield /^"(.*)"$/.exec(move)?.[1] ?? move;
			if (mode === "hashline") continue;
		}
		if (!mode || mode === "patch") {
			// In a unified hunk, one leading space denotes source content.
			const target = /^\*\*\* (?:Add File|Update File|Delete File|Move to):\s*(.+)$/.exec(
				row.trimEnd(),
			)?.[1];
			if (target) {
				mode = "patch";
				yield target;
				continue;
			}
		}
		if (mode === "patch") continue;
		const target =
			/^\*\*\* (?:Edit File|Begin Edit File|Begin File|Input - File|Patch File):\s*(.+)$/.exec(
				line,
			)?.[1];
		if (!target) continue;
		mode = "sloppy";
		if (!target.startsWith('"')) {
			yield target.replace(/\s+all$/i, "");
			continue;
		}
		try {
			const path: unknown = JSON.parse(target.replace(/"\s+all$/i, '"'));
			if (typeof path === "string") yield path;
		} catch {
			// Leave malformed headers to the built-in edit tool.
		}
	}
}

function hasSkillContent(event: ToolResultEvent): boolean {
	const details = record(event.details);
	if (event.isError || event.input.path !== SKILL || details?.truncation) return false;
	const elidedLines = record(details?.summary)?.elidedLines;
	if (typeof elidedLines === "number" && elidedLines > 0) return false;
	return event.content.some(
		block => block.type === "text" && block.text.replace(/^\[Skill file: [^\n]*\]\r?\n?/, "").trim(),
	);
}

interface GateOptions {
	home?: string;
	registry?: string;
	fallback?: string;
	activeVault?: () => Promise<string | undefined>;
}

export default function notesVaultEditGate(pi: ExtensionAPI, options: GateOptions = {}): void {
	const home = options.home ?? homedir();
	const registry = options.registry ?? registryPath(home);
	const fallback =
		options.fallback ??
		(process.platform === "win32"
			? join(home, "src", "github.com", "glockyco", "notes")
			: join(home, "notes"));
	const activeVault = options.activeVault ?? activeVaultPath;
	const pending = new Map<string, string>();
	const opened = new Set<string>();
	const invalidatedBy = new Map<string, string>();
	const reset = (why: string) => {
		for (const agent of opened) invalidatedBy.set(agent, why);
		opened.clear();
		pending.clear();
	};

	pi.on("session_start", () => reset("session start"));
	pi.on("session_switch", () => reset("session switch"));
	pi.on("session_branch", () => reset("session branch"));
	pi.on("session_clear", () => reset("session clear"));
	pi.on("session_compact", () => reset("compaction"));
	pi.on("tool_result", (event, ctx) => {
		const agent = ctx.agent?.id ?? "";
		if (event.toolName !== "read" || pending.get(event.toolCallId) !== agent) return;
		pending.delete(event.toolCallId);
		if (hasSkillContent(event)) {
			opened.add(agent);
			invalidatedBy.delete(agent);
		}
	});
	function refusal(agent: string) {
		const resetReason = invalidatedBy.get(agent);
		const context = resetReason
			? `Your earlier read no longer counts after ${resetReason}.`
			: "You have not completed a successful read in this context.";
		return {
			block: true,
			reason: `${context} Read ${SKILL} before changing notes with edit, write or Workbench's step, wait or log.`,
		};
	}

	pi.on("tool_call", (event, ctx) => {
		const agent = ctx.agent?.id ?? "";
		if (opened.has(agent)) return;
		if (event.toolName === "read" && event.input.path === SKILL) {
			pending.set(event.toolCallId, agent);
			return;
		}
		if (event.toolName === "workbench") {
			const action = event.input.action;
			return typeof action === "string" && Object.hasOwn(WORKBENCH_WRITES, action)
				? refusal(agent)
				: undefined;
		}
		if (event.toolName !== "write" && event.toolName !== "edit") return;
		return checkTargets(event, ctx.cwd, agent);
	});

	async function checkTargets(event: ToolCallEvent, cwd: string, agent: string) {
		const targets = new Set<string>();
		if (typeof event.input.path === "string") targets.add(unwrap(event.input.path));
		if (event.toolName === "edit") {
			for (const path of editTargets(event.input)) targets.add(unwrap(path));
		}
		let wantsActive = false;
		let root: string | undefined;
		let realRoot: string | undefined;
		let lookedUpRoot = false;
		function findRoot() {
			if (lookedUpRoot) return;
			lookedUpRoot = true;
			root = discoverNotesRoot(registry, fallback);
			if (root) realRoot = canonical(root);
		}
		for (const target of targets) {
			const uri = /^([a-z][\w+.-]*):\/\/([^/?#]*)/i.exec(target);
			if (uri) {
				if (uri[1]?.toLowerCase() !== "vault") continue;
				let vault: string;
				try {
					vault = decodeURIComponent(uri[2] ?? "");
				} catch {
					continue;
				}
				if (vault === "notes") return refusal(agent);
				if (vault === "_" || (vault === "" && target[uri[0].length] === "/")) wantsActive = true;
				continue;
			}
			if (!target) continue;
			findRoot();
			if (!root) continue;
			const path = resolve(cwd, /^(~[/\\]|~$)/.test(target) ? join(home, target.slice(1)) : target);
			if (contains(root, path)) return refusal(agent);
			const realPath = canonical(path);
			if (realRoot && realPath && contains(realRoot, realPath)) return refusal(agent);
		}
		if (!wantsActive) return;
		findRoot();
		if (!realRoot) return;
		try {
			const active = await activeVault();
			if (!active || !isAbsolute(active)) return;
			const realActive = canonical(active);
			if (realActive && sameName(realActive, realRoot)) return refusal(agent);
		} catch {
			// Leave an unresolved vault alias to the built-in tool.
		}
	}
}
