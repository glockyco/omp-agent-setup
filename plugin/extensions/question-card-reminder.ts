import type { ExtensionAPI, SessionMessage } from "@oh-my-pi/pi-coding-agent";

const SKILL = "skill://question-cards";
export const REMINDER = `Your last reply seems to ask the person something in chat. Find the case that applies and act on it without explaining this check.
- The reply waits for nothing, such as an optional offer or a request to report back later, or the question already waits in an open card: end the turn.
- You asked whether to do something that needs no approval, such as a lookup, a reversible edit or the next step of their request: do it now.
- The decision, approval or fact is theirs, as for publishing, pushing, deploying, sending or deleting: ask through a Plannotator question card as ${SKILL} describes, then end the turn. If Plannotator cannot open, say so and name the card file.`;
export const ASK_REFUSAL = `Ask the person through a Plannotator question card as ${SKILL} describes, not through the ask tool. If Plannotator cannot open, ask in chat and name the card file.`;

// A question put to the person names them or the agent, such as "Should I publish?" or "Which do you want?".
const ADDRESSED =
	/\b(?:(?:should|shall|may|can|could|do) I|(?:do|would|did|will|can|could|have|are|should) you|you (?:want|prefer|like|need))\b[^.!?\n]*\?/i;
// A decision asked for without a question mark. Offers ("tell me if you want a draft") and requests to
// report back ("tell me what feels off") wait for no decision, so they are left out.
const REQUEST =
	/\b(?:(?:tell me|let me know) (?:which|whether|what (?:you|to)\b)|say go\b|please (?:also )?(?:confirm|decide|choose|pick|approve))\b/i;

/**
 * Whether a reply waits for the person's decision: a question that addresses them, a question the
 * reply ends on, or a request such as "tell me which". Code, quotations, quoted text, headings,
 * table rows and links are left out, because their question marks are not addressed to the person.
 */
export function asksInChat(text: string): boolean {
	const prose = text
		.replace(/```[\s\S]*?```/g, " ")
		.replace(/`[^`\n]*`/g, " ")
		.replace(/^(?:>|#{1,6}\s|\s*\|).*$/gm, " ")
		.replace(/\bhttps?:\/\/\S+/g, " ")
		.replace(/"[^"\n]*"|“[^”\n]*”/g, " ")
		.trim();
	return ADDRESSED.test(prose) || REQUEST.test(prose) || /\?[)*_]*$/.test(prose);
}

/** True when a call in the message opened a Plannotator review, directly or as a command. */
function opensReview(message: SessionMessage): boolean {
	if (!Array.isArray(message.content)) return false;
	return message.content.some(part => {
		if (part.type !== "toolCall") return false;
		if (part.name === "plannotator") return true;
		const command = part.arguments?.command ?? part.arguments?.code;
		return typeof command === "string" && /\bplannotator\b(?!\s+(?:list|close)\b)/.test(command);
	});
}

function textOf(message: SessionMessage | undefined): string {
	if (typeof message?.content === "string") return message.content;
	return (message?.content ?? [])
		.filter(part => part.type === "text")
		.map(part => part.text ?? "")
		.join("\n");
}

export default function questionCardReminder(pi: ExtensionAPI): void {
	// Subagents report to their parent, so only the main session asks the person.
	pi.on("tool_call", (event, ctx) => {
		if (event.toolName === "ask" && (ctx.agent?.kind ?? "main") === "main") {
			return { block: true, reason: ASK_REFUSAL };
		}
	});

	// OMP calls stop hooks for the main session only, once its reply has no tool calls and no
	// background job, subagent or queued message will resume the run.
	pi.on("session_stop", event => {
		// The stop after a hook's continuation ends the turn, so a reply that still cannot use a
		// card is not reminded again.
		if (event.stop_hook_active) return;
		// The turn is everything after the person's last message.
		const lastUser = event.messages.findLastIndex(message => message.role === "user");
		if (event.messages.slice(lastUser + 1).some(opensReview)) return;
		if (!asksInChat(textOf(event.last_assistant_message))) return;
		return { continue: true, additionalContext: REMINDER };
	});
}
