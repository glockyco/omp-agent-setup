## MODIFIED Requirements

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

### Requirement: OpenSpec sync requires strict validation

Generated instructions for syncing OpenSpec specs SHALL validate the resulting main specs with `openspec validate --specs --strict`, preserving any selected store. A failed strict check SHALL be reported as a failed sync and SHALL NOT lead to archive. Standalone sync SHALL use schema-discovered deltas, respect an explicitly selected subset and obtain the specs rules before writing. Archive SHALL NOT call standalone sync inline.

#### Scenario: Sync produces an invalid main spec

- **WHEN** an OpenSpec workflow directs a sync and the resulting main specs fail strict validation
- **THEN** the workflow reports failure rather than treating the specs as synced or archiving the change

#### Scenario: Sync only selected deltas

- **WHEN** the user names a subset of the CLI-discovered delta paths for standalone sync
- **THEN** standalone sync uses only those paths
- **AND** it stops before writing main specs if any path is unknown or the specs rules lookup fails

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

## ADDED Requirements

### Requirement: OpenSpec authoring and apply use current evidence

Generated instructions SHALL refresh CLI state when it controls readiness, scope or a safe write location, not merely to confirm a successful direct edit. Planning SHALL check real target containment and obtain approval before revising schema-discovered files. Apply SHALL stop while blocked and mark tasks at the CLI's source paths and lines. Chat summaries SHALL follow the plain-prose rule without imposing it on diagram or artifact syntax.

#### Scenario: A dependency is ready after an artifact write

- **WHEN** planning creates an artifact and the next artifact's readiness depends on current CLI state
- **THEN** planning refreshes status and reuses dependencies already in context unless they may have changed outside the workflow

#### Scenario: An apply task location changes externally

- **WHEN** the source checkbox no longer matches the task at its expected location
- **THEN** apply refreshes the task location before editing
- **AND** it does not rerun apply instructions merely to confirm a successful checkbox write
