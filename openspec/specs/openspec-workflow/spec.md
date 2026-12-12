# openspec-workflow Specification

## Purpose

Deliver one installed set of OpenSpec skills with consistent routing, root selection, authoring, review and archive safeguards.

## Requirements

### Requirement: Single source for the OpenSpec workflow

The plugin SHALL be the only tracked source of the generated OpenSpec skills and their support files. Consumers SHALL NOT track copies. Repository-specific overrides MAY replace an exposed skill for a local deviation. The plugin SHALL NOT ship OpenSpec command files, replacements or aliases.

#### Scenario: Working in any repository

- **WHEN** a session starts in a repository that uses the workflow
- **THEN** the OpenSpec skills are available from the plugin and the repository tracks no copy of them
- **AND** the workflow skills are invocable as `/skill:openspec-apply-change`, `/skill:openspec-archive-change`, `/skill:openspec-explore`, `/skill:openspec-propose`, `/skill:openspec-sync-specs`, and `/skill:openspec-update-change`
- **AND** no `/personal:opsx-*` or bare `/opsx` workflow command is registered

#### Scenario: Repository-specific override

- **WHEN** a repository defines a skill whose exposed name matches one the plugin provides
- **THEN** the repository's definition takes effect in that repository
- **AND** the plugin's definition remains in effect everywhere else
- **AND** the override expresses a repository-specific deviation rather than duplicating generated skills

#### Scenario: Repository-specific capabilities are unaffected

- **WHEN** a repository defines a skill or rule that the plugin does not provide
- **THEN** it remains tracked in that repository and keeps working

### Requirement: OpenSpec skill invocations resolve in OMP

Generated OpenSpec instructions SHALL use `/skill:<name>` when telling someone to explicitly invoke an installed skill. Neither `/opsx-*` nor `/opsx:*` SHALL be published as an invocation. Instructions SHALL NOT point to a skill the plugin does not deliver.

#### Scenario: Upstream supplies an old invocation

- **WHEN** a generated workflow instruction or reference uses a bare `/opsx-*` or `/opsx:*` name for a shipped workflow
- **THEN** the payload names the corresponding installed OpenSpec skill using OMP's `/skill:<name>` spelling
- **AND** no retired command aliases are registered

#### Scenario: Upstream suggests its own skill spelling

- **WHEN** generated instructions tell someone to invoke an OpenSpec skill by a bare slash name
- **THEN** the payload gives the corresponding OMP invocation and leaves existing CLI commands and bare skill identifiers intact

### Requirement: OpenSpec workflows do not initialize consumers

Generated OpenSpec skills and references SHALL NOT offer or direct project initialization. If no OpenSpec root can be resolved, the workflow SHALL NOT create one or write OpenSpec artifacts as a side effect. Existing registered store selection SHALL remain available. Skill refreshes SHALL use OMP's managed plugin rather than generating consumer copies. Explicit CLI help and dry-run inspection MAY remain available.

#### Scenario: Explicit workflow invoked without a root

- **WHEN** someone invokes an OpenSpec skill in a consumer with no root or declared store
- **THEN** the workflow stops before writing and does not offer to run `openspec init`
- **AND** it can use a registered store that is explicitly selected

#### Scenario: OpenSpec is selected automatically without a root

- **WHEN** a skill is selected automatically and there is no OpenSpec root
- **THEN** it continues without OpenSpec and does not initialize the project

#### Scenario: Refresh generated skills

- **WHEN** someone asks to refresh the OpenSpec instruction files
- **THEN** the agent routes the refresh through the managed plugin without running a consumer write command
- **AND** it may inspect the CLI's help or dry run when that inspection was explicitly requested

### Requirement: OpenSpec routing uses the same generated workflow

The generated router and its references SHALL use the same policy checks as focused workflows. The router SHALL identify which operations use focused workflows and which have no separate skill. General help SHALL NOT require a project lookup. Project operations SHALL share root and store resolution. Proposal SHALL stop after the requested planning work even in a multi-step request.

#### Scenario: Invoke the shipped router

- **WHEN** the router is loaded with the workflow skills
- **THEN** `/skill:openspec` loads the installed router and its referenced files resolve from the installed plugin
- **AND** routing and fallback instructions obey the same invocation, initialization, archive and sync rules as the workflow skills

#### Scenario: Continue planning in a store

- **WHEN** someone asks to create the next artifact of an existing change at an already resolved store
- **THEN** the router uses the proposal workflow without scaffolding a new change or unnecessarily resolving the root again
- **AND** the workflow writes at most one artifact to a concrete CLI-resolved path contained in the real change root and does not implement it

#### Scenario: A focused writer is unavailable

- **WHEN** the router cannot load the workflow for authoring, revising, applying or syncing
- **THEN** it reports the unavailable workflow and offers read-only status or diagnostics instead of substituting a weaker write path
- **AND** archive remains available through the same task gate and CLI operation when authorized

### Requirement: OpenSpec authoring and apply use current evidence

Generated instructions SHALL refresh CLI state when it controls readiness, scope or a safe write location, not merely to confirm a successful direct edit. Planning SHALL check real target containment and obtain approval before revising schema-discovered files. Apply SHALL stop while blocked and mark tasks at the CLI's source paths and lines. Chat summaries SHALL follow the plain-prose rule without imposing it on diagram or artifact syntax.

#### Scenario: A dependency is ready after an artifact write

- **WHEN** planning creates an artifact and the next artifact's readiness depends on current CLI state
- **THEN** planning refreshes status and reuses dependencies already in context unless they may have changed outside the workflow

#### Scenario: An apply task location changes externally

- **WHEN** the source checkbox no longer matches the task at its expected location
- **THEN** apply refreshes the task location before editing
- **AND** it does not rerun apply instructions merely to confirm a successful checkbox write

### Requirement: OpenSpec sync requires strict validation

Generated instructions for syncing OpenSpec specs SHALL validate the resulting main specs with `openspec validate --specs --strict`, preserving any selected store. A failed strict check SHALL be reported as a failed sync and SHALL NOT lead to archive. Standalone sync SHALL use schema-discovered deltas, respect an explicitly selected subset and obtain the specs rules before writing. Archive SHALL NOT call standalone sync inline.

#### Scenario: Sync produces an invalid main spec

- **WHEN** an OpenSpec workflow directs a sync and the resulting main specs fail strict validation
- **THEN** the workflow reports failure rather than treating the specs as synced or archiving the change

#### Scenario: Sync only selected deltas

- **WHEN** the user names a subset of the CLI-discovered delta paths for standalone sync
- **THEN** standalone sync uses only those paths
- **AND** it stops before writing main specs if any path is unknown or the specs rules lookup fails

### Requirement: OpenSpec skills archive completed changes through the CLI

Generated archive instructions, including router fallbacks, SHALL stop before changing artifacts when any tracked task is unchecked. They SHALL report the incomplete count without offering an override. For a completed change, they SHALL use `openspec archive` at the resolved root, preserving its selected store. They SHALL NOT replace CLI archive with a manual folder move.

#### Scenario: A selected change has an unchecked task

- **WHEN** the archive skill or router archive fallback finds an unchecked tracked task
- **THEN** it reports the count and stops without syncing specs, moving the change or offering confirmation to skip the task

#### Scenario: Archive a completed change

- **WHEN** the workflow is authorized to archive a completed change at a resolved project or store root
- **THEN** `openspec archive` applies the deltas and moves the change
- **AND** a CLI failure is reported instead of bypassed with a manual merge or folder move

### Requirement: Truthful transferred task records

The generated archive workflow SHALL require recording a transfer and its destination in `tasks.md` before archiving an OpenSpec change whose remaining tasks moved to another change or repository. It SHALL require converting transferred tasks to plain bullets rather than leaving unchecked tasks or marking unperformed work complete. The rule lives in the archive workflow, because only archiving needs it.

#### Scenario: Archive transferred work

- **WHEN** remaining tasks moved to another change or repository
- **THEN** the archive workflow directs the agent to record the transfer and destination in `tasks.md` before archiving
- **AND** transferred tasks become plain bullets without claiming completion

#### Scenario: Observe installed archive guidance

- **WHEN** a fresh OMP session loads the archive workflow from the manager-installed personal plugin
- **THEN** the workflow includes the transfer-record and plain-bullet instruction
- **AND** `bun run check:openspec-adapters` fails when the generated workflow lacks it

### Requirement: Project lifecycle actions are not part of installed workflows

Installed OpenSpec skills SHALL NOT execute project-configured lifecycle actions for create, apply or archive. Lifecycle metadata SHALL NOT change the workflow's authorization, scope or completion checks. The skills MAY use CLI-supplied project context and operation guidance, and answer explicit requests to inspect configured actions using read-only commands.

#### Scenario: A project configures actions for a workflow

- **WHEN** the selected project or store returns lifecycle actions in creation, apply or archive instructions
- **THEN** the installed workflow proceeds without running either automatic or suggested actions
- **AND** it keeps the requested scope and existing approval and completion checks

#### Scenario: A project supplies invalid lifecycle metadata

- **WHEN** a supported instruction lookup returns valid workflow inputs together with a lifecycle configuration error
- **THEN** the installed workflow does not treat the lifecycle error as a failure of root selection, apply readiness or archive completion

#### Scenario: Inspect configured actions

- **WHEN** someone explicitly asks which lifecycle actions are configured
- **THEN** OpenSpec help may inspect the selected project's or store's action list without running an action or changing its configuration

### Requirement: Creation instructions supply project context

Before scaffolding, proposal and authorized explore capture SHALL obtain project context and confirm root selection using the selected root's read-only creation instructions. They SHALL preserve the selected store and stop on an unresolved root. Project context SHALL constrain planning without changing what the workflow is authorized to do.

#### Scenario: Capture a new change in a registered store

- **WHEN** someone asks to create a change in a selected store
- **THEN** the workflow reads creation instructions with that store's flags and checks the resolved root before scaffolding
- **AND** it applies the returned project context without writing outside the approved planning scope

### Requirement: Artifacts change with the code

The generated apply workflow SHALL direct agents to update the proposal, design, specs or tasks in the same change as the code when implementation or live data shows them wrong, and to name the evidence. It SHALL pause for the user only when the correction changes the requested outcome or a choice the user made, because artifacts record the current understanding of the system, as tests do.

#### Scenario: Implementation contradicts the design

- **WHEN** an agent implementing a change finds that live data defeats a design choice and a correction keeps the requested outcome
- **THEN** the apply workflow directs it to change the design and spec together with the code and to name the evidence
- **AND** it continues without asking

#### Scenario: The correction changes an approved choice

- **WHEN** the correction would change what the user asked for or a choice the user made
- **THEN** the apply workflow directs the agent to show the evidence and the proposed change and to ask
