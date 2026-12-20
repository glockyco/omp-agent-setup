import { afterEach, expect, setDefaultTimeout, test } from "bun:test";
import {
	closeSync,
	cpSync,
	existsSync,
	mkdirSync,
	mkdtempSync,
	openSync,
	readdirSync,
	readFileSync,
	rmSync,
	statSync,
	symlinkSync,
	utimesSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { checkOpenSpec, workflowGate } from "../scripts/check-openspec.ts";
import { runHook } from "../scripts/hooks.ts";
import { openspecAdapters } from "../scripts/openspec-adapters.ts";

setDefaultTimeout(30_000);
const repository = join(import.meta.dir, "..");
const cli = join(repository, "node_modules/@fission-ai/openspec/bin/openspec.js");
const scratch: string[] = [];
function fixture(): string {
	const root = mkdtempSync(join(tmpdir(), "personal native tooling "));
	scratch.push(root);
	return root;
}
function put(root: string, path: string, content: string): void {
	const target = join(root, path);
	mkdirSync(join(target, ".."), { recursive: true });
	writeFileSync(target, content);
}
afterEach(() => {
	for (const root of scratch.splice(0)) rmSync(root, { recursive: true, force: true });
});

test("real native generation/check preserves all checkout bytes and non-OpenSpec skills", async () => {
	const root = fixture();
	put(root, "plugin/package.json", "{}");
	put(root, "plugin/skills/personal/SKILL.md", "not generated");
	put(root, "plugin/commands/opsx-propose.md", "retired");
	put(root, "openspec/config.yaml", readFileSync(join(repository, "openspec/config.yaml"), "utf8"));
	const mirrors = new Map<string, string>();
	const version = JSON.parse(readFileSync(join(repository, "package.json"), "utf8")).devDependencies[
		"@fission-ai/openspec"
	];
	put(root, "package.json", readFileSync(join(repository, "package.json"), "utf8"));
	for (const path of [".github/workflows/openspec.yml", "README.md"]) {
		const content = readFileSync(join(repository, path), "utf8");
		mirrors.set(path, content);
		put(root, path, content.replaceAll(version, "0.0.0"));
	}
	// Stale mirrors fail before trying the CLI, even when no executable is available.
	expect(await openspecAdapters(root, "check", [join(root, "unavailable-cli.js")])).toHaveLength(5);
	expect(await openspecAdapters(root, "sync", ["node", cli])).toEqual([]);
	const skillRoot = join(root, "plugin/skills");
	const generated = [
		"openspec",
		"openspec-apply-change",
		"openspec-archive-change",
		"openspec-explore",
		"openspec-propose",
		"openspec-sync-specs",
		"openspec-update-change",
	];
	expect(readdirSync(skillRoot).sort()).toEqual([...generated, "personal"]);
	expect(readdirSync(join(skillRoot, "openspec/references")).sort()).toEqual([
		"answers.md",
		"project-config.md",
		"root.md",
		"where-things-stand.md",
		"without-skills.md",
	]);
	const projectConfig = readFileSync(
		join(skillRoot, "openspec/references/project-config.md"),
		"utf8",
	);
	expect(projectConfig).toContain("skill://openspec/references/root.md");
	expect(projectConfig).toContain("only after the user approves its wording and scope");
	expect(projectConfig).toContain("stop if it escapes the selected OpenSpec root");
	expect(existsSync(join(root, "plugin/commands"))).toBe(false);
	for (const skill of generated) {
		for (const entry of readdirSync(join(skillRoot, skill), {
			recursive: true,
			withFileTypes: true,
		})) {
			if (!entry.isFile() || !entry.name.endsWith(".md")) continue;
			const text = readFileSync(join(entry.parentPath, entry.name), "utf8");
			expect(text).not.toMatch(/\/opsx[-:]/);
			expect(text).not.toContain("openspec init");
			for (const match of text.matchAll(/\/skill:([\w-]+)/g))
				expect(generated).toContain(match[1] ?? "");
		}
	}
	const rootGuide = "openspec/references/root.md";
	for (const skill of generated.filter(name => name !== "openspec")) {
		const text = readFileSync(join(skillRoot, skill, "SKILL.md"), "utf8");
		expect(text).toContain("skill://openspec/references/root.md");
		if (skill === "openspec-propose" || skill === "openspec-explore") {
			expect(text).toContain("`openspec instructions create --json` with the selected-root flags");
			expect(text).toContain("Do not run `openspec new change` without a resolved root.");
		}
	}
	for (const file of ["openspec-archive-change/SKILL.md", "openspec/references/without-skills.md"]) {
		const text = readFileSync(join(skillRoot, file), "utf8");
		expect(text).not.toMatch(/\bmv\s|--skip-specs|--no-validate/);
		expect(text).toContain("report that count and stop before syncing specs or archiving");
		expect(text).toContain('`openspec archive "<name>" --json` with the same selected-root flags');
		expect(text).toContain("Do not ask for an override.");
		expect(text).toContain("`archive_confirmation_required` for spec updates");
		expect(text).toContain("Only if the count is still zero, rerun with `--yes`");
	}
	const sync = readFileSync(join(skillRoot, "openspec-sync-specs/SKILL.md"), "utf8");
	expect(sync).toContain("`openspec validate --specs --strict` with the same selected-root flags");
	expect(sync).toMatch(/validation fails[^\n]+stop/);
	for (const [path, content] of mirrors)
		expect(readFileSync(join(root, path), "utf8")).toBe(content);
	const retained = join(skillRoot, "openspec/SKILL.md");
	const unchanged = new Date("2020-01-01T00:00:00Z");
	utimesSync(retained, unchanged, unchanged);
	const reference = join(skillRoot, rootGuide);
	const correctReference = readFileSync(reference, "utf8");
	writeFileSync(reference, "stale generated reference\n");
	put(root, "plugin/skills/openspec-obsolete/SKILL.md", "obsolete skill");
	expect(await openspecAdapters(root, "sync", ["node", cli])).toEqual([]);
	expect(statSync(retained).mtimeMs).toBe(unchanged.getTime());
	expect(readFileSync(reference, "utf8")).toBe(correctReference);
	expect(existsSync(join(skillRoot, "openspec-obsolete"))).toBe(false);
	async function git(args: string[]): Promise<string> {
		const child = Bun.spawn(["git", ...args], { cwd: root, stdout: "pipe", stderr: "inherit" });
		const output = await new Response(child.stdout).text();
		expect(await child.exited).toBe(0);
		return output;
	}
	await git(["init"]);
	// The byte snapshot includes Git metadata, so fixture commits must not start background writers.
	await git(["config", "maintenance.auto", "false"]);
	await git(["config", "gc.auto", "0"]);
	await git(["add", "."]);
	await git([
		"-c",
		"user.name=Fixture",
		"-c",
		"user.email=fixture@example.invalid",
		"commit",
		"-m",
		"test: generated fixture",
	]);
	expect(await git(["status", "--porcelain"])).toBe("");
	function snapshot(directory: string): Record<string, string> {
		const result: Record<string, string> = {};
		for (const entry of readdirSync(directory, { recursive: true, withFileTypes: true })) {
			if (entry.isFile()) {
				const path = join(entry.parentPath, entry.name);
				result[path] = readFileSync(path).toString("base64");
			}
		}
		return result;
	}
	const before = snapshot(root);
	expect(await openspecAdapters(root, "check", ["node", cli])).toEqual([]);
	expect(snapshot(root)).toEqual(before);
	expect(await git(["status", "--porcelain"])).toBe("");
	expect(readFileSync(join(root, "plugin/skills/personal/SKILL.md"), "utf8")).toBe("not generated");

	// Execute the published inspection commands against a consumer with an existing copy.
	const consumer = fixture();
	put(consumer, "openspec/config.yaml", "schema: spec-driven\n");
	put(consumer, ".agents/skills/openspec/SKILL.md", "old project copy");
	const commands = new Set<string>();
	for (const file of [
		"openspec/SKILL.md",
		"openspec/references/answers.md",
		"openspec-update-change/SKILL.md",
	]) {
		const text = readFileSync(join(skillRoot, file), "utf8");
		for (const match of text.matchAll(/`openspec update([^`]*)`/g)) {
			commands.add(match[1]?.trim() ?? "");
		}
	}
	expect([...commands].sort()).toEqual(["--dry-run --json", "--help"]);
	const beforeInspection = snapshot(consumer);
	for (const command of commands) {
		const child = Bun.spawn(["node", cli, "update", ...command.split(" ")], {
			cwd: consumer,
			env: {
				...process.env,
				HOME: consumer,
				USERPROFILE: consumer,
				OPENSPEC_TELEMETRY: "0",
				OPENSPEC_NO_UPDATE_CHECK: "1",
			},
			stdout: "ignore",
			stderr: "inherit",
		});
		expect(await child.exited).toBe(0);
	}
	expect(snapshot(consumer)).toEqual(beforeInspection);

	rmSync(join(skillRoot, rootGuide));
	expect(await openspecAdapters(root, "check", ["node", cli])).toEqual([
		`Missing adapter: skills/${rootGuide}`,
	]);
}, 30000);

const validSpec =
	"# Fixture\n\n## Purpose\nVerify portable strict artifact validation without unrelated caller dependencies.\n\n## Requirements\n\n### Requirement: Valid fixture\nThe fixture SHALL be validated.\n\n#### Scenario: Validation\n- **WHEN** validation runs\n- **THEN** the fixture passes\n";
function artifacts(root: string, nested = ""): void {
	put(root, join(nested, "openspec/config.yaml"), "schema: spec-driven\n");
	put(root, join(nested, "openspec/specs/fixture/spec.md"), validSpec);
}

function openChange(root: string, name: string, requirement: string): void {
	const change = `openspec/changes/${name}`;
	put(root, `${change}/.openspec.yaml`, "schema: spec-driven\n");
	put(
		root,
		`${change}/proposal.md`,
		"# Proposal\n\n## Why\nExercise prospective archive validation without changing real repository artifacts.\n\n## What Changes\n- Extend the fixture.\n\n## Impact\nFixture only.\n",
	);
	put(root, `${change}/tasks.md`, "## 1. Fixture\n\n- [ ] 1.1 Implement the fixture change.\n");
	put(
		root,
		`${change}/specs/fixture/spec.md`,
		`## ADDED Requirements\n\n### Requirement: ${name}\n${requirement}\n\n#### Scenario: Validate ${name}\n- **WHEN** validation runs\n- **THEN** the fixture passes\n`,
	);
}

function artifactBytes(root: string): Record<string, string> {
	const bytes: Record<string, string> = {};
	const artifacts = join(root, "openspec");
	for (const entry of readdirSync(artifacts, { recursive: true, withFileTypes: true })) {
		if (entry.isFile()) {
			const file = join(entry.parentPath, entry.name);
			bytes[file] = readFileSync(file).toString("base64");
		}
	}
	return bytes;
}

test("archive JSON distinguishes incomplete tasks from spec update confirmation", () => {
	const root = fixture();
	artifacts(root);
	openChange(root, "archive-guard", "The fixture SHALL preserve the archive gate.");
	const tasksPath = "openspec/changes/archive-guard/tasks.md";
	function archive(...flags: string[]) {
		const result = Bun.spawnSync(["node", cli, "archive", "archive-guard", "--json", ...flags], {
			cwd: root,
			env: { ...process.env, CI: "1", OPENSPEC_TELEMETRY: "0" },
		});
		return { code: result.exitCode, body: JSON.parse(result.stdout.toString()) };
	}

	const initial = artifactBytes(root);
	const incomplete = archive();
	expect(incomplete.code).not.toBe(0);
	expect(incomplete.body.status[0].code).toBe("archive_tasks_incomplete");
	expect(artifactBytes(root)).toEqual(initial);
	put(root, tasksPath, readFileSync(join(root, tasksPath), "utf8").replace("[ ]", "[x]"));
	const finished = artifactBytes(root);
	const confirmation = archive();
	expect(confirmation.code).not.toBe(0);
	expect(confirmation.body.status[0].code).toBe("archive_confirmation_required");
	expect(artifactBytes(root)).toEqual(finished);
	expect(archive("--yes").code).toBe(0);
	expect(readFileSync(join(root, "openspec/specs/fixture/spec.md"), "utf8")).toContain(
		"Requirement: archive-guard",
	);
});

function strictActive(root: string) {
	return Bun.spawnSync(["node", cli, "validate", "--all", "--strict", "--no-interactive"], {
		cwd: root,
		env: { ...process.env, CI: "1", OPENSPEC_TELEMETRY: "0" },
	});
}

test("strict active validation rejects an overlong MODIFIED requirement before archive", () => {
	const root = fixture();
	artifacts(root);
	openChange(root, "overlong", "The fixture SHALL retain its behavior.");
	put(
		root,
		"openspec/changes/overlong/specs/fixture/spec.md",
		validSpec
			.slice(validSpec.indexOf("## Requirements"))
			.replace("## Requirements", "## MODIFIED Requirements")
			.replace(
				"The fixture SHALL be validated.",
				`The fixture SHALL ${"retain a deliberately long requirement. ".repeat(20)}`,
			),
	);
	const before = artifactBytes(root);
	const active = strictActive(root);
	expect(active.exitCode).not.toBe(0);
	expect(`${active.stdout}${active.stderr}`).toMatch(/MODIFIED.+500/);
	expect(artifactBytes(root)).toEqual(before);
});

test.each([
	["WHEN", /^- \*\*WHEN\*\*.+\n/m, "", /scenario.+missing.+WHEN/i],
	["THEN", /^- \*\*THEN\*\*.+\n/m, "", /scenario.+missing.+THEN/i],
	[
		"delta heading",
		/^## ADDED Requirements/m,
		"## DEPRECATED Requirements",
		/DEPRECATED Requirements/,
	],
] as const)(
	"strict active validation rejects missing or invalid %s",
	(_name, anchor, replacement, diagnostic) => {
		const root = fixture();
		artifacts(root);
		openChange(root, "invalid-delta", "The fixture SHALL retain its behavior.");
		const delta = "openspec/changes/invalid-delta/specs/fixture/spec.md";
		put(root, delta, readFileSync(join(root, delta), "utf8").replace(anchor, replacement));
		const before = artifactBytes(root);
		const active = strictActive(root);
		expect(active.exitCode).not.toBe(0);
		expect(`${active.stdout}${active.stderr}`).toMatch(diagnostic);
		expect(artifactBytes(root)).toEqual(before);
	},
);

test("prospective archive rejects a new main spec with a placeholder Purpose", () => {
	const root = fixture();
	artifacts(root);
	openChange(root, "missing-purpose", "The fixture SHALL document a new capability.");
	const delta = join(root, "openspec/changes/missing-purpose/specs");
	mkdirSync(join(delta, "new-capability"));
	cpSync(join(delta, "fixture/spec.md"), join(delta, "new-capability/spec.md"));
	rmSync(join(delta, "fixture"), { recursive: true });

	const before = artifactBytes(root);
	const active = strictActive(root);
	expect(active.exitCode).toBe(0);
	const prospective = Bun.spawnSync(
		["node", "--input-type=module", "--eval", workflowGate(repository)],
		{
			cwd: root,
			env: {
				...process.env,
				GITHUB_WORKSPACE: root,
				OPENSPEC_ROOT: ".",
				OPENSPEC_CLI: cli,
				OPENSPEC_PROSPECTIVE: "1",
			},
		},
	);
	expect(prospective.exitCode).not.toBe(0);
	expect(prospective.stdout.toString()).toMatch(/Change 'missing-purpose' archived/);
	expect(prospective.stderr.toString()).toMatch(/validate --specs --strict.+failed/);
	expect(prospective.stderr.toString()).toMatch(/Purpose section is still a placeholder/);
	expect(artifactBytes(root)).toEqual(before);
});

test("prospective archive handles every open change without changing source artifacts or requiring completed tasks", async () => {
	const root = fixture();
	artifacts(root);
	openChange(root, "first-change", "The fixture SHALL retain the first behavior.");
	openChange(root, "second-change", "The fixture SHALL retain the second behavior.");
	const before = artifactBytes(root);
	expect(await checkOpenSpec(repository, root, ".", cli)).toBe(0);
	expect(artifactBytes(root)).toEqual(before);
});

test("prospective archive materializes linked specs instead of writing through to the checkout", async () => {
	const root = fixture();
	put(root, "openspec/config.yaml", "schema: spec-driven\n");
	put(root, "linked-spec/spec.md", validSpec);
	mkdirSync(join(root, "openspec/specs"), { recursive: true });
	symlinkSync(join(root, "linked-spec"), join(root, "openspec/specs/fixture"), "junction");
	openChange(root, "linked-change", "The fixture SHALL keep linked source artifacts unchanged.");
	expect(await checkOpenSpec(repository, root, ".", cli)).toBe(0);
	expect(readFileSync(join(root, "linked-spec/spec.md"), "utf8")).toBe(validSpec);
});

test("prospective archive errors fail without changing the triggering checkout", async () => {
	const root = fixture();
	artifacts(root);
	openChange(root, "duplicate", "The fixture SHALL not duplicate a requirement.");
	const delta = "openspec/changes/duplicate/specs/fixture/spec.md";
	put(
		root,
		delta,
		readFileSync(join(root, delta), "utf8").replace(
			"Requirement: duplicate",
			"Requirement: Valid fixture",
		),
	);
	const before = artifactBytes(root);
	expect(await checkOpenSpec(repository, root, ".", cli)).not.toBe(0);
	expect(artifactBytes(root)).toEqual(before);
});

test("shared workflow gate accepts default and nested roots using the actual pinned CLI", async () => {
	const root = fixture();
	artifacts(root);
	artifacts(root, "nested root");
	expect(await checkOpenSpec(repository, root, ".", cli)).toBe(0);
	expect(await checkOpenSpec(repository, root, "nested root", cli)).toBe(0);
}, 30000);

test("shared gate rejects invalid artifacts and unchecked archived tasks", async () => {
	const root = fixture();
	artifacts(root);
	put(root, "openspec/specs/fixture/spec.md", "# Invalid\n");
	expect(await checkOpenSpec(repository, root, ".", cli)).not.toBe(0);
	put(root, "openspec/specs/fixture/spec.md", validSpec);
	put(
		root,
		"openspec/changes/archive/2026-10-11-unfinished/tasks.md",
		"## Tasks\n- [ ] unfinished\n",
	);
	expect(await checkOpenSpec(repository, root, ".", cli)).not.toBe(0);
}, 30000);

test("shared gate rejects unavailable, absolute and escaping roots", async () => {
	const root = fixture();
	artifacts(root);
	for (const input of [root, "C:\\outside", "../", "missing", "no-artifacts"]) {
		mkdirSync(join(root, "no-artifacts"), { recursive: true });
		expect(await checkOpenSpec(repository, root, input, cli)).not.toBe(0);
	}
});

test("archive-support guard fails before either validation and propagates CLI failure", async () => {
	const root = fixture();
	artifacts(root);
	const fake = join(root, "fake-cli.cjs");
	writeFileSync(fake, "console.log('validate --all');\n");
	expect(await checkOpenSpec(repository, root, ".", fake)).not.toBe(0);
	writeFileSync(
		fake,
		"if(process.argv.includes('--help')) console.log('--archived'); else process.exit(23);\n",
	);
	expect(await checkOpenSpec(repository, root, ".", fake)).not.toBe(0);
	expect(workflowGate(repository)).toContain("'--archived', '--strict', '--no-interactive'");
});

test("local gate separates expensive CI checks and stops on a local failure", async () => {
	const root = fixture();
	const { scripts } = JSON.parse(readFileSync(join(repository, "package.json"), "utf8"));
	const local = [
		"check:toolchain",
		"check:lint",
		"check:types",
		"check:dead",
		"check:release",
		"check:test:unit",
		"check:openspec-adapters",
		"check:openspec",
	];
	const complete = [
		...local
			.filter(name => name !== "check:openspec")
			.map(name => (name === "check:test:unit" ? "check:test" : name)),
		"check:audit",
		"check:installed-release",
	];
	put(
		root,
		"package.json",
		JSON.stringify({
			scripts: {
				"check:local": scripts["check:local"],
				ci: scripts.ci,
				...Object.fromEntries(
					[...local, "check:test", "check:audit", "check:installed-release"].map(name => [
						name,
						`bun gate-probe.ts ${name}`,
					]),
				),
			},
		}),
	);
	put(
		root,
		"gate-probe.ts",
		"import { appendFileSync } from 'node:fs'; const name=process.argv[2]; appendFileSync('gate.log', name+'\\n'); if(process.env.LOCAL_GATE_FAIL===name) process.exit(23);\n",
	);
	async function run(name: string, fail?: string): Promise<string[]> {
		put(root, "gate.log", "");
		const child = Bun.spawn([process.execPath, "run", name], {
			cwd: root,
			env: { ...process.env, LOCAL_GATE_FAIL: fail ?? "" },
			stdout: "ignore",
			stderr: "ignore",
		});
		expect(await child.exited).toBe(fail ? 23 : 0);
		return readFileSync(join(root, "gate.log"), "utf8").trim().split("\n");
	}
	expect(await run("check:local")).toEqual(local);
	expect(await run("ci")).toEqual(complete);
	expect(await run("ci", "check:types")).toEqual(local.slice(0, 3));
	const hooks = Bun.YAML.parse(readFileSync(join(repository, "lefthook.yml"), "utf8")) as {
		"pre-push": { commands: Record<string, { run: string }> };
	};
	expect(Object.values(hooks["pre-push"].commands).map(command => command.run)).toEqual([
		"bun scripts/hooks.ts bun install --frozen-lockfile",
		"bun scripts/hooks.ts bun run check:local",
	]);
}, 30_000);

test("configured message hook uses native Bun without an optional executable alias", async () => {
	const root = fixture();
	const message = join(root, "commit message with spaces");
	const hooks = Bun.YAML.parse(readFileSync(join(repository, "lefthook.yml"), "utf8")) as {
		"commit-msg": { commands: { commitlint: { run: string } } };
	};
	const command = hooks["commit-msg"].commands.commitlint.run.split(/\s+/);
	expect(command.shift()).toBe("bun");
	const args = command.map(arg => (arg === '"{1}"' ? message : arg));
	const env = { ...process.env };
	const path = Object.entries(env).find(([key]) => key.toUpperCase() === "PATH")?.[1] ?? "";
	for (const key of Object.keys(env)) if (key.toUpperCase() === "PATH") delete env[key];
	env.PATH = path
		.split(delimiter)
		.filter(
			directory => !["bunx", "bunx.exe", "bunx.cmd"].some(name => existsSync(join(directory, name))),
		)
		.join(delimiter);
	async function validate(contents: string): Promise<number> {
		writeFileSync(message, contents);
		const child = Bun.spawn([process.execPath, ...args], {
			cwd: repository,
			env,
			stdout: "ignore",
			stderr: "ignore",
		});
		return child.exited;
	}
	expect(
		await validate(
			"test(hooks): use the installed native tool\n\nValidate without an alias or download.\n",
		),
	).toBe(0);
	expect(await validate("not a conventional commit\n")).not.toBe(0);
}, 30_000);

test("native hook child strips Git-local variables without mutating parent and propagates failures", async () => {
	const root = fixture();
	const init = Bun.spawn(["git", "init", root], { stdout: "ignore", stderr: "ignore" });
	expect(await init.exited).toBe(0);
	const env = {
		...process.env,
		GIT_DIR: join(root, ".git"),
		GIT_INDEX_FILE: join(root, "alternate index"),
		PERSONAL_KEEP: "kept",
	};
	const probe = join(root, "probe.ts");
	writeFileSync(
		probe,
		"if(process.env.GIT_DIR || process.env.GIT_INDEX_FILE || process.env.PERSONAL_KEEP !== 'kept') process.exit(99);\n",
	);
	expect(await runHook([process.execPath, probe], root, env)).toBe(0);
	expect(env.GIT_DIR).toBe(join(root, ".git"));
	expect(await runHook([process.execPath, "-e", "process.exit(17)"], root, env)).toBe(17);
});

test("installed lefthook retains real commit/message/push hook authority at paths with spaces", async () => {
	const root = fixture();
	const remote = fixture();
	const diagnostics = fixture();
	const log = join(diagnostics, "commands.log");
	const config = join(diagnostics, "gitconfig");
	writeFileSync(config, "");
	const { getExePath } = require("lefthook/get-exe.js") as { getExePath(): string };
	const lefthook = getExePath();
	const deadline = AbortSignal.timeout(27_000);
	const env = {
		...process.env,
		GIT_CONFIG_GLOBAL: config,
		GIT_CONFIG_NOSYSTEM: "1",
		GIT_TERMINAL_PROMPT: "0",
		GIT_TRACE: "1",
		LEFTHOOK_BIN: lefthook,
		LEFTHOOK_VERBOSE: "1",
	};
	async function run(step: string, command: string[], expected = 0): Promise<void> {
		const output = openSync(log, "w");
		try {
			const child = Bun.spawn(command, {
				cwd: root,
				env,
				signal: deadline,
				stdin: "ignore",
				stdout: output,
				stderr: output,
			});
			const code = await child.exited;
			if (deadline.aborted || code !== expected) {
				const status = deadline.aborted ? "timed out" : `exited ${code}, expected ${expected}`;
				throw new Error(`${step} ${status}:\n${readFileSync(log, "utf8")}`);
			}
		} finally {
			closeSync(output);
		}
	}
	const git = (step: string, args: string[], expected?: number) =>
		run(step, ["git", ...args], expected);
	await git("Initialize working repository", ["init"]);
	await git("Configure author name", ["config", "user.name", "Fixture"]);
	await git("Configure author email", ["config", "user.email", "fixture@example.invalid"]);
	cpSync(join(repository, "scripts/hooks.ts"), join(root, "hooks.ts"));
	put(
		root,
		"lefthook.yml",
		`skip_lfs: true\npre-commit:\n  commands:\n    native:\n      run: bun hooks.ts bun hook-probe.ts commit\ncommit-msg:\n  commands:\n    native:\n      run: bun hooks.ts bun hook-probe.ts message "{1}"\npre-push:\n  commands:\n    native:\n      run: bun hooks.ts bun hook-probe.ts push\n`,
	);
	put(
		root,
		"hook-probe.ts",
		"import {existsSync, readFileSync} from 'node:fs'; const kind=process.argv[2]; if(existsSync('reject-'+kind)) process.exit(31); if(kind==='message' && !readFileSync(process.argv[3], 'utf8').startsWith('test:')) process.exit(32); if(kind==='push' && process.env.GIT_DIR) process.exit(33);\n",
	);
	await run("Install Lefthook", [lefthook, "install"]);
	put(root, "tracked file.txt", "fixture\n");
	await git("Stage fixture", ["add", "."]);
	put(root, "reject-commit", "");
	await git("Reject commit in pre-commit", ["commit", "-m", "test: valid"], 1);
	rmSync(join(root, "reject-commit"));
	await git("Reject commit in commit-msg", ["commit", "-m", "invalid message"], 1);
	await git("Accept commit", ["commit", "-m", "test: valid"]);
	await git("Initialize bare remote", ["init", "--bare", remote]);
	await git("Configure local remote", ["remote", "add", "origin", remote]);
	put(root, "reject-push", "");
	await git("Reject push in pre-push", ["push", "origin", "HEAD:main"], 1);
	rmSync(join(root, "reject-push"));
	await git("Accept push", ["push", "origin", "HEAD:main"]);
}, 30000);

test("shared gate rejects an empty OpenSpec root instead of accepting a vacuous check", async () => {
	const root = fixture();
	put(root, "openspec/config.yaml", "schema: spec-driven\n");
	expect(await checkOpenSpec(repository, root, ".", cli)).not.toBe(0);
});

test("shared gate forwards strict validation and every sorted archive with telemetry disabled", async () => {
	const root = fixture();
	artifacts(root);
	const log = join(root, "cli-arguments.jsonl");
	const fake = join(root, "record-cli.cjs");
	writeFileSync(
		fake,
		`const fs=require('node:fs'); fs.appendFileSync(${JSON.stringify(log)},JSON.stringify({args:process.argv.slice(2),ci:process.env.CI,telemetry:process.env.OPENSPEC_TELEMETRY})+'\\n'); if(process.argv.includes('--help')) console.log('--archived'); else if(process.argv[2]==='list') console.log(JSON.stringify({changes:[{name:'z-change'},{name:'a-change'}]})); else console.log('valid');\n`,
	);
	expect(await checkOpenSpec(repository, root, ".", fake)).toBe(0);
	expect(
		readFileSync(log, "utf8")
			.trim()
			.split("\n")
			.map(line => JSON.parse(line)),
	).toEqual([
		{ args: ["validate", "--help"], ci: "1", telemetry: "0" },
		{ args: ["validate", "--all", "--strict", "--no-interactive"], ci: "1", telemetry: "0" },
		{ args: ["validate", "--archived", "--strict", "--no-interactive"], ci: "1", telemetry: "0" },
		{ args: ["list", "--json"], ci: "1", telemetry: "0" },
		{ args: ["archive", "a-change", "--yes"], ci: "1", telemetry: "0" },
		{ args: ["archive", "z-change", "--yes"], ci: "1", telemetry: "0" },
		{ args: ["validate", "--specs", "--strict", "--no-interactive"], ci: "1", telemetry: "0" },
	]);
});
