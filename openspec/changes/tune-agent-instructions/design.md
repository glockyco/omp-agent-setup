# Design

## Context

The marketplace installs dependency-free TypeScript extensions through `plugin/package.json`. Its rules are always loaded. `scripts/release.ts`, `tests/plugin-load.unit.test.ts` and `tests/release_gate.py` check the release contents and discovery. The installed-release gate uses the isolated OMP binary selected by `.omp-version`, not the OMP instance Tern runs on a workstation.

`personal_commit` currently formats before inspecting the target. Preview never verifies a work tree. Bitwarden vault delivery is separate from the Obsidian vault. The Bitwarden implementation blocks registered values with synchronous hooks and deletes expired deliveries on later activity, not on a timer.

## Goals / Non-Goals

Keep semantic policy in instructions and move deterministic checks to the structured tools that own the operation. Keep the hot path for unrelated tool calls free of file and process work. Do not extend the notes gate to arbitrary process or filesystem access, or add a Bitwarden approval transport between sessions.

## Decisions

### Keep one home for each procedure

Keep all five rules and their genuinely cross-cutting safeguards. `personal-policy.md` retains the verified checkpoint trigger, ordinary task ownership, push authorization and its named backup exception. It points to commit-policy for transport and message writing and to `tern` for fresh-session mechanics. Keep the durable storage and transferred-task instructions observed by the installed-release test. `compare-options.md` becomes one line. Documentation and plain prose remain rules because their contents do not duplicate a workflow.

The handoff rule keeps the ordering that matters: main session uses an existing unique link or identifies and links the item, reads its handoff before work, and updates the previous item's `Resume here:` before switching or ending. Subagents return a link request. Link to Workbench's tool and README for the interface and to Item notes in `Conventions.md` for item kinds and the placement of facts. Mention events without duplicating the full list of kinds. Keep repository URL matching as a fallback without prescribing a search tool. A failure to reach the vault is not evidence that there is no item.

In notes, keep the requirement to read `Conventions.md` before changing the vault. Use explicit `vault=notes` in Obsidian CLI examples and link to Workbench's [API declaration](https://github.com/glockyco/obsidian-workbench/blob/main/src/main.ts#L205), with one access recipe rather than a method inventory. Weekly review follows the vault checklist and delegates backup to notes. The external booking skill should use the same procedure when updated in its own repository. No booking edit is part of this change.

The notes backup uses its existing secret-scanning hook and ordinary Git. Resolve the actual notes repository and inspect its origin and index. Synchronize with rebase without discarding edits. Use explicit autostash only when the index and tracked changes can safely be stashed and reapplied. Do not stash active or uncertain files, reset shared state or conceal conflicts. If synchronization would risk concurrent edits, report the blockage rather than overwrite them or force a push. Once synchronized, stage eligible paths explicitly, inspect the staged diff, commit through `personal_commit` and push to the private notes origin. Use the 15-minute protection for known concurrent edits, not mtime alone as evidence of authorship. The exception authorizes neither tag pushes nor ordinary publishing. No `bash.patterns` gate is added.

### Resolve and classify the actual commit target

Validate action and structured fields first. Reuse the session cwd when `repo` is omitted. Reject non-absolute explicit mutation paths with native path semantics, including drive-relative Windows paths. Allow a relative preview path to resolve against the session cwd, never an embedded shell's cwd. Resolve the verified root with `git rev-parse --show-toplevel` for every action, then inspect its fetch `origin` using read-only Git queries. Distinguish an absent remote from a failed query and do not guess the owner after a Git failure. Recognize exact `github.com` owner and repository boundaries for HTTPS, SSH URLs and Git's scp-style URLs, with case-insensitive GitHub host and owner comparisons. A look-alike hostname, another owner or an unrelated local origin does not opt into personal syntax. Do not include remote credentials in errors or results.

Keep subject shape and body validation common to every action. Advertise the 72-character limit in the subject schema and generated help and use the same limit for runtime checks. Apply personal subject grammar only after owner classification. Reject the marker between type or scope and colon with a message to explain the break in the body. Retain Git trailer formatting and leave repository commitlint rules alone. Preview exits before creating a message file. Git hooks remain authoritative for every commit and amend. The skill points foreign contributions to their documented conventions and recent messages rather than inferring them from the owner's policy.

### Intercept notes edits without expanding the Bitwarden extension

Register a separate `plugin/extensions/notes-vault-edit-gate.ts` factory in the manifest. Use `pi.on` on the supported extension runner rather than a legacy hooks directory or a reminder rule. Keep the pending read IDs and open flag inside each factory binding, not in module scope or session history. On `tool_call`, record `read` only when its input path is exactly `skill://notes`. On `tool_result`, require the corresponding call ID, the same effective read path and a non-error result carrying the skill content, then open the gate and clear pending reads. Failed, cancelled or unrelated results do not open it. Do not accept a partial read or a different URI. Reset the flag and pending calls on `session_start`, `session_switch`, `session_branch` and `session_clear`. Ignore a result from a previous context and do not restore permission from an old transcript. If advisor callbacks share a runner, do not let their reads authorize the main agent's edits. A session with an unopened gate can still perform other work.

For `write`, inspect the tool's path before execution, including a wrapped hashline path. For `edit`, inspect the normalized `path` and `paths` view and the actual target syntax the host does not expose in those fields, notably move destinations and add or delete headers in patch modes. OMP's normalizer is not a complete mutation inventory. Match only target metadata, not patch body or note content. Block the whole call when one source or destination belongs to notes. Include the current hashline syntax and path-based modes. Use the host's parsed target inventory where exposed rather than duplicating the edit engine.

Share the root discovery order between the notes guidance and the gate: use the registered local Obsidian vault named `notes`, then the local clone paths already documented by the skill when Obsidian is closed. Workbench's vault discovery shows the OS config locations and prefers an open match, then the most recent match. Read the host registry without importing the sibling repo. Keep the live named `vault://notes/` form gated even without a filesystem root. For `vault://_/`, resolve the active vault on demand through the same read-only Obsidian CLI lookup OMP uses, so a different active vault is not blocked. Do no CLI work on unrelated calls or after a qualifying read. Filesystem comparisons resolve paths against `ctx.cwd`, expand home paths, account for Windows case and separators, and use canonical paths for symlinks or junctions, including the nearest existing parent for new files. Match by path segments, not string prefix. When an alias cannot be resolved, preserve the host's own error and do not infer a different vault.

Unit tests may drive the registered callbacks against an isolated fixture root. Test a real candidate in a disposable Tern-managed session too, because callback tests cannot prove the host supplies the expected read arguments, target lists or lifecycle events. Direct shell and Obsidian CLI commands and direct JS or Python filesystem writes are outside this gate. Eval calls that dispatch the actual session tools still pass through their wrappers.

### Keep Bitwarden auth private and describe what happens

Keep the current approval model and put the main-session handoff in `vault`'s description. Test an unlocked headless `Allow always` request and both missing approval and missing unlock. Keep path and result delivery limited to the requesting child. Do not forward dialog input or change `Allow once` into a permanent approval.

Use a single accuracy pass over `vault.ts`, README and AGENTS.md. Describe registered literal values, username and short-value exceptions, hooked surfaces and lack of image or encoded-value coverage. Distinguish keystore expiry from removal of delivery files on later session startup or vault access, or on `lock`. Delivery files and their index are same-user data, not OS-keystore entries. This change does not require changing the delivery index format.

For two-step login, keep the OMP masked prompt and remove `--code` from child arguments. The [Bitwarden CLI contract](https://bitwarden.com/help/cli/#using-email-and-password) documents a native interactive code prompt. Its [login command](https://github.com/bitwarden/clients/blob/main/apps/cli/src/auth/commands/login.command.ts) reads that prompt from standard input and sends email before prompting. Adapt the existing subprocess seam for this one interactive attempt: pass email, the selected method and the password environment variable as before, allow Bitwarden's prompt on this child only, and send the code through child stdin after the expected prompt. Keep child output captured and discard or sanitize echoed code before reporting diagnostics. For email, request the masked OMP code after Bitwarden sends its mail and prompts. Preserve new-device API-key handling and bounded retry behavior. Unexpected prompts, cancellation or an unsupported transport fail safely without falling back to `--code` or exposing a value.

### Route short and full comparisons before drafting

Use one shared step for checking the project's written copy rules, making a recommendation, obtaining the person's answer and recording the approved choice. Use the short path only for a single label, button caption or sentence that does not affect layout. Show the options as text, with one in-place screenshot for context. Full comparisons retain relevant references and equal-width rendered options, with phone and breakpoint checks for responsive surfaces only. Use an owned preview for prospective variants instead of modifying the borrowed tab. Verify the applied choice in its actual host. Persona trials find defects rather than choose a winner. For real trials that need a long-lived application, use named `bash` service readiness and `o2ctl services stop` in an isolated environment. Detached jobs are for work that finishes on its own.

### Keep research execution behind a reference

Move survey operations to `plugin/skills/research-evidence/references/survey.md`. Keep single-work and metadata routing and the evidence rules in the skill. Continue resolving helper assets from the installed skill. Run the resolved host Python rather than suggesting the Windows `python3` alias. Route requests through `--key-file` or a vault-delivered header file with `curl -H @PATH`, never an expanded header argument. Keep search pacing and existing acquisition behavior. Use `timeout: 0` with `notify` for the background Bash survey. The four-round cap and 2,500-record budget already exist in `survey.py`. Correct its comment, CLI help and `run` documentation alongside the reference without raising the limits or requiring live model or index access. Leave source precedence, PDF validation and the prohibition on fabricating citations unchanged.

### Use Tern to observe a fresh OMP process

The new skill uses `tern <cmd> --help`, `tern inspect --json` and `tern whoami --json`. Name the session to create or kill and use the pane or block identity for observation. Observe with the matching Tern surface without navigating or closing a borrowed session. Add the skill to discovery expectations and check a manager-installed candidate in an isolated Tern session rather than modifying the currently running conversation. Tern supplies no additional OMP workflow instructions in the audited setup.

## Risks / Trade-offs

- The gate prevents skipped guidance on observed structured calls, not all writes or concurrent filesystem path changes. That is an intentional scope boundary, not a sandbox claim.
- The old OMP pin still proves plugin loading on the isolated baseline. Lifecycle behavior must also be verified on the current Tern host, where the clear event exists. Do not weaken the gate's contract or move that pin as an incidental change.
- Docs link to the CI workflow for the two hosted native jobs and distinguish them from macOS local support. No CI matrix or generator behavior changes here.

## Migration Plan

Ship through the existing marketplace release process with the manifest, skills, rules, checks and accepted specs together. Release content uses the ordinary matching version bump. For rollback, publish the previous known-good content at a higher plugin version. No settings or vault-data migration is needed.

## Open Questions

- The isolated OMP fixture at v18.8.7 has no `session_clear` event in its extension contract. Keep isolated discovery coverage and verify that the deployed Tern host emits `session_clear` after a real clear. Do not mistake an event-registration fixture on the baseline for proof of reset behavior there.
- OMP's [tool input normalizer](https://github.com/can1357/oh-my-pi/blob/v19.3.0/packages/coding-agent/src/extensibility/tool-event-input.ts) derives hashline headers but not move destinations. Confirm the actual target view for the candidate's edit modes, including any patched host behavior. Use the exposed target metadata and the missing target syntax as described above, not an assumption that `paths` is complete.
- Bitwarden exposes no documented code environment variable or code-file flag. Verify the private stdin prompt path against the targeted native `bw` build with an isolated synthetic challenge and no real account. If that build rejects piped input, record the transport blocker without restoring `--code` or changing the selected approval model.
