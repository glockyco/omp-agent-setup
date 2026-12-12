/**
 * Local minimal type stubs for the OMP extension API surface this repository
 * actually uses. We do not depend on `@oh-my-pi/pi-coding-agent` at build time
 * because that package ships its TypeScript source as its declared types,
 * which forces `tsc` to traverse OMP-internal source files that are written
 * against a different strictness profile.
 *
 * Keep this file narrow: add only the API surface we touch, and update the
 * shape when our extensions reach for new fields.
 */
declare module "@oh-my-pi/pi-coding-agent" {
	export interface Logger {
		error(message: string): void;
		warn(message: string): void;
		info(message: string): void;
		debug(message: string): void;
	}

	export interface CustomMessageInput {
		customType: string;
		content: string;
		display: boolean;
		details?: unknown;
		attribution?: string;
	}

	export interface BeforeAgentStartEvent {
		type: "before_agent_start";
		prompt: string;
		images?: unknown;
		systemPrompt: readonly string[];
	}

	export interface BeforeAgentStartEventResult {
		message?: CustomMessageInput;
		systemPrompt?: string[];
	}

	export interface SessionStartEvent {
		type: "session_start";
	}

	export interface ToolResultEvent {
		type: "tool_result";
		toolName: string;
		toolCallId: string;
		input: Record<string, unknown>;
		content: Array<
			{ type: "text"; text: string } | { type: "image"; data: string; mimeType: string }
		>;
		isError: boolean;
		details: unknown;
	}

	export interface ToolResultEventResult {
		content?: ToolResultEvent["content"];
		details?: unknown;
		isError?: boolean;
	}

	/** A message in the session context, with the fields the extensions read. */
	export interface SessionMessage {
		role: string;
		customType?: string;
		content?:
			| string
			| Array<{ type: string; text?: string; name?: string; arguments?: Record<string, unknown> }>;
	}

	export interface AgentEndEvent {
		type: "agent_end";
		messages: unknown[];
		willContinue?: boolean;
	}

	/** Fired when a main-session run is about to settle after a reply without tool calls. */
	export interface SessionStopEvent {
		type: "session_stop";
		messages: SessionMessage[];
		last_assistant_message?: SessionMessage;
		/** True when this stop follows a continuation that a stop hook requested. */
		stop_hook_active: boolean;
	}

	export interface SessionStopEventResult {
		continue?: boolean;
		/** Model-visible context for the continuation turn, which the person does not see. */
		additionalContext?: string;
	}

	export interface ExtensionUIDialogOptions {
		secret?: boolean;
	}

	export interface ExtensionUIContext {
		notify(message: string, type?: "info" | "warning" | "error"): void;
		setStatus(key: string, text: string | undefined): void;
		// OMP always provides the dialogs; they are optional here so test doubles that never ask need no stubs.
		select?(
			title: string,
			options: string[],
			dialogOptions?: ExtensionUIDialogOptions,
		): Promise<string | undefined>;
		input?(
			title: string,
			placeholder?: string,
			dialogOptions?: ExtensionUIDialogOptions,
		): Promise<string | undefined>;
	}

	export interface ToolCallEvent {
		type: "tool_call";
		toolName: string;
		toolCallId: string;
		input: Record<string, unknown>;
	}

	export interface ToolCallEventResult {
		block?: boolean;
		reason?: string;
	}

	export interface ContextEvent {
		type: "context";
		messages: unknown[];
	}

	export interface ContextEventResult {
		messages?: unknown[];
	}

	export interface BeforeProviderRequestEvent {
		type: "before_provider_request";
		payload: unknown;
	}

	export interface CustomMessagePayload<T = unknown> {
		customType: string;
		content: string;
		display: boolean;
		details?: T;
		attribution?: string;
	}

	/**
	 * Read-only slice of OMP's session manager surfaced to extensions via
	 * {@link ExtensionContext}. Only the methods our extensions actually use
	 * are declared; expand when new fields are needed.
	 *
	 * `getArtifactsDir` is OMP-specific (not in upstream Pi's
	 * ReadonlySessionManager) and returns `null` for non-persistent sessions.
	 */
	export interface ReadonlySessionManager {
		getCwd(): string;
		getSessionDir(): string;
		getSessionId(): string;
		getArtifactsDir(): string | null;
		getLeafId(): string | null;
		getBranch(): SessionEntry[];
	}

	export interface SessionEntry {
		type: string;
		id: string;
		message?: {
			role: string;
			stopReason?: "stop" | "length" | "toolUse" | "error" | "aborted";
			content: Array<{ type: string; text?: string }>;
		};
	}

	export interface LocalProtocolOptions {
		getArtifactsDir?: () => string | null;
		getSessionId?: () => string | null;
	}

	export interface ExtensionContext {
		mode: "tui" | "rpc" | "json" | "print";
		localProtocolOptions?: LocalProtocolOptions;
		cwd: string;
		hasUI: boolean;
		ui: ExtensionUIContext;
		sessionManager: ReadonlySessionManager;
		agent?: { id: string; kind?: "main" | "sub" };
	}

	// `void` is intentional here: it expresses "caller ignores the return value"
	// rather than the value `undefined`. Using `undefined` would forbid a
	// handler from returning a meaningful R, even when R is bound to a concrete
	// type. This mirrors OMP's upstream `ExtensionHandler` contract.
	export type ExtensionHandler<E, R = void> = (
		event: E,
		ctx: ExtensionContext,
		// biome-ignore lint/suspicious/noConfusingVoidType: see comment above
	) => Promise<R | void> | R | void;

	export interface ExtensionToolResult {
		content: Array<{ type: "text"; text: string }>;
		details?: unknown;
	}

	export interface ExtensionToolDefinition {
		name: string;
		label: string;
		description: string;
		parameters: unknown;
		execute(
			toolCallId: string,
			params: Record<string, unknown>,
			signal: AbortSignal | undefined,
			onUpdate: unknown,
			ctx: ExtensionContext,
		): Promise<ExtensionToolResult>;
	}

	/** The chainable subset of the runtime schema surface this plugin uses. */
	export interface OmpSchema {
		optional(): OmpSchema;
		describe(description: string): OmpSchema;
	}

	export interface OmpSchemaBuilder {
		string(): OmpSchema;
		enum<T extends readonly string[]>(values: T): OmpSchema;
		object(shape: Record<string, unknown>): unknown;
	}

	export interface ExtensionAPI {
		logger: Logger;
		zod: OmpSchemaBuilder;
		registerTool(definition: ExtensionToolDefinition): void;
		registerCommand(
			name: string,
			options: {
				description?: string;
				handler: (args: string, ctx: ExtensionContext) => Promise<void>;
			},
		): void;
		on(
			event:
				| "session_before_switch"
				| "session_before_branch"
				| "session_before_tree"
				| "session_shutdown",
			handler: ExtensionHandler<{ type: string }>,
		): void;
		on(
			event: "before_agent_start",
			handler: ExtensionHandler<BeforeAgentStartEvent, BeforeAgentStartEventResult>,
		): void;
		on(event: "session_start", handler: ExtensionHandler<SessionStartEvent>): void;
		on(
			event: "session_switch" | "session_branch" | "session_clear" | "session_compact",
			handler: ExtensionHandler<{ type: string }>,
		): void;
		on(event: "tool_result", handler: ExtensionHandler<ToolResultEvent, ToolResultEventResult>): void;
		on(event: "tool_call", handler: ExtensionHandler<ToolCallEvent, ToolCallEventResult>): void;
		on(event: "context", handler: ExtensionHandler<ContextEvent, ContextEventResult>): void;
		on(
			event: "before_provider_request",
			handler: ExtensionHandler<BeforeProviderRequestEvent, unknown>,
		): void;
		on(event: "agent_end", handler: ExtensionHandler<AgentEndEvent>): void;
		on(
			event: "session_stop",
			handler: ExtensionHandler<SessionStopEvent, SessionStopEventResult>,
		): void;
		sendMessage<T = unknown>(
			message: CustomMessagePayload<T>,
			options?: { triggerTurn?: boolean; deliverAs?: "steer" | "followUp" | "nextTurn" },
		): void;
	}
}

declare module "@oh-my-pi/pi-coding-agent/internal-urls/local-protocol" {
	import type { LocalProtocolOptions } from "@oh-my-pi/pi-coding-agent";

	export function resolveLocalUrlToFile(
		input: string,
		context?: { cwd?: string; localProtocolOptions?: LocalProtocolOptions },
	): Promise<{ path: string; size: number } | null>;
}
