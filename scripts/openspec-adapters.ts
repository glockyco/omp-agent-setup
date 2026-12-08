import {
	cpSync,
	existsSync,
	mkdirSync,
	mkdtempSync,
	readdirSync,
	readFileSync,
	renameSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { openspecMirrors } from "./check-toolchain.ts";
import {
	openSpecReferences,
	transformSkillMarkdown,
	workflowSkills,
} from "./openspec-skill-policy.ts";

const requiredSkills = ["openspec", ...Object.values(workflowSkills)];

function ownedSkills(root: string): string[] {
	const directory = join(root, "skills");
	return existsSync(directory)
		? readdirSync(directory).filter(name => name === "openspec" || name.startsWith("openspec-"))
		: [];
}

function inventory(root: string): Map<string, Buffer> {
	const files = new Map<string, Buffer>();
	function visit(directory: string): void {
		const entries = readdirSync(directory, { withFileTypes: true });
		if (!entries.length) {
			files.set(`${relative(root, directory).replaceAll("\\", "/")}/`, Buffer.alloc(0));
		}
		for (const entry of entries) {
			const path = join(directory, entry.name);
			if (entry.isDirectory()) visit(path);
			else if (entry.isFile())
				files.set(relative(root, path).replaceAll("\\", "/"), readFileSync(path));
			else throw new Error(`Adapter is not a regular file or directory: ${path}`);
		}
	}
	for (const name of ownedSkills(root)) visit(join(root, "skills", name));
	return files;
}

export function compareAdapters(payload: string, generated: string): string[] {
	const actual = inventory(payload);
	const expected = inventory(generated);
	const findings: string[] = [];
	for (const [name, bytes] of expected) {
		const observed = actual.get(name);
		if (!observed) findings.push(`Missing adapter: ${name}`);
		else if (!bytes.equals(observed)) findings.push(`Adapter drift: ${name}`);
	}
	for (const name of actual.keys()) {
		if (!expected.has(name)) findings.push(`Extra adapter: ${name}`);
	}
	if (existsSync(join(payload, "commands"))) findings.push("Extra adapter: commands/");
	return findings;
}

function publishAdapter(staged: string, destination: string): void {
	if (!existsSync(destination)) {
		renameSync(staged, destination);
		return;
	}
	const previous = new Map(
		readdirSync(destination, { withFileTypes: true }).map(entry => [entry.name, entry]),
	);
	for (const entry of readdirSync(staged, { withFileTypes: true })) {
		const from = join(staged, entry.name);
		const to = join(destination, entry.name);
		const old = previous.get(entry.name);
		previous.delete(entry.name);
		if (!old) renameSync(from, to);
		else if (entry.isDirectory() && old.isDirectory()) publishAdapter(from, to);
		else if (entry.isFile() && old.isFile()) {
			if (!readFileSync(from).equals(readFileSync(to))) renameSync(from, to);
		} else {
			rmSync(to, { recursive: true });
			renameSync(from, to);
		}
	}
	for (const name of previous.keys()) rmSync(join(destination, name), { recursive: true });
}

export async function openspecAdapters(
	root: string,
	mode: "check" | "sync",
	cli = ["node", join(root, "node_modules/@fission-ai/openspec/bin/openspec.js")],
): Promise<string[]> {
	if (!existsSync(join(root, "plugin/package.json")))
		throw new Error("Run from the repository root.");
	if (mode === "check") {
		const findings = openspecMirrors(root, "check");
		if (findings.length) return findings;
	}
	// Sync stages on the checkout's filesystem so publishing uses same-volume renames.
	const scratch = mkdtempSync(
		mode === "sync"
			? join(root, ".openspec-adapters-")
			: join(tmpdir(), "personal-openspec-adapters-"),
	);
	try {
		const project = join(scratch, "project");
		const home = join(scratch, "home");
		mkdirSync(join(project, "openspec"), { recursive: true });
		mkdirSync(home);
		cpSync(join(root, "openspec/config.yaml"), join(project, "openspec/config.yaml"));
		const child = Bun.spawn([...cli, "init", "--scope", "project", "--tools", "oh-my-pi", "."], {
			cwd: project,
			env: {
				...process.env,
				HOME: home,
				USERPROFILE: home,
				APPDATA: join(home, "appdata"),
				LOCALAPPDATA: join(home, "localappdata"),
				XDG_CONFIG_HOME: join(home, "config"),
				XDG_DATA_HOME: join(home, "data"),
				XDG_STATE_HOME: join(home, "state"),
				XDG_CACHE_HOME: join(home, "cache"),
				CI: "1",
				OPENSPEC_TELEMETRY: "0",
				OPENSPEC_NO_UPDATE_CHECK: "1",
			},
			stdout: "ignore",
			stderr: "inherit",
		});
		if ((await child.exited) !== 0) throw new Error("OpenSpec adapter generation failed.");
		const generated = join(project, ".agents");
		const generatedFiles = inventory(generated);
		const generatedSkills = ownedSkills(generated);
		if (
			generatedSkills.length !== requiredSkills.length ||
			requiredSkills.some(name => !generatedFiles.has(`skills/${name}/SKILL.md`))
		) {
			throw new Error(`Unexpected OpenSpec skills: ${generatedSkills.join(", ")}`);
		}
		for (const [name, bytes] of generatedFiles) {
			if (!name.endsWith(".md")) continue;
			const source = bytes.toString("utf8");
			const content = transformSkillMarkdown(name.slice("skills/".length), source);
			if (content !== source) writeFileSync(join(generated, name), content);
		}
		for (const [file, content] of Object.entries(openSpecReferences)) {
			writeFileSync(join(generated, "skills/openspec/references", file), content);
		}
		const payload = join(root, "plugin");
		if (mode === "check") return compareAdapters(payload, generated);
		const findings = openspecMirrors(root, "sync");
		if (findings.length) return findings;
		const payloadSkills = join(payload, "skills");
		mkdirSync(payloadSkills, { recursive: true });
		// Replacing nonempty directories is not portable. Keep retained paths published.
		for (const name of generatedSkills) {
			publishAdapter(join(generated, "skills", name), join(payloadSkills, name));
		}
		const generatedNames = new Set(generatedSkills);
		for (const name of ownedSkills(payload)) {
			if (!generatedNames.has(name)) rmSync(join(payloadSkills, name), { recursive: true });
		}
		rmSync(join(payload, "commands"), { recursive: true, force: true });
		return [];
	} finally {
		rmSync(scratch, { recursive: true, force: true });
	}
}

if (import.meta.main) {
	const mode = process.argv[2];
	if (mode !== "check" && mode !== "sync") throw new Error("Use check or sync.");
	const executable = process.argv[3];
	const findings = await openspecAdapters(
		join(import.meta.dir, ".."),
		mode,
		executable ? [executable] : undefined,
	);
	for (const finding of findings) console.error(finding);
	process.exitCode = findings.length ? 1 : 0;
}
