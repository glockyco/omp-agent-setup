## ADDED Requirements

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

Generated OpenSpec skills and references SHALL NOT offer or direct project initialization. If no OpenSpec root can be resolved, the workflow SHALL NOT create one or write OpenSpec artifacts as a side effect. Existing registered store selection SHALL remain available.

#### Scenario: Explicit workflow invoked without a root

- **WHEN** someone invokes an OpenSpec skill in a consumer with no root or declared store
- **THEN** the workflow stops before writing and does not offer to run `openspec init`
- **AND** it can use a registered store that is explicitly selected

#### Scenario: OpenSpec is selected automatically without a root

- **WHEN** a skill is selected automatically and there is no OpenSpec root
- **THEN** it continues without OpenSpec and does not initialize the project

### Requirement: OpenSpec skills archive completed changes through the CLI

Generated archive instructions, including router fallbacks, SHALL stop before changing artifacts when any tracked task is unchecked. They SHALL report the incomplete count without offering an override. For a completed change, they SHALL use `openspec archive` at the resolved root, preserving its selected store. They SHALL NOT replace CLI archive with a manual folder move.

#### Scenario: A selected change has an unchecked task

- **WHEN** the archive skill or router archive fallback finds an unchecked tracked task
- **THEN** it reports the count and stops without syncing specs, moving the change or offering confirmation to skip the task

#### Scenario: Archive a completed change

- **WHEN** the workflow is authorized to archive a completed change at a resolved project or store root
- **THEN** `openspec archive` applies the deltas and moves the change
- **AND** a CLI failure is reported instead of bypassed with a manual merge or folder move

### Requirement: OpenSpec sync requires strict validation

Generated instructions for syncing OpenSpec specs SHALL validate the resulting main specs with `openspec validate --specs --strict`, preserving any selected store. A failed strict check SHALL be reported as a failed sync and SHALL NOT lead to archive.

#### Scenario: Sync produces an invalid main spec

- **WHEN** an OpenSpec workflow or router reference directs a sync and the resulting main specs fail strict validation
- **THEN** the workflow reports failure rather than treating the specs as synced or archiving the change

### Requirement: OpenSpec routing uses the same generated workflow

The plugin SHALL ship the generated `openspec` router and its reference files under the same generation and policy checks as its workflow skills. The router MAY be omitted only if a conflict with those policies cannot be repaired by the generator's fixes.

#### Scenario: Invoke the shipped router

- **WHEN** OpenSpec 2.2.0's generated router is loaded with the workflow skills
- **THEN** `/skill:openspec` loads the installed router and its referenced files resolve from the same installed skill tree
- **AND** routing and fallback instructions obey the same invocation, initialization, archive and sync rules as the workflow skills

## MODIFIED Requirements

### Requirement: Capability isolation

The plugin SHALL export no agents, model providers, local-model support, remote services, general-purpose mutable configuration database, or Simplified Technical English skill. The installed release SHALL contain its complete declared runtime assets without depending on the source checkout. Private mutable state SHALL be limited to the vault-access contract and SHALL remain outside the installed payload. The manager installation SHALL be the only payload load path.

#### Scenario: Inspect plugin discovery

- **WHEN** OMP loads only the manager-installed personal plugin under a disposable profile
- **THEN** every shipped always-applied rule, the remaining personal skills, the generated OpenSpec workflow skills, one commit tool, the vault tool, and the declared LSP overrides are discoverable without personal agents, model changes, or Simplified Technical English guidance
- **AND** every declared extension module loads without import or registration errors

#### Scenario: Commands resolve from the payload

- **WHEN** OMP loads only the manager-installed personal plugin under a disposable profile with no project overrides
- **THEN** the OpenSpec workflow is invocable as skills, not as generated slash commands
- **AND** skill assets resolve from the installed release rather than a source checkout

#### Scenario: LSP overrides still apply

- **WHEN** upstream OMP starts after user-scoped installation of `personal@glockyco`
- **AND** a project matches an overridden server's root markers
- **AND** that server's binary resolves
- **THEN** the override is in effect without `--plugin-dir` or a user-owned copy of the override file
- **AND** extension modules load without a second explicit plugin root, extension load, wrapper or copied workflow assets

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

### Requirement: Generated adapter freshness

Native Linux and Windows CI SHALL compare the transformed skills and support files byte for byte with output from the centrally pinned npm generator, without Nix or checkout mutation. Adapter changes SHALL fail the release gate until reviewed and committed. The sync command SHALL be the sole writer. Consumers SHALL NOT use adapter freshness as artifact validation.

#### Scenario: OpenSpec changes generated instructions

- **WHEN** the pinned OpenSpec package and repository transform would rewrite a generated skill or reference file in the payload
- **THEN** the release gate fails and identifies the generated adapter drift

#### Scenario: Payload is current

- **WHEN** the pinned generator and transform reproduce the payload exactly
- **THEN** the release gate passes and the working tree is unchanged

#### Scenario: A generated adapter is missing from the payload

- **WHEN** the payload lacks a skill or reference file the generator produces
- **THEN** the release gate fails

#### Scenario: Native Windows adapter check

- **WHEN** the native Windows contributor or runner checks adapter freshness with the pinned generator
- **THEN** a disposable project root reproduces and compares all generated skills and their support files without Nix or WSL
- **AND** extra or missing generated files and a remaining commands directory fail

### Requirement: Development payload separation

Development tools and repository tests SHALL remain outside the manager-installed runtime plugin payload. The payload SHALL include the generated OpenSpec skills and their support files, because consuming repositories rely on it for the workflow. Only the generator SHALL write those files. Repository formatting SHALL NOT rewrite them, so byte-for-byte freshness checks remain meaningful.

#### Scenario: Inspect the default package

- **WHEN** a personal marketplace release is installed into a disposable OMP profile
- **THEN** its cached plugin tree contains the declared runtime plugin tree including generated OpenSpec skills and their support files
- **AND** excludes repository-only update automation, development tools, and repository tests

#### Scenario: Formatter runs over the repository

- **WHEN** the repository's formatter runs across tracked files
- **THEN** it does not modify the generated payload

### Requirement: Isolated complete release verification

The release gate SHALL validate the catalog and demonstrate install, complete runtime discovery and upgrade under isolated temporary profiles on Linux, macOS and native Windows. It SHALL use no provider credentials or model requests, leave real OMP state unchanged and clean its owned state. All platforms SHALL retain positive and negative capability/upgrade controls, using a verified official binary selected by one reviewed tag and six-digest pin.

#### Scenario: Observe the complete installed surface

- **WHEN** the gate verifies a candidate release from its installed cache
- **THEN** it observes every extension factory, the commit and vault tools, every skill and support asset, always-applied policy and every LSP override
- **AND** a list or doctor result alone does not satisfy runtime verification
- **AND** deterministic executable probes prove configuration selection, not real language-server protocol or native-browser acceptance
- **AND** no platform skips a positive or negative capability/upgrade control because its Unix process or terminal fixture is unavailable

#### Scenario: Provision an isolated official runtime

- **WHEN** setup provisions the selected release gate runtime
- **THEN** it downloads only the host asset from its fixed release URL, verifies the pinned digest before execution and uses the absolute executable
- **AND** setup does not fetch release metadata, require a GitHub token, run a PATH/registry-changing installer, or depend on Nix or a contributor's OMP
- **AND** partial setup removes everything it created and final CI cleanup runs after successful setup even if later gates fail
- **AND** Windows home, application-data and temporary roots remain isolated

#### Scenario: Complete marketplace release is tested

- **WHEN** the gate installs the candidate catalog into a disposable profile
- **THEN** it observes all declared runtime capabilities from that installed release and no OpenSpec workflow command or alias
- **AND** Marksman remains unselected when both Marksman and Markdown Oxide executable probes are available with matching root markers
- **AND** real user OMP state is unchanged and temporary profiles are removed

#### Scenario: Catalog omits the LSP delivery field

- **WHEN** an otherwise valid candidate catalog no longer delivers the personal LSP overrides
- **THEN** the release gate fails on the lost override or active Marksman rather than accepting successful installation

#### Scenario: Capability registration is lost

- **WHEN** a candidate loses a declared extension, skill, rule, or required skill support asset
- **THEN** the release gate fails and identifies the missing capability or asset

#### Scenario: Native Windows complete gate

- **WHEN** CI runs the selected official OMP binary and candidate personal release on Windows
- **THEN** actual installation, fresh capability discovery, terminal-observed LSP selection, installed-cache behavior tests, damaged-candidate controls, and upgrade/state preservation execute without WSL or Nix
- **AND** temporary HOME, USERPROFILE, APPDATA, LOCALAPPDATA, and temp roots contain the test's state and are cleaned afterward

#### Scenario: Scratch lies beneath an already configured ancestor

- **WHEN** the gate's scratch directory is nested beneath a directory with its own `.omp` registry
- **THEN** candidate projects and working directories remain beneath the redirected fake HOME so ancestor discovery stops before that foreign registry
- **AND** native version probes execute from the redirected home, the pre-install manager list is empty, and every installed or discovered plugin path belongs to the gate's scratch root
- **AND** no extra configuration marker or environment override is needed and real user plugin state remains unchanged

#### Scenario: Owned scratch has a filesystem alias

- **WHEN** Windows TEMP uses an NTFS short name or a scratch directory is addressed through a symlink or Windows junction
- **THEN** owned profile roots are canonicalized through filesystem realpath before deriving redirected home, work, release and state paths
- **AND** actual cwd matches the redirected home boundary and the real manager discovers the installed candidate exactly once without output deduplication
- **AND** fixture ownership assertions use native filesystem canonical identities rather than raw TEMP spellings, retaining strict containment and case independence
- **AND** failed canonicalization remains visible and partial setup cleans its owned state

#### Scenario: ConPTY output has already drained

- **WHEN** the owned native tree has stopped and its ConPTY reader has already completed
- **THEN** cleanup closes its sockets and terminal handles without cancelling nonexistent I/O
- **AND** cancellation errors on a still-live reader and a reader that cannot join within its bound remain visible failures

#### Scenario: Runtime provisioning uses reviewed platform digests

- **WHEN** the native release gate provisions its selected OMP binary
- **THEN** it reads the tag and host digest from the reviewed six-platform pin and downloads only the fixed asset URL, without a release-metadata request or authentication token
- **AND** a missing or malformed digest fails before download, and a checksum mismatch fails before execution
- **AND** failed setup removes all owned partial state without requiring a success-only final-cleanup step

#### Scenario: Asset stream fails during setup

- **WHEN** the selected asset body is initially errored or fails after delivering binary bytes
- **THEN** setup reports the original stream failure, closes its owned binary handle, and removes every partial binary and disposable profile
- **AND** it does not hang in a stream adapter or attempt to execute the incomplete asset

#### Scenario: A delayed fixture case cannot corrupt another case

- **WHEN** a native launcher fixture is delayed or fails after another case has completed
- **THEN** its owned scratch and captured environment/request/provision inputs remain independent, and it cannot remove or change the other case's profile, executable identity, or evidence log
- **AND** compiled executable fixtures are prepared once per test file and reused through per-case hardlinks with explicit 30 s case bounds

#### Scenario: Isolated gate fails during a terminal probe

- **WHEN** a capability or terminal observation fails or times out on any supported host
- **THEN** the gate reports the failed capability and releases its owned terminal, subprocess tree, and disposable state
- **AND** it does not declare that scenario skipped or leave a real user-profile installation

## REMOVED Requirements

### Requirement: Workflow commands register once

**Reason**: The six workflow commands duplicate skills and OpenSpec no longer generates commands.

**Migration**: Invoke the corresponding installed workflow with `/skill:<name>` or ask the router with `/skill:openspec`. The manager-only LSP and extension delivery guarantees remain under Capability isolation.
