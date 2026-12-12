import type { ExtensionAPI, SessionMessage } from "@oh-my-pi/pi-coding-agent";

const SKILL = "skill://question-cards";
export const REMINDER = `Your last reply may ask the person for something, because it contains wording such as a question mark or "tell me which". If it waits for their answer, decision or approval, ask for that through a Plannotator question card as ${SKILL} describes, then end the turn. If it waits for nothing, or the question already waits in an open card, end the turn. Don't turn a decision you already made into a question. If Plannotator cannot open, say so and name the card file.`;
export const ASK_REFUSAL = `Ask the person through a Plannotator question card as ${SKILL} describes, not through the ask tool. If Plannotator cannot open, ask in chat and name the card file.`;

const QUESTION = /\?(?=\s|$|["')\]*_])/;
// Requests and offers that wait for an answer without a question mark, each seen in real replies.
const REQUEST = new RegExp(
	`\\b(?:${[
		"tell me",
		"let me know",
		"say so",
		"(?:if|unless) you(?:['’]d| would) rather",
		"(?:if|unless) you(?:['’]d)? prefer",
		"unless you (?:want|say)",
		"if (?:that|this) works for you",
		"go-ahead",
		"your call",
		"I need you to",
		"please (?:also )?(?:confirm|decide|choose|pick|approve|answer|tell|let me|check)",
		"(?:whenever|when|once) you(?:['’]re| are) ready",
		"whenever you (?:say|want)",
		"(?:the|one|a|first|only) (?:open )?question (?:is|for you)",
		"decision for you",
		"send (?:them|it) over",
		"ask me to",
		"if you (?:want|like)\\b[^.\\n]{0,100}\\bI(?:['’]ll| can| could| would|['’]d)",
		"I (?:can|could)\\b[^.\\n]{0,120}\\bif you(?:['’]d)? (?:want|like)",
	].join("|")})\\b`,
	"i",
);
// "Say which" asks only as an instruction to the person, not in "I can't say whether".
const SAY =
	/(?:^|[.!?:;,]\s+|[-*]\s+|\b(?:just|please)\s+)say (?:which|whether|if|what|how|when)\b/im;

/**
 * Whether text the person reads asks them something: a question mark that ends a sentence, or a
 * request or offer such as "tell me which" or "if you'd rather". Code, quotations, quoted text,
 * headings, table rows and links are left out, because their question marks are not addressed to
 * the person.
 */
export function asksInChat(text: string): boolean {
	const prose = text
		.replace(/```[\s\S]*?```/g, " ")
		.replace(/`[^`\n]*`/g, " ")
		.replace(/^(?:>|#{1,6}\s|\s*\|).*$/gm, " ")
		.replace(/\bhttps?:\/\/\S+/g, " ")
		.replace(/"[^"\n]*"|“[^”\n]*”/g, " ");
	return QUESTION.test(prose) || REQUEST.test(prose) || SAY.test(prose);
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
