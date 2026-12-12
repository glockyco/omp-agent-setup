import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import type { ExtensionAPI, ExtensionContext, ToolResultEvent } from "@oh-my-pi/pi-coding-agent";
import type GateModule from "../plugin/extensions/notes-vault-edit-gate";

const pluginRoot = process.env.PERSONAL_PLUGIN_DIR ?? join(import.meta.dir, "..", "plugin");
const { default: notesVaultEditGate } = (await import(
	pathToFileURL(join(pluginRoot, "extensions", "notes-vault-edit-gate.ts")).href
)) as { default: typeof GateModule };

const skill = "skill://notes";
const named = "vault://notes/note.md";
const refusal = { block: true, reason: expect.stringContaining(skill) };
let home: string;
let registry: string;
let fallback: string;
let root: string;

function register(...vaults: { path: string; open?: boolean; ts?: number }[]) {
	writeFileSync(registry, JSON.stringify({ vaults: Object.fromEntries(vaults.entries()) }));
}

function bind(activeVault?: () => Promise<string | undefined>) {
	const handlers = new Map<string, (event: never, ctx: ExtensionContext) => unknown>();
	const on: ExtensionAPI["on"] = (event, handler) => handlers.set(event, handler);
	const api = { on } as ExtensionAPI;
	notesVaultEditGate(api, { home, registry, fallback, activeVault });
	const ctx = { cwd: home } as ExtensionContext;
	return {
		call(toolName: string, input: Record<string, unknown>, toolCallId = "read-id", agent = "") {
			const event = { type: "tool_call", toolName, input, toolCallId };
			return handlers.get(event.type)?.(event as never, { ...ctx, agent: { id: agent } });
		},
		result(overrides: Partial<ToolResultEvent> = {}, agent = "") {
			const event: ToolResultEvent = {
				type: "tool_result",
				toolName: "read",
				toolCallId: "read-id",
				input: { path: skill },
				content: [{ type: "text", text: "[Skill file: fixture/SKILL.md]\n\n# Notes workflow" }],
				isError: false,
				details: {},
				...overrides,
			};
			return handlers.get(event.type)?.(event as never, { ...ctx, agent: { id: agent } });
		},
		reset(type: string) {
			const handler = handlers.get(type);
			expect(handler).toBeDefined();
			handler?.({ type } as never, ctx);
		},
	};
}

beforeEach(() => {
	home = mkdtempSync(join(tmpdir(), "notes-edit-gate-"));
	registry = join(home, "obsidian.json");
	fallback = join(home, "notes");
	root = join(home, "workspace", "notes");
	mkdirSync(root, { recursive: true });
	register({ path: root, open: true, ts: 2 });
});

afterEach(() => rmSync(home, { recursive: true, force: true }));

describe("notes skill reads", () => {
	test("blocks before an exact completed read and allows normal validation afterward", async () => {
		const gate = bind();
		expect(await gate.call("write", { path: named })).toEqual({
			block: true,
			reason: expect.stringContaining("have not completed a successful read"),
		});
		gate.result();
		gate.call("read", { path: `${skill}:1-2` });
		gate.result({ input: { path: `${skill}:1-2` } });
		gate.call("read", { path: skill });
		expect(await gate.call("write", { path: named })).toEqual(refusal);
		gate.result({ toolCallId: "different-read" });
		expect(await gate.call("write", { path: named })).toEqual(refusal);
		gate.result();
		expect(await gate.call("write", { path: named })).toBeUndefined();
		expect(await gate.call("edit", { path: named })).toBeUndefined();
	});

	test.each([
		{ isError: true },
		{ input: { path: "skill://other" } },
		{ content: [] },
		{ content: [{ type: "text", text: "[Skill file: fixture/SKILL.md]" }] },
		{ details: { truncation: { truncated: true } } },
	] satisfies Partial<ToolResultEvent>[])("does not grant after invalid result %j", async result => {
		const gate = bind();
		gate.call("read", { path: skill });
		gate.result(result);
		gate.result();
		expect(await gate.call("write", { path: named })).toEqual(refusal);
	});

	test.each([
		["session_start", "session start"],
		["session_switch", "session switch"],
		["session_branch", "session branch"],
		["session_clear", "session clear"],
		["session_compact", "compaction"],
	])("drops successful and pending reads on %s", async (reset, reason) => {
		const gate = bind();
		gate.call("read", { path: skill });
		gate.reset(reset);
		gate.result();
		expect(await gate.call("write", { path: named })).toEqual(refusal);
		gate.call("read", { path: skill });
		gate.result();
		expect(await gate.call("write", { path: named })).toBeUndefined();
		gate.reset(reset);
		expect(await gate.call("edit", { path: named })).toEqual({
			block: true,
			reason: expect.stringContaining(`earlier read no longer counts after ${reason}`),
		});
		gate.call("read", { path: skill });
		gate.result();
		expect(await gate.call("edit", { path: named })).toBeUndefined();
	});

	test("keeps parent and child permissions independent", async () => {
		const parent = bind();
		const child = bind();
		parent.call("read", { path: skill });
		parent.result();
		child.result();
		expect(await parent.call("write", { path: named })).toBeUndefined();
		expect(await child.call("write", { path: named })).toEqual(refusal);
	});

	test("keeps permissions separate when an advisor shares the main runner", async () => {
		const gate = bind();
		gate.call("read", { path: skill }, "read-id", "advisor");
		gate.result();
		expect(await gate.call("write", { path: named })).toEqual(refusal);
		gate.result({}, "advisor");
		expect(await gate.call("write", { path: named }, "write-id", "advisor")).toBeUndefined();
		expect(await gate.call("write", { path: named })).toEqual(refusal);
	});
});

describe("structured notes targets", () => {
	test("resolves absolute, relative, tilde and wrapped targets, but not siblings", async () => {
		const gate = bind();
		for (const path of [
			join(root, "note.md"),
			"workspace/notes/nested/new.md",
			"~/workspace/notes/note.md",
			"[workspace/notes/note.md#E3D3]",
			...(process.platform === "win32" ? ["WORKSPACE\\NOTES\\note.md"] : []),
		]) {
			expect(await gate.call("write", { path })).toEqual(refusal);
		}
		expect(await gate.call("write", { path: "workspace/notes-other/note.md" })).toBeUndefined();
		for (const tool of ["bash", "eval", "obsidian"]) {
			expect(await gate.call(tool, { path: named })).toBeUndefined();
		}
	});

	test("finds a new file through a symlink or junction to an existing canonical parent", async () => {
		symlinkSync(root, join(home, "alias"), process.platform === "win32" ? "junction" : "dir");
		const gate = bind();
		expect(await gate.call("write", { path: "alias/new/note.md" })).toEqual(refusal);
	});

	test("selects an open notes registry match before newer closed matches, then uses the clone", async () => {
		const other = join(home, "other", "notes");
		mkdirSync(other, { recursive: true });
		mkdirSync(fallback);
		register({ path: other, ts: 10 }, { path: root, open: true, ts: 5 });
		const gate = bind();
		expect(await gate.call("write", { path: join(root, "note.md") })).toEqual(refusal);
		expect(await gate.call("write", { path: join(other, "note.md") })).toBeUndefined();
		register({ path: other, ts: 10 }, { path: root, ts: 5 });
		expect(await gate.call("write", { path: join(other, "note.md") })).toEqual(refusal);
		register();
		expect(await gate.call("write", { path: join(fallback, "note.md") })).toEqual(refusal);
		rmSync(fallback, { recursive: true });
		expect(await gate.call("write", { path: named })).toEqual(refusal);
	});

	test("resolves active aliases on demand and does not guess when lookup fails", async () => {
		let resolved: string | undefined = root;
		let calls = 0;
		const gate = bind(async () => {
			calls++;
			return resolved;
		});
		expect(await gate.call("write", { path: named })).toEqual(refusal);
		expect(await gate.call("write", { path: "vault://%6eotes/note.md" })).toEqual(refusal);
		expect(await gate.call("write", { path: "vault://other/note.md" })).toBeUndefined();
		expect(await gate.call("write", { path: "project/note.md" })).toBeUndefined();
		expect(calls).toBe(0);
		expect(await gate.call("write", { path: "vault://_/note.md" })).toEqual(refusal);
		resolved = home;
		expect(await gate.call("write", { path: "vault://_/note.md" })).toBeUndefined();
		resolved = undefined;
		expect(await gate.call("write", { path: "vault://_/note.md" })).toBeUndefined();
		gate.call("read", { path: skill });
		gate.result();
		expect(await gate.call("write", { path: "vault://_/note.md" })).toBeUndefined();
		expect(calls).toBe(3);
	});

	test("blocks the whole hashline edit on any file header or hidden move destination", async () => {
		const gate = bind();
		const paths = ["project/note.md"];
		expect(
			await gate.call("edit", {
				paths,
				input:
					'*** Begin Patch\n[project/note.md#E3D3]\nPUT 1.=1:\n+hello\nMV "workspace/notes/moved note.md"\n*** End Patch',
			}),
		).toEqual(refusal);
		expect(
			await gate.call("edit", {
				paths,
				input: "[project/note.md#E3D3]\nREM\n[workspace/notes/note.md#123A]\nREM",
			}),
		).toEqual(refusal);
		expect(await gate.call("edit", { paths: [...paths, named] })).toEqual(refusal);
	});

	test("finds the move destination after a legacy hashline header", async () => {
		const gate = bind();
		const _input = `¶project/note.md#E3D3\nMV ${named}`;
		expect(await gate.call("edit", { _input, paths: ["project/note.md"] })).toEqual(refusal);
	});

	test("finds magic edit headings without treating fenced code as a target", async () => {
		const gate = bind();
		const outside = `# project/note.md\nUse this example:\n\`\`\`\n# ${named}\n\`\`\``;
		expect(await gate.call("edit", { input: outside })).toBeUndefined();
		expect(await gate.call("edit", { input: `${outside}\n# ${named}\nChange the title.` })).toEqual(
			refusal,
		);
	});

	const hunk = "@@\n-old\n+new";
	test.each([
		["Add File", "*** Add File: workspace/notes/note.md\n+new"],
		["Update File", `*** Update File: workspace/notes/note.md\n${hunk}`],
		["Delete File", "*** Delete File: workspace/notes/note.md"],
		["Move to", `*** Update File: project/note.md\n*** Move to: workspace/notes/note.md\n${hunk}`],
	])("finds the %s target absent from normalized path metadata", async (_header, fragment) => {
		const input = `*** Begin Patch\n${fragment}\n*** End Patch`;
		const gate = bind();
		expect(await gate.call("edit", { paths: ["project/note.md"], input })).toEqual(refusal);
	});

	test("recognizes a quoted sloppy Edit File header with the all flag", async () => {
		const gate = bind();
		const input =
			'*** Edit File: "workspace/notes/with spaces.md" all\n*** Find\nold\n*** Replace\nnew';
		expect(await gate.call("edit", { input })).toEqual(refusal);
	});

	test("recognizes structured patch renames without scanning body rows", async () => {
		const gate = bind();
		const path = "project/note.md";
		expect(
			await gate.call("edit", {
				path,
				edits: [{ op: "update", rename: named, diff: "@@\n-old\n+new" }],
			}),
		).toEqual(refusal);
		expect(
			await gate.call("edit", {
				path,
				input: `[${path}#abcd]\nPUT 1.=1:\n+[${named}#FEED]\n+MV ${named}\n+*** Add File: ${named}`,
			}),
		).toBeUndefined();
		expect(
			await gate.call("edit", {
				input: `*** Begin Patch\n*** Update File: ${path}\n@@\n *** Move to: ${named}\n-old\n+new\n*** End Patch`,
			}),
		).toBeUndefined();
		expect(await gate.call("write", { path, content: `*** Add File: ${named}` })).toBeUndefined();
	});
});

describe("workbench note writes", () => {
	const wait = { action: "wait", text: "Review the draft", whom: "Jane", followUpDate: "tomorrow" };

	test.each([
		["step", { action: "step", text: "Send the draft" }],
		["wait", wait],
		["log", { action: "log", text: "today 09:30-10:00 Review" }],
	])("refuses %s until the skill read and allows it afterward", async (_action, input) => {
		const gate = bind();
		expect(await gate.call("workbench", input)).toEqual(refusal);
		gate.call("read", { path: skill });
		gate.result();
		expect(await gate.call("workbench", input)).toBeUndefined();
	});

	test.each([
		["link", { action: "link", item: "omp-agent-setup" }],
		["item", { action: "item" }],
	])("lets %s through before the skill read", async (_action, input) => {
		const gate = bind();
		expect(await gate.call("workbench", input)).toBeUndefined();
	});

	test.each([
		["session_compact", "compaction"],
		["session_switch", "session switch"],
	])("needs a new skill read after %s", async (reset, reason) => {
		const gate = bind();
		gate.call("read", { path: skill });
		gate.result();
		expect(await gate.call("workbench", wait)).toBeUndefined();
		gate.reset(reset);
		expect(await gate.call("workbench", wait)).toEqual({
			block: true,
			reason: expect.stringContaining(`earlier read no longer counts after ${reason}`),
		});
		gate.call("read", { path: skill });
		gate.result();
		expect(await gate.call("workbench", wait)).toBeUndefined();
	});
});
