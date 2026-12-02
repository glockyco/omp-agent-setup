import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { randomBytes } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import type {
	ExtensionAPI,
	ExtensionContext,
	ExtensionToolDefinition,
} from "@oh-my-pi/pi-coding-agent";
import type * as VaultModule from "../plugin/extensions/vault.ts";
import type {
	CommandResult,
	Keystore,
	ProcessRunner,
	VaultDeps,
} from "../plugin/extensions/vault.ts";

// PERSONAL_PLUGIN_DIR selects an installed release at run time, so the module
// path cannot be static; the default is the source payload.
const pluginRoot = process.env.PERSONAL_PLUGIN_DIR ?? join(import.meta.dir, "..", "plugin");
const {
	clearRegistry,
	createKeystore,
	createVaultExtension,
	formatValue,
	nextMidnight,
	runProcess,
} = (await import(
	pathToFileURL(join(pluginRoot, "extensions", "vault.ts")).href
)) as typeof VaultModule;

// Canary values match no OMP built-in token pattern, so only this extension can redact them.
const PASSWORD = "canary-pw-Kq7!zX";
const MASTER = "master correct horse";
const ITEMS = [
	{
		id: "11111111-aaaa-4bbb-8ccc-000000000001",
		name: "ANITA vLLM external",
		notes: 'multi\nline note "quoted" $HOME',
		login: {
			username: "anita-service",
			password: PASSWORD,
			totp: "otpauth://totp/x?secret=ABC",
			uris: [{ uri: "https://vllm.example.org" }],
		},
		fields: [{ name: "Api Token", value: "tok_canary_9f8e7d" }],
	},
	{
		id: "11111111-aaaa-4bbb-8ccc-000000000002",
		name: "Other login",
		login: { username: "u", password: "short" },
	},
];

interface BwOptions {
	/** Two-step methods the account has, by bw provider id, with the code each accepts. */
	twoFactor?: Record<string, string>;
	invalidCodeError?: string;
	newDevice?: boolean;
	unlockError?: string;
	/** An entry that the server holds and the local copy gets with the second sync. */
	lateItem?: { id: string; name: string };
	/** Fail every sync after the first with this message. */
	laterSyncError?: string;
}

/** A stub `bw` keyed by data directory, close enough to the real CLI's status machine. */
function fakeBw(options: BwOptions = {}) {
	const accounts = new Map<string, { loggedIn: boolean; key?: string; server?: string }>();
	const calls: Array<{
		args: string[];
		env: Record<string, string | undefined>;
		twoStep: boolean;
	}> = [];
	let emailed = false;
	let syncs = 0;
	const ok = (stdout = ""): CommandResult => ({ exitCode: 0, stdout, stderr: "" });
	const fail = (message: string): CommandResult => ({ exitCode: 1, stdout: "", stderr: message });
	const run: ProcessRunner = async (command, { env, twoStep }) => {
		const [binary, ...args] = command;
		if (binary !== "bw") throw new Error(`unexpected command ${binary}`);
		calls.push({ args, env, twoStep: twoStep !== undefined });
		const directory = env.BITWARDENCLI_APPDATA_DIR ?? "";
		const account = accounts.get(directory) ?? { loggedIn: false };
		accounts.set(directory, account);
		const unlocked = account.loggedIn && account.key !== undefined && env.BW_SESSION === account.key;
		const flag = (name: string) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
		const newKey = () => {
			account.key = randomBytes(64).toString("base64");
			return account.key;
		};
		switch (`${args[0]} ${args[1] ?? ""}`.trim()) {
			case "status":
				return ok(
					JSON.stringify({
						status: !account.loggedIn ? "unauthenticated" : unlocked ? "unlocked" : "locked",
					}),
				);
			case "config server":
				account.server = args[2];
				return ok();
			case "login --apikey":
				if (env.BW_CLIENTID !== "user.client" || env.BW_CLIENTSECRET !== "client-secret")
					return fail("client_id or client_secret is incorrect.");
				account.loggedIn = true;
				return ok("You are logged in!");
			case "unlock --passwordenv": {
				const variable = flag("--passwordenv") ?? "";
				if (env[variable] !== MASTER) return fail(options.unlockError ?? "Invalid master password.");
				return ok(newKey());
			}
			case "lock":
				account.key = undefined;
				return ok("Your vault is locked.");
			case "sync":
			case "list items":
			case "get item":
			case "get totp":
				if (!unlocked) return fail("Vault is locked.");
				break;
			default:
				if (args[0] !== "login") return fail(`unknown command ${args.join(" ")}`);
				if (env[flag("--passwordenv") ?? ""] !== MASTER)
					return fail("Username or password is incorrect.");
				if (options.twoFactor) {
					const method = flag("--method");
					if (args.includes("--code")) throw new Error("two-step codes must not be in argv");
					if (method === undefined) return fail("Code is required.");
					const expected = options.twoFactor[method];
					if (expected === undefined) return fail("Invalid two-step login method.");
					if (!twoStep || env.BW_NOINTERACTION !== undefined)
						return fail("The code prompt was not enabled.");
					if (method === "1") emailed = true;
					const code = await twoStep.code();
					if (code !== expected)
						return fail(options.invalidCodeError ?? "Two-step token is invalid. Try again.");
				}
				if (options.newDevice) return { ...fail("Code is required."), deviceVerification: true };
				account.loggedIn = true;
				return ok(newKey());
		}
		if (args[0] === "sync") {
			syncs += 1;
			if (syncs > 1 && options.laterSyncError) return fail(options.laterSyncError);
			return ok("Syncing complete.");
		}
		if (args[0] === "list") {
			const search = (flag("--search") ?? "").toLowerCase();
			const local = options.lateItem && syncs > 1 ? [...ITEMS, options.lateItem] : ITEMS;
			return ok(JSON.stringify(local.filter(item => item.name.toLowerCase().includes(search))));
		}
		const item = ITEMS.find(entry => entry.id === args[2]);
		if (!item) return fail("Not found.");
		return ok(args[1] === "totp" ? "123456" : JSON.stringify(item));
	};
	return {
		run,
		calls,
		accounts,
		get emailed() {
			return emailed;
		},
	};
}

function memoryKeystore(): Keystore & { data: Map<string, string> } {
	const data = new Map<string, string>();
	return {
		data,
		read: async vault => data.get(vault),
		write: async (vault, value) => void data.set(vault, value),
		remove: async vault => void data.delete(vault),
	};
}

/** Scripted UI: each select/input takes the next answer and records the prompt. */
function scriptedContext(answers: Array<string | undefined>, hasUI = true) {
	const prompts: Array<{ title: string; secret: boolean; kind: string }> = [];
	const take = (kind: string, title: string, secret = false) => {
		prompts.push({ title, secret, kind });
		if (answers.length === 0) throw new Error(`unexpected prompt: ${title}`);
		return Promise.resolve(answers.shift());
	};
	const ctx: ExtensionContext = {
		mode: "tui",
		cwd: tmpdir(),
		hasUI,
		ui: {
			notify: () => {},
			setStatus: () => {},
			select: title => take("select", title),
			input: (title, _placeholder, options) => take("input", title, options?.secret === true),
		},
		sessionManager: {
			getCwd: () => tmpdir(),
			getSessionDir: () => tmpdir(),
			getSessionId: () => "session",
			getArtifactsDir: () => null,
			getLeafId: () => null,
			getBranch: () => [],
		},
	};
	return { ctx, prompts };
}

type Handler = (event: Record<string, unknown>, ctx?: ExtensionContext) => unknown;

function load(deps: VaultDeps) {
	let tool: ExtensionToolDefinition | undefined;
	const handlers = new Map<string, Handler>();
	const schema = (value: Record<string, unknown>): Record<string, unknown> => ({
		...value,
		optional: () => schema({ ...value, optional: true }),
		describe: () => schema(value),
	});
	createVaultExtension(deps)({
		zod: {
			string: () => schema({ type: "string" }),
			enum: (values: readonly string[]) => schema({ type: "enum", values }),
			object: (shape: Record<string, unknown>) => ({ type: "object", shape }),
		},
		registerTool: (definition: unknown) => {
			tool = definition as unknown as typeof tool;
		},
		on: (event: string, handler: Handler) => handlers.set(event, handler),
	} as unknown as ExtensionAPI);
	if (!tool) throw new Error("vault tool not registered");
	const registered = tool;
	const call = async (
		params: Record<string, unknown>,
		ctx: ExtensionContext,
		signal?: AbortSignal,
	) => (await registered.execute("call", params, signal, undefined, ctx)).content[0]?.text ?? "";
	const hook = (event: string) => {
		const handler = handlers.get(event);
		if (!handler) throw new Error(`no ${event} handler`);
		return handler;
	};
	return { call, hook, description: registered.description };
}

let home: string;
let clock: Date;

beforeEach(() => {
	home = mkdtempSync(join(tmpdir(), "vault-test-"));
	clock = new Date(2026, 9, 30, 10, 0, 0);
});

afterEach(() => {
	clearRegistry();
	rmSync(home, { recursive: true, force: true });
});

function setup(options: BwOptions = {}) {
	const bw = fakeBw(options);
	const keystore = memoryKeystore();
	const deps = { home, run: bw.run, keystore, now: () => clock };
	return { bw, keystore, deps, ...load(deps) };
}

const deliver = { action: "file", vault: "scch", id: ITEMS[0]?.id, purpose: "test the key" };

describe("search freshness", () => {
	const late = { id: "11111111-aaaa-4bbb-8ccc-000000000009", name: "OpenAlex" };
	const syncCount = (bw: ReturnType<typeof fakeBw>) =>
		bw.calls.filter(entry => entry.args[0] === "sync").length;

	test("an entry added after the first sync is found without another unlock", async () => {
		const { bw, call } = setup({ lateItem: late });
		const { ctx, prompts } = scriptedContext(["me@scch.at", MASTER]);
		await call({ action: "search", vault: "scch", query: "anita" }, ctx);
		const asked = prompts.length;

		const result = await call({ action: "search", vault: "scch", query: "openalex" }, ctx);

		expect(result).toContain("OpenAlex");
		expect(prompts.length).toBe(asked);
		expect(syncCount(bw)).toBe(2);
	});

	test("a search that stays empty reports no entries after exactly one more sync", async () => {
		const { bw, call } = setup();
		const { ctx } = scriptedContext(["me@scch.at", MASTER]);

		const result = await call({ action: "search", vault: "scch", query: "nonexistent" }, ctx);

		expect(result).toContain("No entries in scch match");
		expect(syncCount(bw)).toBe(2);
	});

	test("a failed sync after an empty search is a failure, not an empty result", async () => {
		const { call } = setup({ lateItem: late, laterSyncError: "Syncing failed: fetch failed" });
		const { ctx } = scriptedContext(["me@scch.at", MASTER]);

		await expect(call({ action: "search", vault: "scch", query: "openalex" }, ctx)).rejects.toThrow(
			/bw sync failed/,
		);
	});
});

describe("login and unlock", () => {
	test("first use logs in through masked prompts and keeps the password out of arguments", async () => {
		const { bw, keystore, call } = setup();
		const { ctx, prompts } = scriptedContext(["me@scch.at", MASTER]);
		const result = await call({ action: "search", vault: "scch", query: "anita" }, ctx);

		expect(result).toContain("ANITA vLLM external");
		expect(prompts.map(prompt => [prompt.kind, prompt.secret])).toEqual([
			["input", false],
			["input", true],
		]);
		expect(bw.calls.find(entry => entry.args[0] === "config")?.args).toEqual([
			"config",
			"server",
			"https://password.scch.at",
		]);
		for (const entry of bw.calls) expect(entry.args.join(" ")).not.toContain(MASTER);
		const cached = JSON.parse(keystore.data.get("scch") ?? "{}");
		expect(cached.expires).toBe(nextMidnight(clock));
		expect(
			bw.calls.every(
				entry => entry.env.BITWARDENCLI_APPDATA_DIR === join(home, ".omp", "vault", "bw", "scch"),
			),
		).toBe(true);
	});

	const YUBIKEY_CODE = "cccccbhkevrjkrtlfngujrrnkgjrtlkhbeiguetefhec";

	test("one masked prompt takes a YubiKey touch or an authenticator code", async () => {
		for (const [method, code] of [
			["3", YUBIKEY_CODE],
			["0", "246810"],
		] as const) {
			const { bw, call } = setup({ twoFactor: { [method]: code } });
			const { ctx, prompts } = scriptedContext(["me@scch.at", MASTER, code]);
			await call({ action: "search", vault: "scch", query: "" }, ctx);
			expect(prompts.map(prompt => prompt.kind)).toEqual(["input", "input", "input"]);
			expect(prompts.at(-1)?.secret).toBe(true);
			const attempts = bw.calls.filter(entry => entry.args[0] === "login");
			expect(attempts.map(entry => [entry.twoStep, entry.env.BW_NOINTERACTION])).toEqual([
				[false, "true"],
				[true, undefined],
			]);
			expect(attempts[1]?.args.slice(-2)).toEqual(["--method", method]);
			for (const { args, env } of attempts) {
				expect(args.join(" ")).not.toContain(code);
				expect(args).not.toContain("--code");
				expect(Object.values(env)).not.toContain(code);
				expect(env.VAULT_MASTER_PASSWORD).toBe(MASTER);
			}
			clearRegistry();
			rmSync(home, { recursive: true, force: true });
		}
	});

	test("an empty code requests one by email and asks for it", async () => {
		const { bw, call } = setup({ twoFactor: { "1": "135791" } });
		const { ctx, prompts } = scriptedContext(["me@scch.at", MASTER, "", "135791"]);
		const input = ctx.ui.input;
		ctx.ui.input = async (title, placeholder, options) => {
			if (title.startsWith("Code from the email")) expect(bw.emailed).toBe(true);
			return input?.(title, placeholder, options);
		};
		await call({ action: "search", vault: "scch", query: "" }, ctx);
		expect(prompts.map(prompt => prompt.secret)).toEqual([false, true, true, true]);
		const attempts = bw.calls.filter(entry => entry.args[0] === "login");
		expect(attempts).toHaveLength(2);
		expect(attempts[1]?.args.slice(-2)).toEqual(["--method", "1"]);
		expect(attempts[1]?.twoStep).toBe(true);
		expect(attempts[1]?.env.BW_NOINTERACTION).toBeUndefined();
		expect(JSON.stringify(attempts.map(entry => entry.args))).not.toMatch(/135791|--code/u);
	});

	test("a wrong or unavailable code fails with the reason instead of asking for an API key", async () => {
		const cases = [
			["000000", /does not use an authenticator app/],
			["", /does not use email/],
			// A YubiKey OTP from another touch: valid modhex, rejected by the server.
			["cccccbhkevrjkrtlfngujrrnkgjrtlkhbeiguetefhed", /Two-step token is invalid/],
		] as const;
		for (const [code, reason] of cases) {
			const { call, bw } = setup({ twoFactor: { "3": YUBIKEY_CODE } });
			const { ctx, prompts } = scriptedContext(["me@scch.at", MASTER, code]);
			await expect(call({ action: "search", vault: "scch", query: "" }, ctx)).rejects.toThrow(reason);
			expect(prompts).toHaveLength(3);
			expect(prompts.some(prompt => prompt.title.includes("API key"))).toBe(false);
			expect(bw.calls.filter(entry => entry.args[0] === "login")).toHaveLength(2);
		}
	});

	test("rejected login credentials and two-step codes explain how to re-enter privately", async () => {
		const login = setup();
		await expect(
			login.call({ action: "search", vault: "scch" }, scriptedContext(["me@scch.at", "typo"]).ctx),
		).rejects.toThrow(/may have been mistyped.*Retry this vault call.*private prompts/);
		await login.call(
			{ action: "search", vault: "scch" },
			scriptedContext(["me@scch.at", MASTER]).ctx,
		);

		const twoStep = setup({ twoFactor: { "0": "246810" } });
		await expect(
			twoStep.call(
				{ action: "search", vault: "scch" },
				scriptedContext(["me@scch.at", MASTER, "000000"]).ctx,
			),
		).rejects.toThrow(/two-step code was rejected or expired.*Retry this vault call.*fresh code/);
		await twoStep.call(
			{ action: "search", vault: "scch" },
			scriptedContext(["me@scch.at", MASTER, "246810"]).ctx,
		);
	});

	test("an expired two-step code requests fresh private input, not API credentials", async () => {
		const { bw, call } = setup({
			twoFactor: { "0": "246810" },
			invalidCodeError: "The code has expired.",
		});
		const { ctx, prompts } = scriptedContext(["me@scch.at", MASTER, "000000"]);
		await expect(call({ action: "search", vault: "scch" }, ctx)).rejects.toThrow(
			/two-step code was rejected or expired.*Retry this vault call.*fresh code/,
		);
		expect(prompts).toHaveLength(3);
		expect(prompts.some(prompt => prompt.title.includes("API key"))).toBe(false);
		expect(bw.calls.filter(entry => entry.args[0] === "login")).toHaveLength(2);
	});

	test("falls back to the personal API key for new-device verification and reuses the password", async () => {
		const { bw, call } = setup({ twoFactor: { "0": "246810" }, newDevice: true });
		const { ctx, prompts } = scriptedContext([
			"me@scch.at",
			MASTER,
			"246810",
			"user.client",
			"client-secret",
		]);
		await call({ action: "search", vault: "scch", query: "" }, ctx);
		expect(prompts.map(prompt => prompt.secret)).toEqual([false, true, true, false, true]);
		const logins = bw.calls.filter(entry => entry.args[0] === "login");
		expect(logins).toHaveLength(3);
		expect(logins[2]?.args).toEqual(["login", "--apikey"]);
		expect(logins[2]?.env.BW_CLIENTSECRET).toBe("client-secret");
		expect(logins[2]?.env.BW_NOINTERACTION).toBe("true");
		expect(bw.calls.find(entry => entry.args[0] === "unlock")?.env.VAULT_MASTER_PASSWORD).toBe(
			MASTER,
		);
		for (const entry of bw.calls)
			expect(entry.args.join(" ")).not.toMatch(/client-secret|246810|--code/u);
	});

	test("a private vault asks for its server once and remembers it", async () => {
		const { bw, call } = setup();
		const { ctx } = scriptedContext(["Bitwarden EU (vault.bitwarden.eu)", "me@example.org", MASTER]);
		await call({ action: "search", vault: "private", query: "" }, ctx);
		expect(bw.accounts.get(join(home, ".omp", "vault", "bw", "private"))?.server).toBe(
			"https://vault.bitwarden.eu",
		);
		const profiles = JSON.parse(readFileSync(join(home, ".omp", "vault", "profiles.json"), "utf8"));
		expect(profiles).toEqual({ private: "https://vault.bitwarden.eu" });
	});

	test("a headless session with approval still needs the main session to unlock again", async () => {
		const { bw, call, deps } = setup();
		await call(
			{ ...deliver, field: "password" },
			scriptedContext(["me@scch.at", MASTER, "Allow always"]).ctx,
		);
		await call({ action: "lock", vault: "scch" }, scriptedContext([]).ctx);
		const { ctx, prompts } = scriptedContext([], false);
		const child = load(deps);
		const before = bw.calls.length;
		await expect(child.call({ ...deliver, field: "password" }, ctx)).rejects.toThrow(
			/locked.*needs an interactive OMP session.*main session.*only the vault, item, field and purpose/,
		);
		expect(prompts).toEqual([]);
		expect(bw.calls.slice(before).map(entry => entry.args)).toEqual([["status"]]);
	});

	test("a cancelled private prompt can be requested again without sending credentials in chat", async () => {
		const { call } = setup();
		await expect(
			call({ action: "search", vault: "scch" }, scriptedContext(["me@scch.at", undefined]).ctx),
		).rejects.toThrow(/cancelled or left empty.*retry this vault call.*never in chat/);
		await call({ action: "search", vault: "scch" }, scriptedContext(["me@scch.at", MASTER]).ctx);
	});

	test("a new process reuses the unlock until midnight, then locks and asks again", async () => {
		const first = setup();
		await first.call(
			{ action: "search", vault: "scch", query: "" },
			scriptedContext(["me@scch.at", MASTER]).ctx,
		);
		await first.call({ ...deliver, field: "password" }, scriptedContext(["Allow always"]).ctx);
		const filesDir = join(home, ".omp", "vault", "files", "scch");
		expect(existsSync(filesDir)).toBe(true);

		// Same keystore and bw state, fresh extension instance: no prompt before midnight.
		const second = load({ ...first.deps });
		await second.call({ action: "search", vault: "scch", query: "" }, scriptedContext([]).ctx);

		clock = new Date(2026, 9, 31, 0, 0, 1);
		const third = load({ ...first.deps });
		const after = scriptedContext([MASTER]);
		await third.call({ action: "search", vault: "scch", query: "" }, after.ctx);
		expect(after.prompts).toHaveLength(1);
		expect(existsSync(filesDir)).toBe(false);
		expect(first.bw.calls.some(entry => entry.args[0] === "lock")).toBe(true);
	});
});

describe("delivery", () => {
	async function unlocked(options: BwOptions = {}) {
		const harness = setup(options);
		await harness.call(
			{ action: "search", vault: "scch", query: "" },
			scriptedContext(["me@scch.at", MASTER]).ctx,
		);
		return harness;
	}

	test("search lists names, ids, usernames, URIs and fields but no secrets", async () => {
		const { call } = await unlocked();
		const result = await call(
			{ action: "search", vault: "scch", query: "anita" },
			scriptedContext([]).ctx,
		);
		expect(result).toContain(ITEMS[0]?.id ?? "missing id");
		expect(result).toContain("username anita-service, uri https://vllm.example.org");
		expect(result).toContain("username, password, totp, notes, Api Token");
		for (const secret of [PASSWORD, "tok_canary_9f8e7d", "multi", "secret=ABC"])
			expect(result).not.toContain(secret);
	});

	test("a delivered username stays readable", async () => {
		const { call, hook } = await unlocked();
		await call({ ...deliver, field: "username" }, scriptedContext(["Allow once"]).ctx);
		expect(
			hook("tool_result")({ content: [{ type: "text", text: "anita-service" }], details: {} }),
		).toBeUndefined();
	});

	test("writes each format exactly and returns only the path and label", async () => {
		const { call } = await unlocked();
		const cases: Array<[Record<string, unknown>, string]> = [
			[{ field: "password" }, PASSWORD],
			[{ field: "password", format: "dotenv", name: "VLLM_API_KEY" }, `VLLM_API_KEY='${PASSWORD}'\n`],
			[
				{ field: "Api Token", format: "header", name: "Authorization" },
				"Authorization: tok_canary_9f8e7d\n",
			],
			[
				{ field: "notes", format: "dotenv", name: "NOTE" },
				'NOTE="multi\\nline note \\"quoted\\" $HOME"\n',
			],
		];
		for (const [index, [params, expected]] of cases.entries()) {
			const answers = index === 0 ? ["Allow always"] : [];
			const result = await call({ ...deliver, ...params }, scriptedContext(answers).ctx);
			const path = result.match(/is in (.+)\n/u)?.[1] ?? "";
			expect(readFileSync(path, "utf8")).toBe(expected);
			expect(result).toContain("[vault:scch/ANITA vLLM external/");
			for (const secret of [PASSWORD, "tok_canary_9f8e7d", "multi\nline"])
				expect(result).not.toContain(secret);
			expect(result).toContain("If the path is missing or expired, call file again");
			expect(result).toContain(
				"The file and its index are private same-user files, not keystore entries",
			);
			expect(result).toContain("The unlock expires at local midnight");
			expect(result).toContain(
				"Expired files are removed on a later session start or vault access, or immediately with lock",
			);
			if (process.platform !== "win32") expect(statSync(path).mode & 0o777).toBe(0o600);
		}
	});

	test("a header value with a line break is refused", () => {
		expect(() => formatValue("a\nb", "header", "X-Token")).toThrow(/line break/);
		expect(() => formatValue("a", "dotenv", "BAD NAME")).toThrow(/variable name/);
	});

	test("an unlocked headless session receives its own path only with a saved approval", async () => {
		const { call, bw, deps } = await unlocked();
		const main = await call({ ...deliver, field: "password" }, scriptedContext(["Allow once"]).ctx);
		const child = load(deps);
		const headless = scriptedContext([], false);
		const before = bw.calls.length;
		await expect(child.call({ ...deliver, field: "password" }, headless.ctx)).rejects.toThrow(
			/needs an interactive OMP session.*main session only the vault, item, field and purpose/,
		);
		expect(bw.calls.slice(before).some(entry => entry.args[0] === "get")).toBe(false);
		const approved = await call(
			{ ...deliver, field: "password" },
			scriptedContext(["Allow always"]).ctx,
		);
		const result = await child.call({ ...deliver, field: "password" }, headless.ctx);
		const path = result.match(/is in (.+)\n/u)?.[1] ?? "";
		expect(readFileSync(path, "utf8")).toBe(PASSWORD);
		expect(result).not.toContain(PASSWORD);
		expect(path).not.toBe(main.match(/is in (.+)\n/u)?.[1]);
		expect(path).not.toBe(approved.match(/is in (.+)\n/u)?.[1]);
		expect(headless.prompts).toEqual([]);
	});

	test("the registered description explains headless handoff and redaction and cleanup limits", () => {
		const { description } = setup();
		expect(description).toContain("Headless subagents can deliver entries marked 'Allow always'");
		expect(description).toContain(
			"If unlock or approval needs a dialog, send the main session only the vault, item, field and purpose",
		);
		expect(description).toContain(
			"The main session runs vault itself and returns only the usable path or operation result, never the secret",
		);
		expect(description).toContain("Dialogs are not forwarded. Do not bypass denials.");
		expect(description).toContain("registered literal values of at least six characters");
		expect(description).toContain("tool results, model context and provider payload fields");
		expect(description).toContain("block tool calls containing those values");
		expect(description).toContain(
			"do not cover usernames, shorter values, encoded forms, images or output outside the hooks",
		);
		expect(description).toContain(
			"Unlock keys expire at local midnight and are cached in the OS keystore where supported",
		);
		expect(description).toContain(
			"Delivery files and their index are private same-user files, not keystore entries",
		);
		expect(description).toContain(
			"Expired files are removed at a later session start or vault access, not by a timer",
		);
	});

	test("the registered description directs Bitwarden edits to the web vault", () => {
		const { description } = setup();
		expect(description).toContain(
			"in a JavaScript eval cell. `vault` only reads from Bitwarden: to save or change an entry, open vault.bitwarden.com in a Tern browser tab and ask the person to sign in there",
		);
		expect(description).toContain("the Bitwarden extension in their Chrome blocks the connection");
		expect(description).toContain("find it with the page's own search and edit it there");
		expect(description).toContain(
			"filling secret fields from files so values never enter the conversation",
		);
		expect(description).toContain(
			"Do not reload or navigate that tab because reloading locks the web vault.",
		);
	});

	test("remembered deny refuses without fetching the entry, allow once asks again", async () => {
		const { bw, call, deps } = await unlocked();
		await call({ ...deliver, field: "username" }, scriptedContext(["Allow once"]).ctx);
		const again = scriptedContext(["Deny"]);
		await expect(call({ ...deliver, field: "username" }, again.ctx)).rejects.toThrow(
			/denied and that decision is saved.*Do not retry or edit approvals/,
		);
		expect(again.prompts).toHaveLength(1);

		const fetches = bw.calls.filter(entry => entry.args[1] === "item").length;
		const third = scriptedContext([], false);
		await expect(load(deps).call({ ...deliver, field: "username" }, third.ctx)).rejects.toThrow(
			/denied for agents/,
		);
		expect(third.prompts).toHaveLength(0);
		expect(bw.calls.filter(entry => entry.args[1] === "item")).toHaveLength(fetches);
	});

	test("a dismissed approval is not a saved denial and can be requested again", async () => {
		const { call } = await unlocked();
		await expect(
			call({ ...deliver, field: "password" }, scriptedContext([undefined]).ctx),
		).rejects.toThrow(/dialog was closed.*dismissed accidentally, retry this vault call/);
		const retry = scriptedContext(["Allow once"]);
		await call({ ...deliver, field: "password" }, retry.ctx);
		expect(retry.prompts).toHaveLength(1);
	});
});

describe("redaction", () => {
	async function delivered() {
		const harness = setup();
		await harness.call(
			{ action: "search", vault: "scch", query: "" },
			scriptedContext(["me@scch.at", MASTER]).ctx,
		);
		await harness.call({ ...deliver, field: "password" }, scriptedContext(["Allow always"]).ctx);
		return harness;
	}
	const label = "[vault:scch/ANITA vLLM external/password]";

	test("tool results, context and provider payloads carry the label instead of the value", async () => {
		const { hook } = await delivered();
		const result = hook("tool_result")({
			content: [{ type: "text", text: `echo: ${PASSWORD}` }],
			details: { nested: [`x${PASSWORD}y`] },
		}) as { content: Array<{ text: string }>; details: { nested: string[] } };
		expect(result.content[0]?.text).toBe(`echo: ${label}`);
		expect(result.details.nested[0]).toBe(`x${label}y`);

		const context = hook("context")({
			messages: [{ role: "toolResult", content: [{ type: "text", text: PASSWORD }] }],
		}) as {
			messages: unknown[];
		};
		expect(JSON.stringify(context.messages)).not.toContain(PASSWORD);

		const payload = hook("before_provider_request")({
			payload: { input: [{ content: `a ${PASSWORD} b` }] },
		});
		expect(JSON.stringify(payload)).toBe(JSON.stringify({ input: [{ content: `a ${label} b` }] }));
	});

	test("hooks leave clean content untouched and short values alone", async () => {
		const { hook, call } = await delivered();
		expect(
			hook("tool_result")({ content: [{ type: "text", text: "nothing here" }], details: {} }),
		).toBeUndefined();
		expect(hook("before_provider_request")({ payload: { text: "clean" } })).toBeUndefined();
		await call(
			{ ...deliver, id: ITEMS[1]?.id, field: "password" },
			scriptedContext(["Allow once"]).ctx,
		);
		expect(
			hook("tool_result")({ content: [{ type: "text", text: "short" }], details: {} }),
		).toBeUndefined();
	});

	test("a tool call that contains a delivered value is blocked", async () => {
		const { hook } = await delivered();
		expect(
			hook("tool_call")({ toolName: "bash", input: { command: `curl -u x:${PASSWORD}` } }),
		).toMatchObject({ block: true });
		expect(hook("tool_call")({ toolName: "bash", input: { command: "ls" } })).toBeUndefined();
	});

	test("a new process redacts today's delivered values without unlocking", async () => {
		const first = await delivered();
		clearRegistry();
		const second = load({ ...first.deps, keystore: memoryKeystore() });
		await second.hook("session_start")({});
		const result = second.hook("tool_result")({
			content: [{ type: "text", text: PASSWORD }],
			details: undefined,
		}) as {
			content: Array<{ text: string }>;
		};
		expect(result.content[0]?.text).toBe(label);
	});
});

describe("errors and lifecycle", () => {
	async function unlocked(options: BwOptions = {}) {
		const harness = setup(options);
		await harness.call(
			{ action: "search", vault: "scch", query: "" },
			scriptedContext(["me@scch.at", MASTER]).ctx,
		);
		return harness;
	}

	test("expired delivery files stay idle until session startup removes them without calling bw", async () => {
		const { call, deps, bw } = await unlocked();
		const result = await call(
			{ ...deliver, field: "password" },
			scriptedContext(["Allow always"]).ctx,
		);
		const path = result.match(/is in (.+)\n/u)?.[1] ?? "";
		const index = join(home, ".omp", "vault", "files", "scch", "index.json");
		clock = new Date(nextMidnight(clock) + 1);
		expect(existsSync(path)).toBe(true);
		expect(existsSync(index)).toBe(true);
		const before = bw.calls.length;
		clearRegistry();
		const later = load(deps);
		await later.hook("session_start")({});
		expect(existsSync(path)).toBe(false);
		expect(existsSync(index)).toBe(false);
		expect(bw.calls).toHaveLength(before);
		expect(
			later.hook("tool_result")({ content: [{ type: "text", text: PASSWORD }] }),
		).toBeUndefined();
	});

	test("lock deletes the delivery files and forgets the unlock", async () => {
		const { call, keystore } = await unlocked();
		await call({ ...deliver, field: "password" }, scriptedContext(["Allow always"]).ctx);
		expect(await call({ action: "lock", vault: "scch" }, scriptedContext([]).ctx)).toContain(
			"Locked",
		);
		expect(existsSync(join(home, ".omp", "vault", "files", "scch"))).toBe(false);
		expect(keystore.data.has("scch")).toBe(false);
		const again = scriptedContext([MASTER]);
		await call({ action: "search", vault: "scch", query: "" }, again.ctx);
		expect(again.prompts).toHaveLength(1);
	});

	test("a wrong master password is asked again", async () => {
		const { call } = await unlocked();
		await call({ action: "lock", vault: "scch" }, scriptedContext([]).ctx);
		const retry = scriptedContext(["wrong", MASTER]);
		await call({ action: "search", vault: "scch", query: "" }, retry.ctx);
		expect(retry.prompts.every(prompt => prompt.secret)).toBe(true);
		expect(retry.prompts).toHaveLength(2);
	});

	test("master-key decryption failures reuse bounded retries and a later call prompts again", async () => {
		for (const unlockError of [
			"Invalid master password.",
			"ERROR bitwarden_crypto::keys::master_key: error=The decryption operation failed",
		]) {
			const { call } = await unlocked({ unlockError });
			await call({ action: "lock", vault: "scch" }, scriptedContext([]).ctx);
			const retry = scriptedContext(["typo", MASTER]);
			await call({ action: "search", vault: "scch" }, retry.ctx);
			expect(retry.prompts).toHaveLength(2);
			await call({ action: "lock", vault: "scch" }, scriptedContext([]).ctx);
			const exhausted = scriptedContext(["wrong", "wrong", "wrong"]);
			await expect(call({ action: "search", vault: "scch" }, exhausted.ctx)).rejects.toThrow(
				/three master-password attempts.*Retry this vault call.*fresh private prompts/,
			);
			expect(exhausted.prompts).toHaveLength(3);
			const later = scriptedContext([MASTER]);
			await call({ action: "search", vault: "scch" }, later.ctx);
			expect(later.prompts).toHaveLength(1);
		}
	});

	test("network errors name the SCCH VPN or the private server's network", async () => {
		for (const vault of ["scch", "private"]) {
			const bw = fakeBw();
			const run: ProcessRunner = (command, options) =>
				command[1] === "login"
					? Promise.resolve({
							exitCode: 1,
							stdout: "",
							stderr: `Unable to fetch ServerConfig: getaddrinfo ENOTFOUND ${vault === "scch" ? "password.scch.at" : "vault.bitwarden.eu"}`,
						})
					: bw.run(command, options);
			const { call } = load({ home, run, keystore: memoryKeystore(), now: () => clock });
			const answers =
				vault === "scch"
					? ["me@scch.at", MASTER]
					: ["Bitwarden EU (vault.bitwarden.eu)", "me@example.org", MASTER];
			await expect(call({ action: "search", vault }, scriptedContext(answers).ctx)).rejects.toThrow(
				vault === "scch"
					? /SCCH network or FortiClient VPN.*retry this vault call.*private vault for personal and university/
					: /server could not be reached.*network connection.*retry this vault call/,
			);
		}
	});

	test("Bitwarden operation failures retain their diagnostic and give the matching next step", async () => {
		const { deps, call } = await unlocked();
		const original = deps.run;
		const cases: Array<[string[], Record<string, unknown>, RegExp]> = [
			[
				["status"],
				{ action: "search", vault: "scch" },
				/bw status failed: test failure\nCheck that bw works/,
			],
			[
				["list", "items"],
				{ action: "search", vault: "scch" },
				/bw list failed: test failure\nRetry the search/,
			],
			[
				["get", "item"],
				{ ...deliver, field: "password" },
				/bw get failed: test failure\nRun vault action search/,
			],
			[
				["get", "totp"],
				{ ...deliver, field: "totp" },
				/bw get totp failed: test failure\nCheck that this entry has a valid TOTP setup/,
			],
		];
		for (const [args, params, expected] of cases) {
			deps.run = (command, options) =>
				args.every((arg, i) => command[i + 1] === arg)
					? Promise.resolve({ exitCode: 1, stdout: "", stderr: "test failure" })
					: original(command, options);
			await expect(call(params, scriptedContext(["Allow always"]).ctx)).rejects.toThrow(expected);
		}
	});

	test("setup failures name the host or private-input recovery", async () => {
		for (const [operation, answers, expected] of [
			["config", [], /server URL.*retry this vault call/],
			["sync", ["me@scch.at", MASTER], /Retry this vault call to sync again/],
		] as const) {
			const bw = fakeBw();
			const run: ProcessRunner = (command, options) =>
				command[1] === operation
					? Promise.resolve({ exitCode: 1, stdout: "", stderr: "test failure" })
					: bw.run(command, options);
			const { call } = load({ home, run, keystore: memoryKeystore(), now: () => clock });
			await expect(
				call({ action: "search", vault: "scch" }, scriptedContext([...answers]).ctx),
			).rejects.toThrow(expected);
		}
	});

	test("unknown statuses and missing session keys ask for host repair or private re-entry", async () => {
		for (const [operation, stdout, answers, expected] of [
			["status", '{"status":"unknown"}', [], /unknown status.*Check or update.*retry this vault call/],
			[
				"login",
				"no key",
				["me@scch.at", MASTER],
				/no session key.*Retry this vault call.*private login/,
			],
		] as const) {
			const bw = fakeBw();
			const run: ProcessRunner = (command, options) =>
				command[1] === operation
					? Promise.resolve({ exitCode: 0, stdout, stderr: "" })
					: bw.run(command, options);
			const { call } = load({ home, run, keystore: memoryKeystore(), now: () => clock });
			await expect(
				call({ action: "search", vault: "scch" }, scriptedContext([...answers]).ctx),
			).rejects.toThrow(expected);
		}
	});

	test("an invalid cached session explains how to clear it before retrying", async () => {
		const { deps, call } = await unlocked();
		const original = deps.run;
		deps.run = (command, options) =>
			command[1] === "status"
				? Promise.resolve({ exitCode: 1, stdout: "", stderr: "Invalid session." })
				: original(command, options);
		await expect(call({ action: "search", vault: "scch" }, scriptedContext([]).ctx)).rejects.toThrow(
			/Call vault action lock with vault scch, then retry the original vault call/,
		);
	});

	test("missing fields, unknown entries and bad vault names fail with a usable message", async () => {
		const { call } = await unlocked();
		await expect(
			call({ ...deliver, field: "pin" }, scriptedContext(["Allow always"]).ctx),
		).rejects.toThrow(/no field "pin".*username, password.*Retry file with an available field/);
		await expect(call({ ...deliver }, scriptedContext([]).ctx)).rejects.toThrow(/needs id and field/);
		await expect(
			call({ ...deliver, id: "missing", field: "password" }, scriptedContext([]).ctx),
		).rejects.toThrow(/bw get failed: Not found.*\nRun vault action search in scch/);
		await expect(
			call({ action: "search", vault: "Bad Name", query: "" }, scriptedContext([]).ctx),
		).rejects.toThrow(/vault names/);
	});

	test("totp and custom fields resolve by name, custom fields case-insensitively", async () => {
		const { call } = await unlocked();
		const totp = await call({ ...deliver, field: "totp" }, scriptedContext(["Allow always"]).ctx);
		expect(readFileSync(totp.match(/is in (.+)\n/u)?.[1] ?? "", "utf8")).toBe("123456");
		expect(totp).toContain("Request a fresh totp file immediately before use");
		const token = await call({ ...deliver, field: "api token" }, scriptedContext([]).ctx);
		expect(readFileSync(token.match(/is in (.+)\n/u)?.[1] ?? "", "utf8")).toBe("tok_canary_9f8e7d");
	});

	test("a missing bw executable is reported as a host prerequisite", async () => {
		const missing: ProcessRunner = async () => {
			throw Object.assign(new Error("spawn bw ENOENT"), { code: "ENOENT" });
		};
		const { call } = load({ home, run: missing, keystore: memoryKeystore(), now: () => clock });
		await expect(
			call({ action: "search", vault: "scch", query: "" }, scriptedContext([]).ctx),
		).rejects.toThrow(/Bitwarden CLI \(bw\) is not on PATH/);
	});
});

describe("host boundaries", () => {
	test("the process runner passes stdin and returns output and exit code", async () => {
		const result = await runProcess(
			[process.execPath, "-e", "process.stdout.write(await Bun.stdin.text()); process.exit(3)"],
			{ env: { ...process.env }, stdin: "piped" },
		);
		expect(result).toEqual({ exitCode: 3, stdout: "piped", stderr: "" });
	});

	test("a child receives the code only after stderr prompts and echoed input stays out of diagnostics", async () => {
		const code = "482719";
		const bw = fakeBw({ twoFactor: { "0": code } });
		const run: ProcessRunner = async (command, options) => {
			if (!options.twoStep) return bw.run(command, options);
			expect(command).not.toContain(code);
			expect(command).not.toContain("--code");
			const result = await runProcess(
				[
					process.execPath,
					"-e",
					`
						let ready = false;
						process.stdin.once("data", data => {
							if (!ready) process.exit(9);
							const answer = data.toString().trim();
							process.stdout.write("stdout echo: " + answer + "\\n");
							const decorated = answer.slice(0, 2) + "\\x1b[0m" + answer.slice(2);
							process.stderr.write(answer + "\\nTwo-step token is invalid: " + decorated, () => process.exit(1));
						});
						process.stdout.write("Two-step login code: stdout is not a prompt\\n");
						process.stderr.write("\\x1b[?25l? Two-step login ");
						// Give the actual pipes a turn before emitting the rest of the prompt.
						setTimeout(() => {
							ready = true;
							process.stderr.write("code: ");
						}, 30);
					`,
				],
				options,
			);
			expect(result.exitCode).toBe(1);
			expect(result.stdout).toContain("stdout echo: [redacted]");
			expect(result.stderr).toContain("Two-step token is invalid: [redacted]");
			expect(JSON.stringify(result)).not.toContain(code);
			return result;
		};
		const { call } = load({ home, run, keystore: memoryKeystore(), now: () => clock });
		const error = await call(
			{ action: "search", vault: "scch" },
			scriptedContext(["me@scch.at", MASTER, code]).ctx,
		).catch((error: Error) => error.message);
		expect(error).toContain("The two-step code was rejected or expired");
		expect(error).not.toContain(code);
	});

	test("the new-device prompt is reported to the caller without sending an answer to it", async () => {
		const devicePrompt =
			'console.error("? New device verification required. Enter OTP sent to login email:");';
		for (const firstRequiresCode of [false, true]) {
			let answers = 0;
			const script = firstRequiresCode
				? `process.stdin.once("data", () => { ${devicePrompt} }); console.error("? Two-step login code:");`
				: devicePrompt;
			const result = await runProcess([process.execPath, "-e", `process.stdin.resume(); ${script}`], {
				env: { ...process.env },
				twoStep: {
					code: async () => {
						answers++;
						return "482719";
					},
				},
			});
			expect(result).toEqual({ exitCode: 1, stdout: "", stderr: "", deviceVerification: true });
			expect(answers).toBe(firstRequiresCode ? 1 : 0);
		}
	});

	test("an unexpected stdin prompt is rejected without requesting or sending a code", async () => {
		let asked = false;
		const result = runProcess(
			[process.execPath, "-e", 'process.stderr.write("? Master password: "); process.stdin.resume()'],
			{
				env: { ...process.env },
				twoStep: {
					code: async () => {
						asked = true;
						return "482719";
					},
				},
			},
		);
		await expect(result).rejects.toThrow(/did not accept the expected two-step prompt transport/);
		expect(asked).toBe(false);
	});

	test("cancelling the email dialog stops the waiting child without another login", async () => {
		const bw = fakeBw({ twoFactor: { "1": "135791" } });
		let attempts = 0;
		const run: ProcessRunner = (command, options) => {
			if (command[1] === "login") attempts++;
			return options.twoStep
				? runProcess(
						[
							process.execPath,
							"-e",
							'process.stderr.write("? Two-step login code: "); process.stdin.resume()',
						],
						options,
					)
				: bw.run(command, options);
		};
		const { call } = load({ home, run, keystore: memoryKeystore(), now: () => clock });
		const { ctx, prompts } = scriptedContext(["me@scch.at", MASTER, "", undefined]);
		await expect(call({ action: "search", vault: "scch" }, ctx)).rejects.toThrow(
			/private prompt was cancelled/,
		);
		expect(attempts).toBe(2);
		expect(prompts.map(prompt => prompt.secret)).toEqual([false, true, true, true]);
	});

	test("the tool abort signal stops the child while it is waiting on the private email dialog", async () => {
		const bw = fakeBw({ twoFactor: { "1": "135791" } });
		const controller = new AbortController();
		const run: ProcessRunner = (command, options) =>
			options.twoStep
				? runProcess(
						[
							process.execPath,
							"-e",
							'process.stderr.write("? Two-step login code: "); process.stdin.resume()',
						],
						options,
					)
				: bw.run(command, options);
		const { call } = load({ home, run, keystore: memoryKeystore(), now: () => clock });
		const { ctx } = scriptedContext(["me@scch.at", MASTER, ""]);
		const input = ctx.ui.input;
		const dialog = Promise.withResolvers<string | undefined>();
		ctx.ui.input = async (title, placeholder, options) => {
			if (!title.startsWith("Code from the email")) return input?.(title, placeholder, options);
			controller.abort();
			return dialog.promise;
		};
		try {
			await expect(call({ action: "search", vault: "scch" }, ctx, controller.signal)).rejects.toThrow(
				/Two-step login was cancelled/,
			);
		} finally {
			dialog.resolve("135791");
		}
	});

	test("the Windows and macOS keystores never put the stored data in process arguments", async () => {
		const data = JSON.stringify({ key: "unlock-key-canary", issued: 1, expires: 2 });
		const seen: string[][] = [];
		const store = new Map<string, string>();
		const fake: ProcessRunner = async (command, { stdin }) => {
			seen.push(command);
			const done = (stdout = "", exitCode = 0) => ({ exitCode, stdout, stderr: "" });
			if (command[0] === "powershell.exe") {
				if ((command.at(-1) ?? "").includes("Unprotect")) return done(store.get(stdin?.trim() ?? ""));
				store.set("CIPHER", stdin ?? "");
				return done("CIPHER\r\n");
			}
			if (command[1] === "-i") {
				const hex = stdin?.match(/-X ([0-9a-f]+)/u)?.[1] ?? "";
				store.set("keychain", Buffer.from(hex, "hex").toString("utf8"));
				return done();
			}
			if (command[1] === "find-generic-password") {
				const value = store.get("keychain");
				return value ? done(`${value}\n`) : done("", 44);
			}
			store.delete("keychain");
			return done();
		};
		for (const platform of ["win32", "darwin", "linux"] as const) {
			const keystore = createKeystore(platform, home, fake);
			await keystore.write("scch", data);
			expect(await keystore.read("scch")).toBe(data);
			await keystore.remove("scch");
			expect(await keystore.read("scch")).toBeUndefined();
		}
		for (const command of seen) expect(command.join(" ")).not.toContain("unlock-key-canary");
	});
});
