import { accessSync, constants, existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

/** The marketplace, plugin and payload identity that every host installs. */
export const MARKETPLACE = "glockyco";
export const PLUGIN = "personal";
export const PAYLOAD = "plugin";
// Git tree paths use forward slashes; join with the root for native filesystem access.
export const CATALOG = ".omp-plugin/marketplace.json";

// Keep an independent check for a capability deleted from the source tree.
// The installed gate derives what OMP must discover from that tree instead.
const SKILLS = [
	"commit-policy",
	"compare-options",
	"finances",
	"notes",
	"persona-trials",
	"research-evidence",
	"research-paper-writing",
	"tern",
	"weekly-review",
];
// These runtime assets are not OMP discovery entries.
const SKILL_ASSETS = [
	"skills/compare-options/references/question-card.md",
	"skills/research-evidence/references/survey.md",
	"skills/research-evidence/scripts/search_index.py",
	"skills/research-evidence/scripts/survey.py",
	"skills/research-evidence/scripts/fetch_pdf.py",
	"skills/research-paper-writing/LICENSE",
	"skills/research-paper-writing/references/introduction.md",
	"skills/research-paper-writing/references/examples/index.md",
];
const RULES = [
	"rules/personal-policy.md",
	"rules/plain-prose.md",
	"rules/documentation.md",
	"rules/project-handoff.md",
	"rules/compare-options.md",
	"rules/mail.md",
];
export const LSP_CONFIG = "./lsp/lsp.json";
/** The plugin's MCP declaration, which OMP reads from the payload root. */
export const MCP_CONFIG = ".mcp.json";
/** Entries that belong to development, never to the installed payload. */
const DEVELOPMENT_ENTRIES: Record<string, true> = {
	tests: true,
	node_modules: true,
	__pycache__: true,
	".DS_Store": true,
	coverage: true,
};

export interface CatalogEntry {
	name: string;
	source: string;
	version: string;
	lspServers?: unknown;
	[key: string]: unknown;
}

export interface Catalog {
	name: string;
	owner?: { name?: string };
	plugins: CatalogEntry[];
}

const SEMVER = /^(\d+)\.(\d+)\.(\d+)$/;

/** Orders two `x.y.z` versions; anything else is rejected rather than guessed. */
export function compareVersions(left: string, right: string): number {
	const a = SEMVER.exec(left);
	const b = SEMVER.exec(right);
	if (!a || !b) throw new Error(`not an x.y.z release version: ${a ? right : left}`);
	for (let index = 1; index <= 3; index++) {
		const difference = Number(a[index]) - Number(b[index]);
		if (difference !== 0) return Math.sign(difference);
	}
	return 0;
}

function readJson(path: string): unknown {
	return JSON.parse(readFileSync(path, "utf8"));
}

function reason(error: unknown): string {
	return error instanceof Error ? error.message : String(error);
}

/** Returns the personal catalog entry, or throws with the reason it is unusable. */
export function personalEntry(catalog: Catalog): CatalogEntry {
	const entries = catalog.plugins.filter(plugin => plugin.name === PLUGIN);
	if (entries.length !== 1) throw new Error(`catalog must list exactly one "${PLUGIN}" plugin`);
	return entries[0] as CatalogEntry;
}

function walk(root: string, relative = ""): string[] {
	const found: string[] = [];
	for (const name of readdirSync(join(root, relative))) {
		const child = relative ? `${relative}/${name}` : name;
		found.push(child);
		if (statSync(join(root, child)).isDirectory()) found.push(...walk(root, child));
	}
	return found;
}

/**
 * Validates a candidate release tree: the catalog, both package manifests, the
 * declared capabilities and the development boundary. Each finding names the
 * lost capability or file, so a failure says what users would lose.
 */
export function validateReleaseTree(root: string, platform = process.platform): string[] {
	const findings: string[] = [];
	let catalog: Catalog;
	try {
		catalog = readJson(join(root, CATALOG)) as Catalog;
	} catch (error) {
		return [`catalog ${CATALOG} is unreadable: ${reason(error)}`];
	}
	if (catalog.name !== MARKETPLACE) findings.push(`catalog name must be "${MARKETPLACE}"`);
	if (!catalog.owner?.name) findings.push("catalog owner.name is required");
	if (!Array.isArray(catalog.plugins)) return [...findings, "catalog plugins must be an array"];
	let entry: CatalogEntry;
	try {
		entry = personalEntry(catalog);
	} catch (error) {
		return [...findings, reason(error)];
	}
	if (entry.source !== `./${PAYLOAD}`) findings.push(`plugin source must be "./${PAYLOAD}"`);
	if (!SEMVER.test(String(entry.version))) findings.push("plugin version must be x.y.z");
	if (entry.lspServers !== LSP_CONFIG) {
		findings.push(`plugin lspServers must deliver ${LSP_CONFIG} (LSP overrides would be lost)`);
	}

	try {
		const { version } = readJson(join(root, "package.json")) as { version?: string };
		if (version !== entry.version) {
			findings.push(
				`root package.json version ${version} differs from catalog version ${entry.version}`,
			);
		}
	} catch (error) {
		findings.push(`root package.json is unreadable: ${reason(error)}`);
	}

	const payload = join(root, PAYLOAD);
	let manifest: { version?: string; omp?: { extensions?: unknown } };
	try {
		manifest = readJson(join(payload, "package.json")) as typeof manifest;
	} catch (error) {
		return [...findings, `payload manifest is unreadable: ${reason(error)}`];
	}
	if (manifest.version !== entry.version) {
		findings.push(
			`payload version ${manifest.version} differs from catalog version ${entry.version}`,
		);
	}
	const paths = walk(payload);
	const extensions = manifest.omp?.extensions;
	if (!Array.isArray(extensions) || extensions.some(path => typeof path !== "string")) {
		findings.push("payload omp.extensions must list extension module paths");
	} else {
		const declared = new Set(extensions);
		for (const extension of declared) {
			const path = join(payload, extension);
			if (
				!extension.startsWith("./extensions/") ||
				!paths.includes(extension.slice(2)) ||
				!statSync(path).isFile()
			)
				findings.push(`extension module missing: ${extension}`);
		}
		for (const path of paths) {
			if (path.startsWith("extensions/") && path.endsWith(".ts") && !declared.has(`./${path}`))
				findings.push(`extension entry missing: ./${path}`);
		}
	}
	for (const skill of SKILLS) {
		if (!existsSync(join(payload, "skills", skill, "SKILL.md")))
			findings.push(`skill missing: ${skill}`);
	}
	if (existsSync(join(payload, "commands"))) findings.push("unexpected commands directory");
	for (const asset of SKILL_ASSETS) {
		const path = join(payload, asset);
		if (!existsSync(path)) {
			findings.push(`skill asset missing: ${asset}`);
			continue;
		}
		try {
			accessSync(path, constants.R_OK);
			const stats = statSync(path);
			if (!stats.isFile()) throw new Error("not a regular file");
			if (asset.endsWith(".py") && platform !== "win32" && (stats.mode & 0o111) === 0) {
				findings.push(`skill asset is not executable: ${asset}`);
			}
		} catch (error) {
			findings.push(`skill asset is not readable: ${asset} (${reason(error)})`);
		}
	}
	for (const rule of RULES) {
		if (!existsSync(join(payload, rule))) findings.push(`rule missing: ${rule}`);
	}
	try {
		const lsp = readJson(join(payload, LSP_CONFIG)) as { servers?: Record<string, unknown> };
		if (!lsp.servers || typeof lsp.servers !== "object") findings.push("LSP config has no servers");
	} catch (error) {
		findings.push(`LSP config is unreadable: ${reason(error)}`);
	}
	try {
		const mcp = readJson(join(payload, MCP_CONFIG)) as {
			mcpServers?: Record<string, { args?: string[] }>;
		};
		if (!mcp.mcpServers?.mail) findings.push("MCP server not declared: mail");
		for (const server of Object.values(mcp.mcpServers ?? {})) {
			for (const arg of server.args ?? []) {
				const file = /^\$\{CLAUDE_PLUGIN_ROOT\}\/(.+)$/.exec(arg)?.[1];
				if (!file) continue;
				const path = join(payload, file);
				if (!existsSync(path) || !statSync(path).isFile())
					findings.push(`MCP server file missing: ${file}`);
			}
		}
		if (!existsSync(join(payload, "mail/outlook.ps1")))
			findings.push("MCP server file missing: mail/outlook.ps1");
	} catch (error) {
		findings.push(`MCP config is unreadable: ${reason(error)}`);
	}
	for (const path of paths) {
		const name = path.split("/").at(-1) as string;
		if (DEVELOPMENT_ENTRIES[name] || name.endsWith(".test.ts") || name.startsWith("test_")) {
			findings.push(`development file inside the payload: ${PAYLOAD}/${path}`);
		}
	}
	return findings;
}
