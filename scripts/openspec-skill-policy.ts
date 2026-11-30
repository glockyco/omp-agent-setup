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

const archiveSteps = `Run \`openspec list --json\` with the same selected-root flags. Require exactly one entry in \`changes\` whose name exactly matches the selected change. Require nonnegative integer \`completedTasks\` and \`totalTasks\`, with completed no greater than total. If the lookup fails or its data is missing or invalid, report the problem and stop before any write.

Calculate the incomplete count as \`totalTasks - completedTasks\`. If it is positive, report that count and stop before syncing specs or archiving. Do not ask for an override. The CLI counts tasks across the schema's tracked files. Do not infer completion from artifact status or a missing \`tasks.md\`.

Once the count is zero, use \`openspec status --change "<name>" --json\` with the selected-root flags. List any artifacts that are neither done nor skipped and ask for confirmation before proceeding with incomplete artifacts.

When archive is authorized, run \`openspec archive "<name>" --json\` with the same selected-root flags. If it reports \`archive_confirmation_required\` for spec updates, confirm that the user authorized applying them, then repeat the task check. Only if the count is still zero, rerun with \`--yes\` for the confirmed spec updates. Never use or suggest \`--yes\` for an incomplete-task diagnostic. For any other failure, report the CLI diagnostic and stop. Let the CLI apply deltas and move the change. Do not merge specs or move it by hand. On success, report the schema from status and the archive path and spec updates from the CLI result.`;

export function transformSkillMarkdown(file: string, source: string): string {
	let content = rewriteInvocations(source);
	const replace = (anchor: RegExp, replacement: string) => {
		content = replaceOnce(file, content, anchor, replacement);
	};

	if (Object.values(workflowSkills).some(name => file === `${name}/SKILL.md`)) {
		replace(
			/^- \*\*Explicit OpenSpec request\*\*: [^\n]+\n\nIn both branches, never create the root as a side effect: [^\n]+/m,
			"- **Explicit OpenSpec request**: stop before writing. Explain that this repository has no OpenSpec root. Ask whether to use an existing registered store (`--store <id>`) or continue without OpenSpec. Wait for the answer.\n\nDo not initialize a consumer repository, hand-create its `openspec/` files, or let a command create a root as a side effect.",
		);
	}

	switch (file) {
		case "openspec-propose/SKILL.md":
			replace(
				/Offer `openspec init` only for an explicit OpenSpec request, and wait for the user to request initialization\. Do not initialize automatically or run `openspec new change`\. After initialization, rerun this context check before continuing\./,
				"Do not run `openspec new change` without a resolved root. If the user selects an existing registered store, rerun this context check with that store before continuing.",
			);
			break;
		case "openspec-archive-change/SKILL.md":
			replace(
				/^2\. \*\*Check artifact completion status\*\*[\s\S]*- Never copy runtime context, operation guidance, or artifact-rule text verbatim into output files/m,
				`2. **Check completion and archive**\n\n${archiveSteps.replace(/^(.+)/gm, "   $1")}\n\nKeep the selected planning root throughout. Do not archive after a failed sync.`,
			);
			break;
		case "openspec-sync-specs/SKILL.md":
			replace(
				/^ {3}Before the first main-spec write, obtain one current specs-rule snapshot:\n {3}- If archive invoked this workflow inline[\s\S]*? {3}- Otherwise run that command once now with the same selected-root flags\./m,
				'   Before the first main-spec write, run `openspec instructions specs --change "<name>" --json` once with the same selected-root flags.',
			);
			replace(
				/^- Fetch specs instructions once for direct sync, or reuse the archive-supplied snapshot inline/m,
				"- Fetch specs instructions once before writing main specs.",
			);
			replace(
				/^ {3}If validation fails, report the problems and do not claim the sync succeeded\./m,
				"   If validation fails, report the failed sync and stop. Do not archive the change.",
			);
			break;
		case "openspec/SKILL.md":
			replace(
				/\n\n\*\*If this project does not use OpenSpec\*\*\n\nIf you picked this skill yourself and `openspec list --json` reports [^\n]+/,
				"",
			);
			replace(
				/^\*\*When the user is unsure\*\*/m,
				"**Check the OpenSpec root first**\n\nRun `openspec list --json` before routing or using a reference. If the user names a store, first run `openspec store list --json` and then keep `--store <id>` on commands that support it. If the project declares a store that cannot be resolved, report the store error and stop. If no root exists, continue without OpenSpec when you selected it automatically. If the user asked for OpenSpec, stop before writing and ask whether to select an existing registered store or continue without OpenSpec. Do not initialize this repository.\n\n**When the user is unsure**",
			);
			replace(
				/ Tell the user they can install it with `openspec config profile`, then `openspec update`\./,
				" The plugin supplies the installed OpenSpec skills. Do not install project copies.",
			);
			break;
		case "openspec/references/answers.md":
			replace(
				/^## Setting things up\n\n- Set up a project, or add an agent to it: `openspec init`\.\n- Choose which skills are installed: [^\n]+\n- Refresh the skills after upgrading OpenSpec: [^\n]+/m,
				"## Configure an existing OpenSpec project",
			);
			break;
		case "openspec/references/without-skills.md":
			replace(
				/ The user can install the skill instead with `openspec config profile`, then `openspec update`\./,
				" Use the same `--store <id>` flag on each command when a registered store was selected. Do not initialize a project or install project copies of skills.",
			);
			replace(
				/^No command updates the main specs and keeps the change open\.[^\n]+/m,
				"No CLI sync command keeps a change open. If the sync skill is unavailable, merge each delta under `openspec/changes/<name>/specs/` into the matching main spec under `openspec/specs/`, using the selected root. Run `openspec validate --specs --strict` with the same selected-root flags. Report a validation failure as a failed sync and stop. Do not archive as part of sync.",
			);
			replace(
				/^First check the change is finished:[^\n]+/m,
				`For multiple changes, check and archive one at a time.\n\n${archiveSteps}`,
			);
			break;
	}

	content = content.replace(
		/`openspec validate --specs(?: --strict)?`/g,
		"`openspec validate --specs --strict`",
	);
	if (content.includes("openspec init")) throw new Error(`${file}: initialization guidance remains`);
	if (/(?<![\w.:/$~\\-])\/opsx[-:]\w/.test(content))
		throw new Error(`${file}: unmapped legacy invocation`);
	return content;
}
