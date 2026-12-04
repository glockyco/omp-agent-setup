import { afterEach, describe, expect, setDefaultTimeout, test } from "bun:test";
import { cpSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkReleaseVersion } from "../scripts/check-release-version.ts";
import { CATALOG, PAYLOAD } from "../scripts/release.ts";
import { canonicalScratchRoot } from "../scripts/setup-release-omp.ts";

setDefaultTimeout(30_000);
const repository = join(import.meta.dir, "..");
const scratch: string[] = [];
afterEach(() => {
	for (const directory of scratch.splice(0)) rmSync(directory, { recursive: true, force: true });
});
function candidate(): string {
	const root = canonicalScratchRoot(mkdtempSync(join(tmpdir(), "personal-release-tree-")));
	scratch.push(root);
	cpSync(join(repository, "package.json"), join(root, "package.json"));
	cpSync(join(repository, ".omp-plugin"), join(root, ".omp-plugin"), { recursive: true });
	cpSync(join(repository, PAYLOAD), join(root, PAYLOAD), { recursive: true });
	return root;
}
async function editJson(
	path: string,
	edit: (value: Record<string, unknown>) => void,
): Promise<void> {
	const value = await Bun.file(path).json();
	edit(value);
	writeFileSync(path, `${JSON.stringify(value, null, "\t")}\n`);
}
async function editEntry(
	root: string,
	edit: (entry: Record<string, unknown>) => void,
): Promise<void> {
	const path = join(root, CATALOG);
	const catalog: { plugins: Record<string, unknown>[] } = await Bun.file(path).json();
	for (const entry of catalog.plugins) edit(entry);
	writeFileSync(path, `${JSON.stringify(catalog, null, "\t")}\n`);
}

function git(cwd: string, ...args: string[]): string {
	const result = Bun.spawnSync(["git", ...args], { cwd, stdout: "pipe", stderr: "pipe" });
	if (result.exitCode !== 0) throw new Error(result.stderr.toString());
	return result.stdout.toString();
}

/** A disposable release with a fixed baseline, independent of the candidate's version. */
async function releasedRepository(): Promise<string> {
	const root = candidate();
	await setVersion(root, "0.2.0");
	git(root, "init", "-q", "-b", "main");
	git(root, "config", "user.name", "Release Test");
	git(root, "config", "user.email", "release@example.test");
	git(root, "add", ".");
	git(root, "commit", "-q", "-m", "release");
	git(root, "branch", "released");
	return root;
}

async function setVersion(root: string, version: string): Promise<void> {
	await editEntry(root, entry => {
		entry.version = version;
	});
	for (const manifestPath of ["package.json", `${PAYLOAD}/package.json`]) {
		await editJson(join(root, manifestPath), manifest => {
			manifest.version = version;
		});
	}
}

describe("release version signal", () => {
	test("documentation-only changes need no bump", async () => {
		const root = await releasedRepository();
		writeFileSync(join(root, "README.md"), "docs\n");
		expect(checkReleaseVersion(root, "released").ok).toBe(true);
	});

	test("a runtime change without a newer version fails", async () => {
		const root = await releasedRepository();
		writeFileSync(join(root, PAYLOAD, "rules", "personal-policy.md"), "changed\n");
		const result = checkReleaseVersion(root, "released");
		expect(result.ok).toBe(false);
		expect(result.message).toMatch(/release version 0\.2\.0 must exceed 0\.2\.0/);
	});

	test("an untracked payload file counts as a runtime change", async () => {
		const root = await releasedRepository();
		writeFileSync(join(root, PAYLOAD, "rules", "new-rule.md"), "new\n");
		expect(checkReleaseVersion(root, "released").ok).toBe(false);
	});

	test("a catalog delivery change without a newer version fails", async () => {
		const root = await releasedRepository();
		await editEntry(root, entry => {
			entry.strict = true;
		});
		const result = checkReleaseVersion(root, "released");
		expect(result.ok).toBe(false);
		expect(result.message).toMatch(/catalog delivery fields changed/);
	});

	test("an older version fails and a newer matching version passes", async () => {
		const root = await releasedRepository();
		// Pin the base so that the test does not depend on the current release.
		await setVersion(root, "1.4.0");
		git(root, "commit", "-q", "-am", "base release");
		git(root, "branch", "-f", "released");
		writeFileSync(join(root, PAYLOAD, "rules", "personal-policy.md"), "changed\n");
		await setVersion(root, "1.3.9");
		expect(checkReleaseVersion(root, "released").ok).toBe(false);
		await setVersion(root, "1.4.1");
		expect(checkReleaseVersion(root, "released")).toMatchObject({ ok: true });
	});

	test("a competing release must exceed the published branch tip", async () => {
		const root = await releasedRepository();
		await setVersion(root, "0.3.0");
		writeFileSync(join(root, PAYLOAD, "rules", "personal-policy.md"), "published\n");
		git(root, "commit", "-qam", "publish 0.3.0");

		git(root, "switch", "-qc", "candidate", "released");
		writeFileSync(join(root, PAYLOAD, "rules", "project-handoff.md"), "candidate\n");
		await setVersion(root, "0.3.0");
		git(root, "commit", "-qam", "propose 0.3.0");

		const conflict = checkReleaseVersion(root, "main");
		expect(conflict.ok).toBe(false);
		expect(conflict.message).toMatch(/0\.3\.0 must exceed 0\.3\.0 at main/);
		await setVersion(root, "0.3.1");
		expect(checkReleaseVersion(root, "main").ok).toBe(true);
	});

	test("a documentation-only branch does not inherit base-only runtime changes", async () => {
		const root = await releasedRepository();
		await setVersion(root, "0.3.0");
		git(root, "commit", "-qam", "publish 0.3.0");

		git(root, "switch", "-qc", "docs", "released");
		writeFileSync(join(root, "README.md"), "docs\n");
		git(root, "add", "README.md");
		git(root, "commit", "-qm", "write docs");
		expect(checkReleaseVersion(root, "main").ok).toBe(true);
	});

	test("an unknown base fails instead of passing", async () => {
		const root = await releasedRepository();
		expect(checkReleaseVersion(root, "missing-ref").ok).toBe(false);
	});
});
