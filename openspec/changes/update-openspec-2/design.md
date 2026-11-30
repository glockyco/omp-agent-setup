# Design

## Context

`scripts/openspec-adapters.ts` currently copies 1.x output from `.omp/commands` and `.omp/skills` in scratch, compares those trees in check mode and refreshes the README and reusable workflow mirrors. `flake.nix` independently initializes, copies and compares the same output. `scripts/release.ts` and `tests/release_gate.py` both expect six commands and six workflow skills. OMP already supports explicit skill invocation as `/skill:<name>`.

The [2.0 upgrade guide](https://openspec.dev/docs/upgrade-to-2) describes the move to skills only. The [2.1 guide](https://openspec.dev/docs/upgrade-2-1) explains the new default global scope and `--scope project`. The [supported tools matrix](https://openspec.dev/docs/supported-tools#support-matrix) lists Oh My Pi as an `.agents/skills/` target. The [upstream changelog](https://github.com/Fission-AI/OpenSpec/blob/main/CHANGELOG.md) records offline installation from the npm package since 2.1.1, the Node floor since 2.1, and the router and references in 2.2.

### Observed 2.2.0 output

I ran `npx -y @fission-ai/openspec@2.2.0 init --tools oh-my-pi` on Windows in a scratch project with separate home and application data roots. It installed globally under the isolated `~/.agents/skills/`. A second run with `--scope project`, using the cached npm package offline, installed under the scratch project's `.agents/skills/` and wrote a `.openspec-target` marker there. Both runs produced the six core workflow skills and the `openspec` router, with no command files or `.omp` adapter tree. The router has `references/answers.md`, `references/where-things-stand.md` and `references/without-skills.md`. Neither run needed the real OMP configuration.

| Audit finding | What the 2.2.0 output does |
| --- | --- |
| Bare `/opsx` names | No literal `/opsx-*` or `/opsx:*` invocation appeared in the installed core skill trees. Init's terminal hint still uses `/openspec-propose`, not OMP's `/skill:openspec-propose`. |
| Initialization offer | The six workflow skills and the router still offer `openspec init`. Propose repeats the offer after context resolution fails. `openspec/references/answers.md` lists `openspec init` as a setup command. |
| Unchecked tasks or manual archive | `openspec-archive-change/SKILL.md` allows incomplete tasks and contains a manual `mv` path after inline sync. `openspec/references/without-skills.md` uses the CLI but asks before proceeding with unfinished tasks. A real `archive --yes` fixture with one unchecked task printed a warning and archived anyway. |
| Non-strict sync | `openspec-sync-specs/SKILL.md` runs `openspec validate --specs` without `--strict`. The archive skill's inline sync and the router's sync fallback also omit it. |

## Goals / Non-Goals

- Use one generator for native and Nix runs so the same transforms, resource paths and byte checks apply everywhere.
- Keep the release gate's installed-cache checks and preserve the distinction between workflow behavior in a live repository and predictive archive in CI scratch.
- Do not change the reusable workflow inputs, replace the plugin manager's delivery, or edit other skills or rules.

## Decisions

### Generate in an explicitly project-scoped scratch root

Run the selected CLI with `init --scope project --tools oh-my-pi .` in an isolated scratch project. Copy the generator config there and redirect the child home and application data roots, with telemetry and update checks disabled. Only deploy the generated `openspec-*` and `openspec` skill trees. Copy regular support files recursively, not the installer marker, project files, commands or other skills. Use the same ownership selector for inventory, cleanup, copy and drift checking. Keep a check for a leftover `plugin/commands/` even when it is empty and leave all unrelated skills alone.

Have the Nix app and freshness derivation call the same Bun generator with the Nix-packaged executable, while native runs execute the installed npm entry with Node. Keep the Nix app as a launcher, not a second writer. Comparing untransformed Nix output or implementing the fixes again in shell would no longer prove parity. Leave `lib.openspecCheck`'s artifact-only source and interface intact.

### Transform generated instructions before either sync or check

Walk generated Markdown under each owned skill, including `references/`, and apply narrow rewrites. Preserve unrelated bytes and file paths. Test both the actual transformed tree and small fixtures for syntax the current package no longer emits. Where a version-specific block must be replaced, fail with its file and missing or ambiguous anchor when upstream changes the block, rather than copying contradictory instructions. Treat an already-correct instruction as correct, not as a missing legacy match.

1. Map exact legacy invocation tokens for the six shipped workflows from both `/opsx-<id>` and `/opsx:<id>` to `/skill:<installed-name>`. Normalize bare `/openspec-<name>` and `/openspec` if they are used as explicit invocations. Do not rewrite the `openspec` CLI, slash-like path fragments, bare routing IDs, or references to workflows that are not installed into invocations that cannot resolve.
2. Remove all initialization offers and setup examples. Preserve store resolution and errors for declared stores. If automatic selection finds no root, answer without OpenSpec. If explicitly requested and the root is absent, stop before artifact writes, with the existing registered store or a non-OpenSpec path as applicable. Keep the prohibition on creating the root as a side effect. Update the router root branch and its setup reference too.
3. Keep root selection and task progress checks in the archive skill. Replace the prompt branch with a hard stop before any spec write or folder move, reporting the number of unfinished tracked tasks. Remove inline archive sync and manual moves. Delegate actual archive and delta application to `openspec archive <change>` with the selected store flags, preserving CLI errors and result reporting. Apply the same task gate to the router's CLI fallback. Do not let CLI confirmation override the gate. The CI prospective step keeps `archive --yes` only in its disposable copy, so incomplete active work can still be previewed without changing the real archive.
4. Require `openspec validate --specs --strict` after sync, preserving the selected store flags and treating validation failure as failed sync. Rewrite the router reference too. Keep a standalone sync open and do not fall through to archive after failed validation.

Ship the router and all three references through this same path. Its observed conflicts are the same ones addressed by the fixes. Verify it routes to installed skills and that the CLI fallback follows the same constraints. Omit it only if review of the transformed output finds a policy conflict those fixes cannot repair. Do not add a hand-written router or commands.

### Keep one CLI pin and preserve layered validation

The 2.2 npm manifest declares Node `>=22.20.0`. The shared workflow and native CI both select Node 24. The Nix shell explicitly selects `nodejs_24`, and the Nix packaging helper defaults to `nodejs` at the locked nixpkgs revision, where that alias selects Node 24.22.1. These selections meet the floor without a Node or flake input update. Keep the package tarball and npm dependency cache hashes independently pinned.

Keep the shared validator's active, archived-task and prospective passes. With 2.2.0, strict validation of the existing 11 accepted specs and completion checks for the 58 archived changes passed. `validate --archived` checks task completion only. It does not recheck the archived deltas, whose operations are already applied. For the upgrade audit, use the pinned validator's `validateChangeDeltaSpecs` in strict mode without `mainSpecsDir`, so the check evaluates delta structure without comparing historical operations against current or empty main specs. This is an upgrade check in this repository, not a new shared CI or hook pass.

The direct strict check read 58 archived delta trees and found 11 overlong ADDED bodies in seven changes: `2026-08-21-centralize-openspec-workflow-adapters`, `2026-08-21-strengthen-personal-skills`, `2026-10-07-publish-plugin-through-omp-plugin-manager`, `2026-10-11-add-plannotator-visual-feedback`, `2026-10-12-add-documentation-rule`, `2026-10-13-support-native-windows` and `2026-10-25-add-project-handoff-rule`. Move normative detail into scenarios or split the long archived blocks while preserving the historical contracts.

The negative prospective fixture currently relies on strict active validation accepting an overlong MODIFIED requirement. 2.2.0 checks increases past the 500-character limit against the baseline, so keep that input as an active rejection test instead. A scratch change adding a new capability without `## Purpose` passed strict delta validation and archived successfully, then failed strict validation of the resulting main spec because archive inserted a placeholder. Use that case to keep a distinct negative control for the prospective pass. Use explicit WHEN and THEN steps, recognized delta headings and bounded requirement bodies in the upgrade artifacts and in any repairs to repository specs.

## Risks / Trade-offs

- Future upstream prose changes can invalidate narrow anchors. Fail generation before publishing altered skills and review every regenerated diff, including the router references.
- Ignoring the absent legacy tokens would leave no guard against reintroduction. Keep fixtures for both token forms and a negative assertion on the real 2.2.0 output.
- OMP loads plugin assets from its installed version, not this worktree. Static payload checks cannot prove discovery or the disappearance of the commands from an upgraded Tern session.

## Migration Plan

Regenerate once after updating the dependency, Nix packaging and generator. Remove the retired command directory and its documentation and release expectations. Update the runtime release versions together with the implementation, archive the completed change into the same release PR, and obtain the required CI results. Publish only when authorized. After the reviewed release is installed through the plugin manager, check the skill names and missing commands in fresh Tern sessions. Roll back, if necessary, by publishing known-good payload content under a newer version rather than retagging a release.

## Open Questions

The audit expected the two legacy `/opsx` spellings to remain in 2.2.0. The observed core skill trees contain neither, so there is no current legacy occurrence to demonstrate in the real-package fixture. Keep the rewrite and exercise both with fixtures while checking the real trees for regressions. This does not change the decision to use OMP skill invocations.

The archive flag's scope is narrower than the audit wording suggests. It covers archived task completion, not the delta checks themselves. The one-time structural validation above covers the missing check without reapplying or redefining old changes.
