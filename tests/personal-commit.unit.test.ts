import { afterEach, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import type * as CommitModule from "../plugin/extensions/personal-commit.ts";
import type { CommandRunner } from "../plugin/extensions/personal-commit.ts";

// PERSONAL_PLUGIN_DIR selects an installed release at run time, so the module
// path cannot be static; the default is the source payload.
const pluginRoot = process.env.PERSONAL_PLUGIN_DIR ?? join(import.meta.dir, "..", "plugin");
const { executeCommit, formatCommitMessage, parseCommitInput, wrapBody } = (await import(
	pathToFileURL(join(pluginRoot, "extensions", "personal-commit.ts")).href
)) as typeof CommitModule;

const temporaryDirectories: string[] = [];

afterEach(() => {
	for (const directory of temporaryDirectories.splice(0)) {
		rmSync(directory, { recursive: true, force: true });
	}
});

describe("structured input", () => {
	test("accepts all actions and rejects literal escaped newlines", () => {
		expect(
			parseCommitInput({ action: "preview", subject: "docs: explain policy", body: "State why." }),
		).toEqual({ action: "preview", subject: "docs: explain policy", body: "State why." });
		expect(() =>
			parseCommitInput({ action: "commit", subject: "docs: bad\\nsubject", body: "Why." }),
		).toThrow(/literal/);
		expect(() =>
			parseCommitInput({ action: "commit", subject: "docs: bad", body: "One\\nTwo" }),
		).toThrow(/literal/);
		expect(() => parseCommitInput({ action: "delete", subject: "docs: bad", body: "Why." })).toThrow(
			/action/,
		);
	});

	test("requires a single-line subject at the stated limit", () => {
		for (const subject of ["", " ", "first\rsecond", "first\nsecond", "x".repeat(73)]) {
			expect(() => parseCommitInput({ action: "preview", subject, body: "Reason." })).toThrow(
				/subject/,
			);
		}
		expect(
			parseCommitInput({ action: "preview", subject: "x".repeat(72), body: "Reason." }).subject,
		).toHaveLength(72);
	});

	test("writes a subject-only message when the body is omitted or blank", () => {
		for (const body of [undefined, "", " \n"]) {
			const input = parseCommitInput({ action: "preview", subject: "Fix typos", body });
			expect(formatCommitMessage(input)).toBe("Fix typos\n");
		}
	});
});

describe("message formatting", () => {
	test("preserves paragraphs and indivisible long tokens", () => {
		const url = "https://example.test/a/path/that/is/longer/than/the/ordinary/wrapping/limit";
		const formatted = wrapBody(
			`The previous path was mutable, so the package could drift after activation. ${url}\n\nThe store path fixes that drift.`,
		);
		expect(formatted).toContain(`\n${url}\n`);
		expect(formatted).toContain("\n\nThe store path fixes that drift.");
		expect(
			formatted
				.split("\n")
				.filter(line => line !== url)
				.every(line => line.length <= 72),
		).toBe(true);
	});

	test("keeps the reader list separate from prose without blank lines", () => {
		const body = `The analysis consumes one normalized episode table, but identification
runs store raw attempt records with transcripts. The reader:
- maps strategies to the three tool-use settings;
- links transformed cases to their untransformed counterparts;
- counts a success only for a single reported line that equals the tracked
  fault line;
- keeps round-limit and malformed answers as unanswered episodes, and
  excludes and counts API, transport, and empty-response failures;
- prices cache writes the way the run's usage totals do;
- subtracts the repair-test time from episode wall time.
Snapshots built before the generator recorded difficulty get it from
LeetCodeDataset at a pinned revision. Unknown metadata, strategies, tools,
or errors stop the conversion instead of being guessed.`;
		const message = formatCommitMessage({ subject: "feat: read episode records", body });
		expect(message).toContain("with transcripts. The reader:\n- maps strategies");
		expect(message).toContain("\n- links transformed cases");
		expect(message).toContain("\n- counts a success");
		expect(message).toContain("\n  tracked fault line;\n- keeps round-limit");
		expect(message).toContain("\n  excludes and counts API, transport, and empty-response failures;");
		expect(message).toContain("\n- prices cache writes");
		expect(message).toContain(
			"\n- subtracts the repair-test time from episode wall time.\nSnapshots built",
		);
		expect(message.split("\n").every(line => line.length <= 72)).toBe(true);
	});

	test("wraps all bullet markers with a hanging indent", () => {
		const words = Array<string>(20).fill("word");
		for (const marker of ["-", "*", "+"]) {
			expect(wrapBody(`${marker} ${words.join(" ")}`)).toBe(
				`${marker} ${words.slice(0, 14).join(" ")}\n  ${words.slice(14).join(" ")}`,
			);
		}
	});

	test("wraps ordered lists including multi-digit markers", () => {
		const words = Array<string>(20).fill("word");
		const markers = ["1.", "2)", "10.", "10)"];
		const body = markers.map(marker => `${marker} ${words.join(" ")}`).join("\n");
		expect(wrapBody(body)).toBe(
			markers
				.map(marker => {
					const count = marker.length === 2 ? 14 : 13;
					return `${marker} ${words.slice(0, count).join(" ")}\n${" ".repeat(marker.length + 1)}${words.slice(count).join(" ")}`;
				})
				.join("\n"),
		);
	});

	test("preserves nested markers even at the code indentation threshold", () => {
		const words = Array<string>(20).fill("word");
		expect(wrapBody(`- Parent item\n    - ${words.join(" ")}\n  * Another nested item`)).toBe(
			`- Parent item\n    - ${words.slice(0, 13).join(" ")}\n      ${words.slice(13).join(" ")}\n  * Another nested item`,
		);
	});

	test("reflows indented item continuations but ends a list at unindented prose", () => {
		expect(wrapBody("- First part\n  of the item\nFollowing prose\ncontinues here.")).toBe(
			"- First part of the item\nFollowing prose continues here.",
		);
		expect(wrapBody("- First item\n\nAnother paragraph.")).toBe("- First item\n\nAnother paragraph.");
	});

	test("preserves fenced code including blank lines and overlong lines", () => {
		const code = `\`\`\`ts\nconst value = "${"x".repeat(90)}";\n\n    run(  value );\n\`\`\``;
		expect(wrapBody(`Why this matters.\n${code}\nFollowing prose\nreflows.`)).toBe(
			`Why this matters.\n${code}\nFollowing prose reflows.`,
		);
		expect(wrapBody(`\`\`\`\`\n\`\`\`\n\n- not a list\n\`\`\`\``)).toBe(
			`\`\`\`\`\n\`\`\`\n\n- not a list\n\`\`\`\``,
		);
	});

	test("preserves indented code at body edges through message formatting", () => {
		const code = `    const value = "${"x".repeat(90)}";  \n\tuse(  value );`;
		expect(formatCommitMessage({ subject: "fix: keep code indentation", body: code })).toBe(
			`fix: keep code indentation\n\n${code}\n`,
		);
	});

	test("preserves final Git trailer lines without reflow", () => {
		const trailers = `Signed-off-by: Example Person <person@example.test>\nFixes #123\nBREAKING CHANGE: ${"word ".repeat(20).trim()}`;
		expect(wrapBody(`The incompatibility needs an explanation.\n\n${trailers}`)).toBe(
			`The incompatibility needs an explanation.\n\n${trailers}`,
		);
		expect(wrapBody(trailers)).toBe(trailers);
	});

	test("does not treat mixed or non-final prose as a trailer block", () => {
		expect(wrapBody("Reason: one line\nand another line.")).toBe(
			"Reason: one line and another line.",
		);
		expect(wrapBody("Reason: one line\nFixes #123\n\nFinal prose.")).toBe(
			"Reason: one line Fixes #123\n\nFinal prose.",
		);
	});

	test("reflows ordinary prose and normalizes paragraph separation as before", () => {
		const words = Array<string>(20).fill("word");
		expect(
			wrapBody(
				`  ${words.slice(0, 10).join(" ")}\n${words.slice(10).join(" ")}\n\n \nNext paragraph.`,
			),
		).toBe(`${words.slice(0, 14).join(" ")}\n${words.slice(14).join(" ")}\n\nNext paragraph.`);
	});

	test("does not break overlong list tokens", () => {
		const token = `https://example.test/${"x".repeat(90)}`;
		expect(wrapBody(`- Explain why ${token} stays intact.`)).toBe(
			`- Explain why\n  ${token}\n  stays intact.`,
		);
	});
});

describe("Git transport", () => {
	test.each(["commit", "amend", "preview"] as const)(
		"rejects relative %s targets before consulting Git",
		async action => {
			const runner: CommandRunner = async () => {
				throw new Error("Git must not run");
			};
			await expect(
				executeCommit(
					{ action, repo: ".", subject: "fix: avoid guessing", body: "A shell can change directories." },
					"/unused",
					runner,
				),
			).rejects.toThrow(/absolute path/);
		},
	);

	test.each([
		["https://github.com/glockyco/notes.git"],
		["git@github.com:glockyco/notes.git"],
		["ssh://git@GITHUB.COM/GLOCKYCO/notes.git"],
		[undefined],
	])("keeps the personal grammar for origin %s", async origin => {
		const root = mkdtempSync(join(tmpdir(), "personal commit mock test "));
		temporaryDirectories.push(root);
		const runner: CommandRunner = async args =>
			args[0] === "rev-parse"
				? { exitCode: 0, stdout: root, stderr: "" }
				: { exitCode: origin === undefined ? 2 : 0, stdout: origin ?? "", stderr: "" };
		for (const subject of ["feat!: incompatible", "feat(api)!: incompatible"]) {
			await expect(
				executeCommit({ action: "preview", subject, body: "Explain the break." }, root, runner),
			).rejects.toThrow(/breaking change in the body/);
		}
		await expect(
			executeCommit(
				{ action: "preview", subject: "Explain the change", body: "Reason." },
				root,
				runner,
			),
		).rejects.toThrow(/Conventional/);
		for (const body of [undefined, "", " \n"]) {
			await expect(
				executeCommit({ action: "preview", subject: "fix: typos", body }, root, runner),
			).rejects.toThrow(/body is required/);
		}
		await expect(
			executeCommit(
				{ action: "preview", subject: "feat(api): explain", body: "Reason." },
				root,
				runner,
			),
		).resolves.toMatchObject({ repository: root });
	});
	test.each([
		"https://github.com/other/notes.git",
		"https://github.com.example.test/glockyco/notes.git",
		"git@github.com:glockyco-tools/notes.git",
		"https://github.com/other/glockyco",
		"https://github.com/glockyco",
		"/local/glockyco/notes.git",
	])("previews a foreign subject after read-only verification for %s", async origin => {
		const root = mkdtempSync(join(tmpdir(), "personal commit mock test "));
		temporaryDirectories.push(root);
		const calls: string[][] = [];
		const runner: CommandRunner = async args => {
			calls.push(args);
			return { exitCode: 0, stdout: args[0] === "rev-parse" ? root : origin, stderr: "" };
		};
		const { message, repository } = await executeCommit(
			{
				action: "preview",
				subject: "[DOCS] Describe setup",
				body: "New readers need the location.",
				repo: root,
			},
			"/unused",
			runner,
		);
		expect(repository).toBe(root);
		expect(message).toStartWith("[DOCS] Describe setup\n\n");
		const subjectOnly = await executeCommit(
			{ action: "preview", subject: "Fix typos", repo: root },
			"/unused",
			runner,
		);
		expect(subjectOnly.message).toBe("Fix typos\n");
		expect(calls.slice(0, 2)).toEqual([
			["rev-parse", "--show-toplevel"],
			["remote", "get-url", "origin"],
		]);
	});

	test("requests exactly one Git mutation, in the resolved repository", async () => {
		const root = mkdtempSync(join(tmpdir(), "personal commit mock test "));
		temporaryDirectories.push(root);
		const calls: Array<{ args: string[]; cwd: string }> = [];
		// A stub stands in for Git so the arguments can be observed. It answers
		// the repository query the way Git does, because resolution now precedes
		// the mutation.
		const runner: CommandRunner = async (args, cwd) => {
			calls.push({ args, cwd });
			const stdout = args[0] === "rev-parse" ? `${root}\n` : "ok";
			return { exitCode: 0, stdout, stderr: "" };
		};
		await executeCommit(
			{ action: "commit", subject: "feat: add transport", body: "A stable reason exists." },
			root,
			runner,
		);
		const mutations = calls.filter(call => call.args[0] === "commit");
		expect(mutations).toHaveLength(1);
		expect(mutations[0]?.cwd).toBe(root);
		expect(mutations[0]?.args.slice(0, 2)).toEqual(["commit", "-F"]);
		expect(mutations[0]?.args).not.toContain("--no-verify");
		expect(calls.filter(call => call.args[0] !== "commit").map(call => call.args)).toEqual([
			["rev-parse", "--show-toplevel"],
			["remote", "get-url", "origin"],
		]);
	});
});
