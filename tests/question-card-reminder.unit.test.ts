import { describe, expect, test } from "bun:test";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import type { ExtensionAPI, ExtensionContext, SessionMessage } from "@oh-my-pi/pi-coding-agent";
import type * as ReminderModule from "../plugin/extensions/question-card-reminder";

// PERSONAL_PLUGIN_DIR selects an installed payload at run time, as the other extension tests do.
const pluginRoot = process.env.PERSONAL_PLUGIN_DIR ?? join(import.meta.dir, "..", "plugin");
const {
	default: questionCardReminder,
	REMINDER,
	ASK_REFUSAL,
} = (await import(
	pathToFileURL(join(pluginRoot, "extensions", "question-card-reminder.ts")).href
)) as typeof ReminderModule;

function bind() {
	const handlers = new Map<string, (event: never, ctx: ExtensionContext) => unknown>();
	const api = {
		on: ((event: string, handler: (event: never, ctx: ExtensionContext) => unknown) =>
			handlers.set(event, handler)) as ExtensionAPI["on"],
	} as ExtensionAPI;
	questionCardReminder(api);
	return {
		toolCall(toolName: string, kind: "main" | "sub" = "main") {
			const event = { type: "tool_call", toolName, input: {}, toolCallId: "call" };
			const context = { cwd: "/tmp", agent: { id: kind === "main" ? "" : "Sub", kind } };
			return handlers.get("tool_call")?.(event as never, context as ExtensionContext);
		},
		stop(messages: SessionMessage[], afterContinuation = false) {
			const event = {
				type: "session_stop",
				messages,
				last_assistant_message: messages.findLast(message => message.role === "assistant"),
				stop_hook_active: afterContinuation,
			};
			return handlers.get("session_stop")?.(event as never, { cwd: "/tmp" } as ExtensionContext);
		},
	};
}

const user = (text: string): SessionMessage => ({
	role: "user",
	content: [{ type: "text", text }],
});
const reply = (
	text: string,
	...calls: Array<{ name: string; arguments: Record<string, unknown> }>
): SessionMessage => ({
	role: "assistant",
	content: [...calls.map(call => ({ type: "toolCall", ...call })), { type: "text", text }],
});
const reminded = { continue: true, additionalContext: REMINDER };

describe("question card reminder", () => {
	test("a reply that asks the person in chat continues the turn with the reminder", () => {
		const gate = bind();
		const turn = [
			user("Address my feedback and get my approval before you publish."),
			reply("The guide is ready. Should I publish?"),
		];
		expect(gate.stop(turn)).toEqual(reminded);
	});

	test("a request for an answer without a question mark also gets the reminder", () => {
		const gate = bind();
		expect(
			gate.stop([
				user("Why does the import skip rows?"),
				reply("The date parser rejects slashes. Tell me which fix you want and I'll make it."),
			]),
		).toEqual(reminded);
		expect(
			gate.stop([
				user("Finish the change."),
				reply("The change is ready. Please confirm the new name before I merge it."),
			]),
		).toEqual(reminded);
		expect(
			gate.stop([
				user("Audit the plans."),
				reply("Six plans are finished. Say go and I'll archive them."),
			]),
		).toEqual(reminded);
	});

	test("a closing question asks the person even when it names neither side", () => {
		const gate = bind();
		expect(
			gate.stop([
				user("Plan a party planner."),
				reply("I read the save format. What should the first version let a player do?"),
			]),
		).toEqual(reminded);
	});

	test("offers, requests to report back and questions meant for someone else wait for no decision", () => {
		const gate = bind();
		for (const text of [
			"The table is done. If you want, I can also color the links.",
			"The change is committed. Say if you'd rather keep the old name.",
			"Install both apps, then tell me when they are ready and I'll pair them.",
			"That was your Friday. Tell me if you want me to draft a booking.",
			"The garden is ready. When you play, tell me what still feels empty.",
			"The draft asks Mario:\n\n- Which project pays for the trip?\n\nIt is saved in Drafts.",
			"When to reset is your call. The numbers above don't change until then.",
		]) {
			expect(gate.stop([user("Go ahead."), reply(text)])).toBeUndefined();
		}
	});

	test("a turn that opened a Plannotator review is left alone, whether through the tool or a command", () => {
		const gate = bind();
		expect(
			gate.stop([
				user("Publish after my approval."),
				reply("The card is open. Approve it there?", {
					name: "plannotator",
					arguments: { action: "annotate" },
				}),
			]),
		).toBeUndefined();
		expect(
			gate.stop([
				user("Publish after my approval."),
				reply("The review is open.", {
					name: "bash",
					arguments: { command: "plannotator annotate --target '\"review/card.md\"' --gate" },
				}),
				reply("Should I publish once you approve it there?"),
			]),
		).toBeUndefined();
	});

	test("a review opened before the person's last message does not cover a new question", () => {
		const gate = bind();
		expect(
			gate.stop([
				user("Publish after my approval."),
				reply("The card is open.", { name: "plannotator", arguments: { action: "annotate" } }),
				user("Plannotator: approved."),
				reply("Published. Should I also post it to the forum?"),
			]),
		).toEqual(reminded);
	});

	test("listing reviews does not count as asking through one", () => {
		const gate = bind();
		expect(
			gate.stop([
				user("Is my review still open?"),
				reply("No review is open. Should I open a new one?", {
					name: "bash",
					arguments: { command: "plannotator list" },
				}),
			]),
		).toEqual(reminded);
	});

	test("question marks in code, quotations, quoted text and links are not questions to the person", () => {
		const gate = bind();
		expect(
			gate.stop([
				user("Fix the query."),
				reply(
					"I changed `select * from t where id = ?` in the loader.\n\n> Why does it fail?\n\nSee https://example.com/search?q=loader for the docs.\n\n```sql\nselect ?;\n```\n\nThe tests pass.",
				),
			]),
		).toBeUndefined();
		expect(
			gate.stop([
				user("Fix the FAQ entry."),
				reply('The new heading is "How can I tell merchants from quest givers?", and I committed it.'),
			]),
		).toBeUndefined();
	});

	test("telling the person what a source can't say is not a request to say something", () => {
		const gate = bind();
		expect(
			gate.stop([
				user("Check the FAQ claim."),
				reply("The export lists the roles. I can't say whether they match the game."),
			]),
		).toBeUndefined();
	});

	test("the stop after the reminder's continuation ends the turn, so a reply that still cannot use a card is not reminded twice", () => {
		const gate = bind();
		const turn = [
			user("Publish after my approval."),
			reply("Should I publish?"),
			reply("Plannotator cannot open here. The card is in review/card.md. Should I publish?"),
		];
		expect(gate.stop(turn, true)).toBeUndefined();
	});

	test("the main session's ask forms are refused with the route to a card, a subagent's are not", () => {
		const gate = bind();
		expect(gate.toolCall("ask")).toEqual({ block: true, reason: ASK_REFUSAL });
		expect(gate.toolCall("ask", "sub")).toBeUndefined();
		expect(gate.toolCall("read")).toBeUndefined();
	});
});
