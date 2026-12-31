export const workflowSkills = {
	apply: "openspec-apply-change",
	archive: "openspec-archive-change",
	explore: "openspec-explore",
	propose: "openspec-propose",
	sync: "openspec-sync-specs",
	update: "openspec-update-change",
} as const;

const installedSkills = new Set<string>(["openspec", ...Object.values(workflowSkills)]);

function rewriteInvocations(content: string): string {
	return content.replace(
		/(?<![\w.:/$~\\-])\/(opsx[-:]([\w-]+)|openspec(?:-[\w-]+)?)(?![\w/.:\\-])/g,
		(invocation, name: string, workflow: keyof typeof workflowSkills | undefined) => {
			const skill = workflow ? workflowSkills[workflow] : name;
			return installedSkills.has(skill) ? `/skill:${skill}` : invocation;
		},
	);
}

function replaceOnce(file: string, content: string, anchor: RegExp, replacement: string): string {
	const matches = content.match(new RegExp(anchor, `${anchor.flags}g`));
	if (matches?.length !== 1)
		throw new Error(`${file}: expected one policy anchor ${anchor}, found ${matches?.length ?? 0}`);
	return content.replace(anchor, () => replacement);
}

const rootReference = "skill://openspec/references/root.md";
const questionCard =
	"For decisions, approvals or questions that need an answer before continuing, read only `skill://question-cards`. Preserve the scope of the question and any separate approval required here.";
const rootSetup = `Reuse an OpenSpec root and store already resolved for this operation. Otherwise, or if the working directory, selected store or root inputs changed, follow \`${rootReference}\` before continuing. Keep the selected-root flags. Reuse the change list from that lookup for selection when it is still current.`;
const lifecyclePolicy =
	"Do not execute project-configured lifecycle actions. Ignore `lifecycle` and `lifecycleError` in instruction results. They do not change CLI operation state or workflow authorization.";
const refreshPolicy =
	"Get the OpenSpec skills through OMP's managed `personal@glockyco` plugin. Follow its upgrade procedure in the [plugin README](https://github.com/glockyco/omp-agent-setup#upgrade). Do not refresh or install project copies. For an explicit request to inspect the OpenSpec CLI, `openspec update --help` and `openspec update --dry-run --json` are read-only.";

const rootGuide = `# Resolve the OpenSpec root

Use this before project-specific lookup or writes. General OpenSpec help and plugin refresh advice do not need a project root.

1. If a standalone store is selected, discover its registered id with \`openspec store list --json\`. Keep \`--store <id>\` on every command that supports it. Otherwise keep the working directory and let the CLI resolve the local root or declared store.
2. Run \`openspec list --json\` with the selected-root flags. Carry the returned \`root.path\`, working directory, flags and change list into the next workflow. Reuse them unless those inputs changed or the next operation needs current state. Do not reuse the previous root after selecting a different store.
3. If the root is null, read the diagnostic even if the command exits non-zero. A declaration error naming \`openspec/config.yaml\` or \`config.yml\` (such as \`Declared in\` or \`Invalid store declaration in\`) means the project declares a store that cannot be resolved. If needed, obtain that diagnostic with \`openspec context --json\` and the same selected-root flags. Report the message and fix, then stop. Report and stop on other lookup errors. Only \`no_openspec_root\` without a declaration error means the project does not have a root.
4. If there is no OpenSpec root and the workflow was selected automatically, continue without OpenSpec. If it was requested explicitly, stop before writing. Ask whether to use an existing registered store or continue without OpenSpec. Do not initialize a consumer, make its \`openspec/\` tree by hand or let a command create a root as a side effect.
`;

const artifactTarget =
	"Use `resolvedOutputPath` for a literal path. For a glob, use `instruction` to choose a concrete path inside `changeRoot` that matches the resolved pattern. For either form, resolve symlinks in existing parents and the target itself if it exists. Stop if the concrete target is outside the real `changeRoot`.";

const createContext = `Run \`openspec instructions create --json\` with the selected-root flags. Use the returned \`root.path\` and apply the optional \`context\` before making planning decisions. If the CLI does not support creation instructions, run \`openspec context --json\` with the same flags and obtain project context from the artifact instructions. If the lookup fails or returns no resolved \`root.path\`, report the diagnostic and stop before writing. Do not run \`openspec new change\` without a resolved root.`;

const router = `Pick the workflow in the table below and read \`skill://<name>\` before you start. Its skill is not listed in the session.

## Help and status

- For general OpenSpec questions, read \`references/answers.md\`. Do not look up a project root unless the answer needs project data.
- For a request to refresh the skills: ${refreshPolicy}
- For status or what to do next, read \`references/where-things-stand.md\`. It is read-only.

## Choose the workflow

| Request | Route |
|---|---|
| Explore a problem or idea | \`${workflowSkills.explore}\` |
| Draft a whole plan, scaffold only, create the next artifact or finish an existing plan | \`${workflowSkills.propose}\`. Stop after the requested planning work, even if implementation was also requested. |
| Revise existing planning artifacts | \`${workflowSkills.update}\` |
| Implement tasks in a named or active change | \`${workflowSkills.apply}\` |
| Sync deltas and leave the change active | \`${workflowSkills.sync}\` |
| Archive a finished change | \`${workflowSkills.archive}\` |
| Verify implementation, archive several changes or learn the workflow on a first run | Read \`references/without-skills.md\` for these operations. They do not have separate skills. |

If the intent is ambiguous, ask which route the user wants. ${questionCard}

When handing off a workflow, pass any already resolved root, store and current change list. Otherwise let the workflow resolve them when it needs them. For several steps, run them in order and honor every stop and consent boundary. A failed sync does not lead to archive.

If a focused workflow is not available, read \`references/without-skills.md\` for what remains safe. Do not install project copies of the skill.
`;

const archiveSteps = `Use the current \`openspec list --json\` result for the selected root, or run it with the same selected-root flags if the task counts may have changed. Require exactly one entry in \`changes\` whose name exactly matches the selected change. Require nonnegative integer \`completedTasks\` and \`totalTasks\`, with completed no greater than total. If the lookup fails or its data is missing or invalid, report the problem and stop before any write.

Calculate the incomplete count as \`totalTasks - completedTasks\`. If it is positive, report that count and stop before syncing specs or archiving. Do not ask for an override. The CLI counts tasks across the schema's tracked files. Do not infer completion from artifact status or a missing \`tasks.md\`.

If the remaining tasks moved to another change or repository, record the transfer and its destination in \`tasks.md\` and turn the transferred tasks into plain bullets, then run the lookup again. Do not tick them, because ticking would claim work this change did not do, and archive validation and CI reject unchecked tasks in archived changes.

Once the count is zero, use \`openspec status --change "<name>" --json\` with the selected-root flags. List any artifacts that are neither done nor skipped and ask for confirmation before proceeding with incomplete artifacts.

When archive is authorized, run \`openspec archive "<name>" --json\` with the same selected-root flags. If it reports \`archive_confirmation_required\` for spec updates, confirm that the user authorized applying them, then rerun the task lookup and check. Only if the count is still zero, rerun with \`--yes\` for the confirmed spec updates. Never use or suggest \`--yes\` for an incomplete-task diagnostic. For any other failure, report the CLI diagnostic and stop. Let the CLI apply deltas and move the change. Do not merge specs or move it by hand. On success, report the schema from status and the archive path and spec updates from the CLI result.`;

const otherRoutes = `# Operations without a separate skill

${rootSetup}

${questionCard}

${lifecyclePolicy}

## Verify implementation

Use \`openspec status --change "<name>" --json\` and \`openspec instructions apply --change "<name>" --json\` to discover the schema, concrete artifact files and tasks. Read the relevant files and compare each task and spec scenario against the implementation and its checks. Report missing behavior or verification. Do not edit code, specs or task checkboxes.

## Archive one or several finished changes

Resolve the exact names before acting. Use the archive skill for each change when available. Otherwise use the same task gate and CLI operation below. Stop the batch at any blocker or required confirmation. Do not proceed to the next change until the current one is archived.

${archiveSteps}

## Guide a first run

Explain the propose, apply and archive sequence. Offer to start with a small change. Let the user authorize each step and use its focused workflow. Proposal stops after planning.

## If another focused workflow is unavailable

Report the unavailable workflow and offer read-only status and diagnostics. Do not scaffold or write planning artifacts without the planning workflow. Do not bypass its concrete output path and root checks or the revision workflow's schema discovery, reconciliation and approval. Do not implement or mark tasks without the apply workflow's blocked-state check and exact \`sourcePath\` and \`line\`. Do not sync without the sync workflow's schema-discovered deltas, rules lookup and strict validation. Do not install local project copies.
`;

export const openSpecReferences = {
	"root.md": rootGuide,
	"without-skills.md": otherRoutes,
};

export function transformSkillMarkdown(file: string, source: string): string {
	let content = rewriteInvocations(source);
	const replace = (anchor: RegExp, replacement: string) => {
		content = replaceOnce(file, content, anchor, replacement);
	};

	const workflow = file.slice(0, -"/SKILL.md".length);
	// The router names each workflow, so their descriptions need no place in every session.
	if (Object.values(workflowSkills).some(name => file === `${name}/SKILL.md`))
		content = content.replace(/^description: [^\n]+$/m, line => `${line}\nhide: true`);
	if (file.endsWith("/SKILL.md") && workflow !== "openspec" && installedSkills.has(workflow)) {
		replace(
			/^\*\*Store selection:\*\*[\s\S]*?^In both branches, never create the root as a side effect: [^\n]+/m,
			`${rootSetup}\n\n${questionCard}\n\n${lifecyclePolicy}`,
		);
		content = content.replace(
			/If ambiguous, run `openspec list --json` to get available changes/g,
			"If ambiguous, use the current `openspec list --json` result to get available changes",
		);
	}

	switch (file) {
		case "openspec-propose/SKILL.md":
			replace(
				/^Propose a new change - [^\n]+/m,
				"Create a complete plan by default. When explicitly requested, scaffold only, create the next artifact of an existing plan, or complete the remaining plan. These modes all stop after planning.",
			);
			replace(
				/^ {3}Run `openspec instructions create --json`[\s\S]*?(?=^ {3}Treat context)/m,
				`   ${createContext}\n\n`,
			);
			replace(
				/^ {3}Use the configured default schema unless the user explicitly requests a different workflow\./m,
				"   Use the existing change's schema when continuing its plan. For a new change, use the configured default unless the user explicitly requests a different schema.",
			);
			replace(
				/^4\. \*\*Create the change directory\*\*\n\n {3}If the user is continuing an existing change, skip this step and use its status\./m,
				"4. **Select or scaffold the change**\n\n   To create the next artifact or finish an existing plan, identify the exact active change and skip scaffolding. When scaffolding only was requested, run the scaffold command below, report the change location and stop without writing any artifacts.",
			);
			replace(/^ {3}If `lifecycleError` is present,[^\n]+\n\n/m, "");
			replace(
				/^ {3}If `openspec new change` fails,[^\n]+/m,
				"   If `openspec new change` fails, report the error and stop.",
			);
			replace(
				/^ {6}- Read any completed dependency files[^\n]+/m,
				"      - Read completed dependencies not already in context. Refresh one if it may have changed outside this workflow.",
			);
			replace(
				/^ {6}- Choose the output path before creating anything\.[^\n]+/m,
				`      - Choose the output path before writing. ${artifactTarget}`,
			);
			replace(
				/ Then verify the artifact file exists at that output path/,
				" Check that path after delegation only if the result cannot establish that the delegate wrote it",
			);
			replace(
				/^ {6}- After creating each artifact, re-run `openspec status --change "<name>" --json`/m,
				'      - If only the next artifact was requested, stop after one artifact is written. Otherwise rerun `openspec status --change "<name>" --json` when the next artifact depends on a fresh ready or dependency state.',
			);
			replace(
				/^ {6}- Create every artifact in the required set that is missing, then re-check[^\n]+/m,
				"      - When drafting the whole plan, create every missing artifact in the required set. When writing the next artifact only, use the same dependency order and stop after the first write.",
			);
			replace(
				/^- If a change with that name already exists, ask if user wants to continue it or create a new one/m,
				"- If a requested new change already exists, ask whether to continue it or use a new name. Never scaffold over it.",
			);
			replace(
				/^7\. \*\*Show final status\*\*[\s\S]*?(?=^\*\*Artifact Creation Guidelines\*\*)/m,
				"7. **Summarize planning progress**\n\n   Report the change location, artifacts created, deliberate skips and remaining planning work. Tell the user what to request next, then stop.\n\n",
			);
			replace(/^- Always read dependency artifacts[^\n]+\n/m, "");
			replace(/^- Verify each artifact file exists after writing before proceeding to next/m, "");
			replace(/^- Take lifecycle actions[^\n]+\n/m, "");
			break;
		case "openspec-apply-change/SKILL.md":
			replace(
				/^description: [^\n]+/m,
				'description: Implement tasks in a named or active OpenSpec change. Use when the user asks to start or resume implementing it, or says "openspec apply", "opsx apply" or "openspec implement".',
			);
			replace(/^ {3}- Optional `lifecycle`[^\n]+\n/m, "");
			replace(
				/^ {3}- If `state: "blocked"`:[\s\S]*?(?=^ {3}- If `state: "all_done"`)/m,
				`   - If \`state: "blocked"\`, report the message, any \`missingArtifacts\` and the CLI's recovery instruction. Stop before implementing or changing task files. Keep the selected store on any follow-up command.
`,
			);
			replace(
				/^ {3}- If `state: "all_done"`:[^\n]+/m,
				'   - If `state: "all_done"`: report that all tracked tasks are complete and suggest review or verification before archiving.',
			);
			replace(
				/^ {3}When ready to implement, once per start or resume and before any edits:\n {3}- If `lifecycleError`[^\n]+\n {3}- If `lifecycle\.before`[^\n]+\n\n/m,
				"",
			);
			replace(
				/^ {3}- Before editing, confirm the checkbox[\s\S]*?^ {3}- Continue to next task/m,
				`   - Use the current snapshot of the task file at the returned \`sourcePath\`. Read it if it is not already in context. Change only the matching unchecked checkbox at \`line\` to \`- [x]\`. If the location or snapshot no longer matches, refresh the apply instructions and task location before editing.
   - Count the successful edit toward progress. Refresh the apply instructions before continuing if external edits or a state change may affect the next task. Stop implementation if the refreshed state is blocked.`,
			);
			replace(/^ {3}Ignore `lifecycle` and `lifecycleError`[^\n]+\n\n/m, "");
			replace(
				/^ {3}- If all done \([^\n]+\n {3}- If paused:[^\n]+/m,
				"   - If all done: report that tracked tasks are complete and suggest review or verification before archiving.\n   - If paused: explain why and wait for guidance.",
			);
			replace(
				/^\*\*Output During Implementation\*\*[\s\S]*?(?=^\*\*Guardrails\*\*)/m,
				"Report the change, schema and task count in plain sentences. If paused, explain the blocker and name the next decision or action.\n\n",
			);
			replace(
				/^- Take lifecycle actions[^\n]+\n- Handle `lifecycle\.before`[^\n]+\n- What an action does[^\n]+\n/m,
				"",
			);
			replace(
				/^ {3}- Implementation reveals a design issue → suggest updating artifacts/m,
				"   - Implementation or live data shows that an artifact is wrong and correcting it would change the requested outcome or a choice the user made → show the evidence and the proposed change, and ask",
			);
			replace(
				/^- If implementation reveals issues, pause and suggest artifact updates/m,
				"- Artifacts record the current understanding of the system. When implementation or live data shows the proposal, design, specs or tasks wrong, update them in the same change together with the code, as you would a test, and name the evidence. Pause only when the correction changes the requested outcome or a choice the user made",
			);
			replace(
				/^- \*\*Allows artifact updates\*\*: If implementation reveals design issues, suggest updating artifacts - not phase-locked, work fluidly/m,
				"- **Allows artifact updates**: Update artifacts with the code when implementation shows them wrong - not phase-locked, work fluidly",
			);
			break;
		case "openspec-archive-change/SKILL.md":
			replace(
				/context, no operation guidance, and no lifecycle actions\./,
				"context and no operation guidance.",
			);
			replace(
				/^ {3}The response may also include `lifecycle`[\s\S]*$/m,
				`2. **Check completion and archive**\n\n${archiveSteps.replace(/^(.+)/gm, "   $1")}\n\nKeep the selected planning root throughout. Do not archive after a failed sync.\n`,
			);
			break;
		case "openspec-explore/SKILL.md":
			replace(/, even through a lifecycle action/, "");
			replace(/ For a new change, follow the Create action rules below\./, "");
			replace(
				/^At the start, quickly check what exists:\n```bash\nopenspec list --json\n```/m,
				"Use the change list from root resolution to see what exists.",
			);
			replace(
				/^A user's request to capture a new change[\s\S]*?(?=^1\. Run `openspec new change ")/m,
				`A user's request to capture a new change confirms creation and the artifacts they requested. An accepted offer confirms only what you offered. Write only the confirmed change artifacts. Ask before expanding the capture scope.\n\n${createContext}\n\n`,
			);
			replace(
				/^ {3}If `openspec new change` fails,[^\n]+/m,
				"   If `openspec new change` fails, report the error and stop.",
			);
			replace(
				/^## Handling Different Entry Points[\s\S]*?(?=^## Guardrails)/m,
				"## End discovery\n\nSummarize the problem, decisions and open questions only when useful. If the user is ready to act, name the planning step they can request next. Use plain prose for chat. Keep diagram syntax inside fenced diagrams.\n\n",
			);
			replace(
				/^adding a service to operate; shared state would need a separate sync design\./m,
				"adding a service to operate. Shared state would need a separate sync design.",
			);
			replace(/ Avoid a fixed question format\./, "");
			replace(
				/Choose the output path before creating anything: when `resolvedOutputPath` is a glob,[^\n]+/,
				`Choose the output path before writing. ${artifactTarget} Invoke a delegate only if it can honor the checked path. Check its output path only if its result cannot establish where it wrote. Otherwise write the artifact directly.`,
			);
			replace(
				/After creating each artifact, re-run `openspec status --change "<name>" --json` \(append the confirmed `--store "<id>"` only for a registered standalone store\) and continue/,
				'Refresh `openspec status --change "<name>" --json` with the selected-root flags only when more requested work depends on a fresh ready or dependency state, and continue',
			);
			replace(
				/^4\. \*\*The user decides\*\* [^\n]+/m,
				"4. Wait for explicit approval. Before editing an existing artifact, use the path from `existingOutputPaths` and check that it stays inside the real `changeRoot`, including symlinks in existing parents and the target.",
			);
			replace(/, including through a Create action/, "");
			break;
		case "openspec-sync-specs/SKILL.md":
			replace(
				/^ {3}When prompting, show changes that have delta specs \(under `specs\/` directory\)\./m,
				"   When prompting, show changes whose status lists at least one path in `artifactPaths.specs.existingOutputPaths`.",
			);
			replace(
				/^ {3}Sync every path in `existingOutputPaths`[\s\S]*?(?=^ {3}Each delta spec file)/m,
				`   Sync every path in \`existingOutputPaths\` unless the user names a subset. Accept only complete paths from that list. Stop and report any path not on the list, or an empty selection. Never widen the selection.

`,
			);
			replace(
				/^ {3}Before the first main-spec write, obtain one current specs-rule snapshot:\n {3}- If archive invoked this workflow inline[\s\S]*? {3}- Otherwise run that command once now with the same selected-root flags\./m,
				'   Before the first main-spec write, run `openspec instructions specs --change "<name>" --json` once with the same selected-root flags.',
			);
			replace(
				/^ {3}b\. \*\*Read the main spec\*\* at [^\n]+/m,
				"   b. **Read the main spec** at `<planningHome.root>/openspec/specs/<capability-path>/spec.md` if it exists. Before writing, resolve symlinks in the target and existing parent directories. Stop if the target escapes the selected planning home or its real main-specs directory.",
			);
			replace(
				/^- Fetch specs instructions once for direct sync, or reuse the archive-supplied snapshot inline/m,
				"- Fetch specs instructions once before writing main specs.",
			);
			replace(
				/^ {3}If validation fails, report the problems and do not claim the sync succeeded\./m,
				"   If validation fails, report the failed sync and stop. Do not archive the change.",
			);
			replace(/^\*\*Output On Success\*\*[\s\S]*?(?=^\*\*Guardrails\*\*)/m, "");
			break;
		case "openspec-update-change/SKILL.md":
			replace(
				/^description: [^\n]+/m,
				'description: Revise existing planning artifacts in an OpenSpec change. Use to change its plan or reconcile artifacts after a decision or edit. Also use for "openspec update change" or "opsx update". Never edits code.',
			);
			replace(
				/^Revise a change's existing planning artifacts[^\n]+/m,
				`Revise a change's existing planning artifacts and keep them coherent. Never edit code.\n\nIf the user means a skill refresh instead: ${refreshPolicy}`,
			);
			replace(/ or defer them to the continue workflow/, "");
			replace(/, and the continue workflow only handles `ready` artifacts/, "");
			replace(
				/^ {3}- Show each proposed revision and why[^\n]+/m,
				"   - Show each proposed revision and why, including the requested edit drafted in step 4. Write only after the user confirms. Before any edit, check that the concrete target remains within the real `changeRoot`, including symlinks in the file and its parents.",
			);
			break;
		case "openspec/SKILL.md":
			replace(
				/^description: [^\n]+/m,
				"description: Plan, revise, implement, sync, archive or explore an OpenSpec change, or check its status. Use for any OpenSpec work or question.",
			);
			replace(/^OpenSpec helps people[\s\S]*$/m, router);
			break;
		case "openspec/references/answers.md":
			replace(
				/^## Setting things up\n\n- Set up a project, or add an agent to it: `openspec init`\.\n- Choose which skills are installed: [^\n]+\n- Refresh the skills after upgrading OpenSpec: [^\n]+/m,
				`## Configure an existing OpenSpec project\n\nIf configuration work needs project state, first follow \`${rootReference}\`.\n\n${refreshPolicy}\n`,
			);
			replace(
				/^### Set up checks and actions[\s\S]*?(?=^## Stores)/m,
				`### Inspect configured actions

The installed workflows do not run project-configured lifecycle actions. If the user asks what is configured, follow \`${rootReference}\` and run \`openspec lifecycle actions --json\` with the selected-root flags. The command lists actions without running them.

`,
			);
			replace(
				/^- See or change the artifact workflow:/m,
				"- To save approved project guidance, read `project-config.md`.\n- See or change the artifact workflow:",
			);
			break;
		case "openspec/references/project-config.md":
			replace(
				/^Save guidance only[^\n]+/m,
				`First follow \`${rootReference}\`. Save lasting project guidance only after the user approves its wording and scope. Check the real target and stop if it escapes the selected OpenSpec root.`,
			);
			break;
		case "openspec/references/where-things-stand.md":
			replace(
				/^Use this when the user asks[^\n]+/m,
				`Use this when the user asks where things stand or what to do next. ${rootSetup}`,
			);
			replace(
				/^- `openspec list --json` lists the changes in progress\./m,
				"- Use the change list returned by root resolution.",
			);
			replace(/^- If the user names a store,[^\n]+\n/m, "");
			break;
	}

	content = content.replace(
		/`openspec validate --specs(?: --strict)?`/g,
		"`openspec validate --specs --strict`",
	);
	if (content.includes("openspec init")) throw new Error(`${file}: initialization guidance remains`);
	if (
		file.endsWith("/SKILL.md") &&
		/\blifecycle(?:Error)?\b/i.test(content.replace(lifecyclePolicy, ""))
	)
		throw new Error(`${file}: lifecycle guidance remains`);
	if (/(?<![\w.:/$~\\-])\/opsx[-:]\w/.test(content))
		throw new Error(`${file}: unmapped legacy invocation`);
	return content;
}
