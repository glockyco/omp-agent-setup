import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const pluginRoot = process.env.PERSONAL_PLUGIN_DIR ?? join(import.meta.dir, "..", "plugin");

describe("packaged plugin", () => {
	test("declares required extensions and no agent or model payload", async () => {
		const manifest = await Bun.file(join(pluginRoot, "package.json")).json();
		expect(manifest.name).toBe("@glockyco/personal-omp-plugin");
		expect(manifest.omp.extensions).toContain("./extensions/notes-vault-edit-gate.ts");
		expect(manifest.omp.extensions).toContain("./extensions/personal-commit.ts");
		expect(manifest.omp.extensions).toContain("./extensions/vault.ts");
		expect(manifest.bin).toBeUndefined();
		expect(existsSync(join(pluginRoot, "bin"))).toBe(false);
		expect(existsSync(join(pluginRoot, "agents"))).toBe(false);
		expect(existsSync(join(pluginRoot, "models"))).toBe(false);
	});

	test("loads declared factories and registers the commit and vault tools", async () => {
		const manifest = await Bun.file(join(pluginRoot, "package.json")).json();
		const registrations: Array<Record<string, unknown>> = [];
		const commands: string[] = [];
		// OMP's schema values are chainable, so a double that returns a plain
		// object would pass while the real runtime rejected the extension.
		const schema = (value: Record<string, unknown>): Record<string, unknown> => ({
			...value,
			optional: () => schema({ ...value, optional: true }),
			describe: (description: string) => schema({ ...value, description }),
		});
		const api = {
			zod: {
				string: () => schema({ type: "string" }),
				enum: (values: readonly string[]) => schema({ type: "enum", values }),
				object: (shape: Record<string, unknown>) => ({ type: "object", shape }),
			},
			registerTool: (definition: Record<string, unknown>) => registrations.push(definition),
			registerCommand: (name: string) => commands.push(name),
			on: () => {},
		};
		for (const relative of manifest.omp.extensions) {
			// This intentionally exercises OMP's runtime-selected manifest loading boundary.
			const module = await import(pathToFileURL(join(pluginRoot, relative)).href);
			module.default(api);
		}
		expect(registrations.map(item => item.name)).toEqual(["personal_commit", "vault"]);
		expect(commands).toEqual([]);
	});

	test("contains exactly the selected skills, rules, and LSP overrides", async () => {
		const skills = readdirSync(join(pluginRoot, "skills")).filter(
			skill => skill !== "openspec" && !skill.startsWith("openspec-"),
		);
		expect(skills.sort()).toEqual([
			"commit-policy",
			"compare-options",
			"finances",
			"notes",
			"persona-trials",
			"research-evidence",
			"research-paper-writing",
			"tern",
			"weekly-review",
		]);
		for (const relative of [
			"SKILL.md",
			"references/introduction.md",
			"references/examples/index.md",
		]) {
			expect(existsSync(join(pluginRoot, "skills", "research-paper-writing", relative))).toBe(true);
		}
		expect(readdirSync(join(pluginRoot, "rules")).sort()).toEqual([
			"compare-options.md",
			"documentation.md",
			"mail.md",
			"personal-policy.md",
			"plain-prose.md",
			"project-handoff.md",
		]);
		const lsp = await Bun.file(join(pluginRoot, "lsp", "lsp.json")).json();
		expect(Object.keys(lsp.servers).sort()).toEqual([
			"markdown-oxide",
			"marksman",
			"roslyn-language-server",
			"svelte",
		]);
		expect(lsp.servers.marksman).toEqual({ disabled: true });
		expect(lsp.servers["markdown-oxide"]).toEqual({
			command: "markdown-oxide",
			args: [],
			fileTypes: [".md", ".markdown"],
			rootMarkers: [".moxide.toml", ".obsidian", ".git"],
			warmupTimeoutMs: 2000,
		});
	});

	test("the always-applied policy directs agents to verify website logout", async () => {
		const policy = await Bun.file(join(pluginRoot, "rules", "personal-policy.md")).text();
		expect(policy).toMatch(/^alwaysApply: true$/m);
		expect(policy).toContain(
			"After logging out of a website, open it again and confirm that the login page appears",
		);
	});

	test("the finance skill offers a contract and insurance review workflow", async () => {
		const skill = await Bun.file(join(pluginRoot, "skills", "finances", "SKILL.md")).text();
		const [, frontmatter, body] = skill.split(/^---\r?$/m);
		expect(frontmatter).toMatch(/^description: .*reviews of contracts or insurance policies\.$/m);
		expect(body).toContain(
			"README of the private YNAB workspace `~/src/github.com/glockyco/ynab-private`",
		);
		expect(body).toContain(
			"For the yearly review of contracts, insurance policies and the Pensionskonto, read `Yearly review` in the same README.",
		);
	});
});
