import { mkdtemp, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { isAbsolute, join, parse } from "node:path";
import type { ExtensionAPI } from "@oh-my-pi/pi-coding-agent";

export type CommitAction = "commit" | "amend" | "preview";

export interface CommitInput {
	action: CommitAction;
	subject: string;
	/** Why the change exists. Empty for a subject-only message. */
	body: string;
	/** Absolute target path. Omit it to use the session directory. */
	repo?: string;
}

export interface CommandResult {
	exitCode: number;
	stdout: string;
	stderr: string;
}

export type CommandRunner = (args: string[], cwd: string) => Promise<CommandResult>;

const SUBJECT_PATTERN = /^[a-z]+(?:\([^)]+\))?: .+$/u;
const BREAKING_SUBJECT = /^[a-z]+(?:\([^)]+\))?!:/u;
const GITHUB_OWNER_PATH = /^\/?glockyco\/[\w.-]+\/?$/iu;
const LINE_LENGTH = 72;

export function parseCommitInput(params: Partial<Record<keyof CommitInput, unknown>>): CommitInput {
	const action = params.action;
	const subject = params.subject;
	const body = params.body ?? "";
	if (action !== "commit" && action !== "amend" && action !== "preview") {
		throw new Error("action must be commit, amend, or preview");
	}
	if (typeof subject !== "string" || typeof body !== "string") {
		throw new Error("subject and body must be strings");
	}
	if (subject.includes("\\n") || body.includes("\\n")) {
		throw new Error("subject and body must use real structured fields, not literal \\n text");
	}
	const trimmedSubject = subject.trim();
	if (!trimmedSubject) throw new Error("commit subject is required");
	if (trimmedSubject.length > LINE_LENGTH) {
		throw new Error(`subject must be ${LINE_LENGTH} characters or less`);
	}
	if (/[\r\n]/u.test(subject)) throw new Error("subject must be one line");
	const repo = params.repo;
	if (repo !== undefined) {
		if (
			typeof repo !== "string" ||
			!isAbsolute(repo) ||
			(process.platform === "win32" && parse(repo).root.length === 1)
		) {
			throw new Error("repo must be an absolute path. Omit it to use the session directory.");
		}
		return { action, subject: trimmedSubject, body, repo };
	}
	return { action, subject: trimmedSubject, body };
}

export function wrapBody(body: string, lineLength = LINE_LENGTH): string {
	if (!body.trim()) return "";
	const lines = body.replace(/^(?:[ \t]*\r?\n)+|(?:\r?\n[ \t]*)+$/gu, "").split(/\r?\n/u);
	let trailerStart = lines.length;
	while (trailerStart > 0 && lines[trailerStart - 1]?.trim()) trailerStart--;
	const trailers = lines
		.slice(trailerStart)
		.every(line => /^(?:[^\s:]+(?::[ \t]+|[ \t]+#)|BREAKING CHANGE:[ \t]+)\S.*$/u.test(line));
	const output: string[] = [];
	let pending: string[] = [];
	let prefix = "";
	let fenceLength = 0;
	const flush = () => {
		if (pending.length) {
			output.push(wrapParagraph(pending.join(" "), lineLength, prefix));
			pending = [];
		}
		prefix = "";
	};
	for (const [index, line] of lines.entries()) {
		if (fenceLength) {
			output.push(line);
			const closing = /^[ \t]*`{3,}[ \t]*$/u.exec(line);
			if (closing && closing[0].trim().length >= fenceLength) fenceLength = 0;
			continue;
		}
		const fence = /^[ \t]*`{3,}/u.exec(line);
		if (fence) {
			flush();
			fenceLength = fence[0].trim().length;
			output.push(line);
		} else if (!line.trim()) {
			flush();
			if (output.length && output[output.length - 1] !== "") output.push("");
		} else if (trailers && index >= trailerStart) {
			flush();
			output.push(line);
		} else {
			const marker = /^[ \t]*(?:[-*+]|\d+[.)]) /u.exec(line);
			if (marker) {
				flush();
				prefix = marker[0];
				pending.push(line.slice(prefix.length));
			} else if (/^(?: {4}| {0,3}\t)/u.test(line)) {
				flush();
				output.push(line);
			} else {
				if (prefix && !/^[ \t]/u.test(line)) flush();
				pending.push(line);
			}
		}
	}
	flush();
	return output.join("\n");
}

export function formatCommitMessage(input: Pick<CommitInput, "subject" | "body">): string {
	const body = wrapBody(input.body);
	return body ? `${input.subject.trim()}\n\n${body}\n` : `${input.subject.trim()}\n`;
}

/**
 * Verify the target and report its work tree root.
 *
 * A caller that names the wrong directory must learn so here, before a message
 * file exists and before Git mutates anything. The root is reported rather than
 * the given path because Git walks up from a subdirectory, so the given path
 * alone does not identify the repository that receives the commit.
 */
async function resolveRepository(target: string, runner: CommandRunner): Promise<string> {
	const stats = await stat(target).catch(() => undefined);
	if (!stats) throw new Error(`repository path does not exist: ${target}`);
	if (!stats.isDirectory()) throw new Error(`repository path is not a directory: ${target}`);

	const toplevel = await runner(["rev-parse", "--show-toplevel"], target);
	if (toplevel.exitCode !== 0) {
		throw new Error(`repository path is not inside a Git work tree: ${target}`);
	}
	return toplevel.stdout.trim();
}

function isPersonalOrigin(origin: string): boolean {
	if (!origin.includes("://")) {
		const path = /^(?:[^/@:\s]+@)?github\.com:(.+)$/iu.exec(origin)?.[1];
		return path !== undefined && GITHUB_OWNER_PATH.test(path);
	}
	const url = URL.parse(origin);
	return (
		url !== null &&
		(url.protocol === "https:" || url.protocol === "http:" || url.protocol === "ssh:") &&
		url.hostname.toLowerCase() === "github.com" &&
		GITHUB_OWNER_PATH.test(url.pathname)
	);
}

export async function executeCommit(
	params: Partial<Record<keyof CommitInput, unknown>>,
	cwd: string,
	runner: CommandRunner = runGit,
): Promise<{ message: string; repository: string; result?: CommandResult }> {
	const input = parseCommitInput(params);
	const repository = await resolveRepository(input.repo ?? cwd, runner);
	const origin = await runner(["remote", "get-url", "origin"], repository);
	if (origin.exitCode !== 0 && origin.exitCode !== 2) {
		throw new Error(
			`Could not read the origin remote in ${repository}. Check the Git configuration.`,
		);
	}
	if (origin.exitCode === 2 || isPersonalOrigin(origin.stdout.trim())) {
		if (BREAKING_SUBJECT.test(input.subject)) {
			throw new Error(
				"Do not put a breaking-change marker in the subject. Explain the breaking change in the body.",
			);
		}
		if (!SUBJECT_PATTERN.test(input.subject)) {
			throw new Error("subject must match Conventional Commits: type[(scope)]: summary");
		}
		if (!input.body.trim()) {
			throw new Error("commit body is required here and must explain why the change exists");
		}
	}
	const message = formatCommitMessage(input);
	if (input.action === "preview") return { message, repository };
	const directory = await mkdtemp(join(tmpdir(), "personal-commit-"));
	const messagePath = join(directory, "message.txt");
	try {
		await writeFile(messagePath, message, "utf8");
		const args =
			input.action === "amend"
				? ["commit", "--amend", "-F", messagePath]
				: ["commit", "-F", messagePath];
		const result = await runner(args, repository);
		if (result.exitCode !== 0) {
			throw new Error(result.stderr.trim() || result.stdout.trim() || "git commit failed");
		}
		return { message, repository, result };
	} finally {
		await rm(directory, { recursive: true, force: true });
	}
}

function wrapParagraph(paragraph: string, lineLength: number, prefix = ""): string {
	const words = paragraph.trim().replace(/\s+/gu, " ").split(" ");
	const lines: string[] = [];
	const continuation = prefix.replace(/[^\t]/gu, " ");
	let current = prefix;
	let hasWord = false;
	for (const word of words) {
		if (!hasWord) {
			current += word;
			hasWord = true;
		} else if (current.length + 1 + word.length <= lineLength) {
			current += ` ${word}`;
		} else {
			lines.push(current);
			current = `${continuation}${word}`;
		}
	}
	if (hasWord) lines.push(current);
	return lines.join("\n");
}

async function runGit(args: string[], cwd: string): Promise<CommandResult> {
	const process = Bun.spawn(["git", ...args], { cwd, stdout: "pipe", stderr: "pipe" });
	const [stdout, stderr, exitCode] = await Promise.all([
		new Response(process.stdout).text(),
		new Response(process.stderr).text(),
		process.exited,
	]);
	return { exitCode, stdout, stderr };
}

export default function personalCommit(pi: ExtensionAPI): void {
	const z = pi.zod;
	pi.registerTool({
		name: "personal_commit",
		label: "Personal Commit",
		description:
			"Preview, create, or amend a local Git commit from a subject and a causal body. Uses Conventional Commits and requires the body for glockyco GitHub repositories and repositories without origin. Does not stage or push.",
		parameters: z.object({
			action: z.enum(["commit", "amend", "preview"] as const),
			subject: z.string().describe(`one line, at most ${LINE_LENGTH} characters`),
			body: z
				.string()
				.optional()
				.describe(
					"why the change exists, not who asked for it. Required for glockyco GitHub repositories and repositories without origin. Elsewhere, omit it where the repository's history has no bodies",
				),
			repo: z
				.string()
				.optional()
				.describe(
					"absolute repository path for any action, including preview. Omit to use the session directory",
				),
		}),
		async execute(_toolCallId, params, signal, _onUpdate, ctx) {
			if (signal?.aborted) throw new Error("commit cancelled");
			const { message, repository, result } = await executeCommit(params, ctx.cwd);
			const output = result?.stdout.trim();
			const target = params.action === "preview" ? "would commit in" : "repository";
			return {
				content: [{ type: "text", text: `${target}: ${repository}\n${output || message}` }],
				details: { action: params.action, message, repository },
			};
		},
	});
}
