# personal-omp-plugin Specification

## Purpose
Define the versioned personal OMP capability bundle that OMP's plugin manager installs from the `glockyco` marketplace without mutating unrelated OMP-owned state.

## Requirements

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

### Requirement: Runtime independence

Loading the installed release SHALL NOT require a global Bun, npm, Python, .NET, or Homebrew installation. OMP's own runtime SHALL load the declared modules without plugin dependency installation. External capability executables SHALL remain host-owned prerequisites, not installers or aliases shipped by the plugin.

#### Scenario: Load from an isolated environment

- **WHEN** OMP starts with the manager-installed release and a restricted executable path
- **THEN** plugin discovery succeeds and performs no dependency installation

#### Scenario: Optional server executable is absent

- **WHEN** a project matches Roslyn's declared root markers but `Microsoft.CodeAnalysis.LanguageServer` does not resolve
- **THEN** the personal Roslyn definition is not selected and no Roslyn startup is attempted
- **AND** the plugin does not install or substitute a language server

### Requirement: Short personal policy

The plugin SHALL keep always-applied rules short and point to the owner of each procedure. The personal policy SHALL retain verified checkpoints and pair the task-owned staging and explicit push guards with their only exception, the private notes vault backup after every vault change as directed by the notes skill. It SHALL retain host-native interface verification, website logout checks, durable storage and open todos when replacing the todo list.

#### Scenario: Read global policy

- **WHEN** OMP loads the plugin rules
- **THEN** the personal policy does not route technical or scientific writing to an STE skill
- **AND** it requires a commit after each coherent, verified unit of multi-step work
- **AND** it points to the commit policy for structured transport and causal bodies
- **AND** the documentation and plain-prose rules retain their distinct guidance

#### Scenario: Back up a private vault edit

- **WHEN** work changes the private notes vault
- **THEN** the personal policy directs a backup after the change under the notes skill's staging and push conditions
- **AND** the policy permits no other exception to task-owned staging or asking before a push

#### Scenario: Preserve lasting work

- **WHEN** a fresh session loads the manager-installed personal plugin
- **THEN** its personal policy directs work that should outlive the session into its repository, the notes vault or a synced documents folder
- **AND** it forbids storing that work in temporary directories because the system deletes files there

#### Scenario: Verify website logout

- **WHEN** the agent logs out of a website
- **THEN** the policy directs it to reopen the site and confirm that the login page appears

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

### Requirement: Archived change completeness

The repository SHALL reject an archived OpenSpec change that contains an incomplete task. Strict validation SHALL also retain scenario and task-numbering checks for active contracts.

#### Scenario: An incomplete change is archived

- **WHEN** an archived change contains an unchecked task
- **THEN** the plugin release gate fails

### Requirement: Development payload separation

Development tools and repository tests SHALL remain outside the manager-installed runtime plugin payload. The payload SHALL include the generated OpenSpec skills and their support files, because consuming repositories rely on it for the workflow. Only the generator SHALL write those files. Repository formatting SHALL NOT rewrite them, so byte-for-byte freshness checks remain meaningful.

#### Scenario: Inspect the default package

- **WHEN** a personal marketplace release is installed into a disposable OMP profile
- **THEN** its cached plugin tree contains the declared runtime plugin tree including generated OpenSpec skills and their support files
- **AND** excludes repository-only update automation, development tools, and repository tests

#### Scenario: Formatter runs over the repository

- **WHEN** the repository's formatter runs across tracked files
- **THEN** it does not modify the generated payload

### Requirement: Single primary Markdown server

The personal plugin SHALL disable OMP's built-in Marksman definition and SHALL define Markdown Oxide as the only primary server for Markdown files. The plugin SHALL contain configuration only and SHALL NOT install either executable or provide a Marksman alias or fallback.

#### Scenario: Open a Markdown project

- **WHEN** OMP loads the plugin, `markdown-oxide` resolves, and a project matches the declared Markdown root markers
- **THEN** Markdown Oxide starts for `.md` and `.markdown` files
- **AND** diagnostics, definition, references, and rename are available
- **AND** Marksman does not start

#### Scenario: Marksman is also available

- **WHEN** both `markdown-oxide` and `marksman` resolve on `PATH`
- **THEN** the disabled Marksman definition remains inactive
- **AND** Markdown Oxide remains the only primary Markdown server

#### Scenario: Markdown Oxide is missing

- **WHEN** the `markdown-oxide` executable does not resolve
- **THEN** the plugin does not fall back to Marksman
- **AND** it does not install a language server

### Requirement: Native marketplace delivery

The repository SHALL publish marketplace `glockyco` with plugin `personal` and runtime identity `personal@glockyco`. Its catalog SHALL identify a self-contained plugin payload, an explicit semantic release version, and an LSP configuration contained within that payload. The payload SHALL declare every runtime extension module through its OMP package manifest.

#### Scenario: Document native installation and upgrade

- **WHEN** a maintainer follows the documented runtime delivery procedure
- **THEN** installation uses `omp plugin marketplace add glockyco/omp-agent-setup` followed by `omp plugin install --scope user personal@glockyco`
- **AND** upgrade uses `omp plugin marketplace update glockyco` followed by `omp plugin upgrade --scope user personal@glockyco` and a fresh OMP session
- **AND** runtime publication neither requires nor exposes a Nix plugin package output, while independent shared OpenSpec validation remains available

#### Scenario: Install the published personal plugin

- **WHEN** the documented user-scoped marketplace installation runs in a fresh OMP profile
- **THEN** OMP lists one enabled personal marketplace release at the advertised version
- **AND** its payload resolves from the plugin manager's installed cache, not a mutable repository checkout

#### Scenario: Consume shared OpenSpec validation

- **WHEN** a Nix repository consumes `lib.openspecCheck` from this repository
- **THEN** it can continue strict and archive-completeness validation through that independently pinned interface
- **AND** runtime plugin installation does not depend on that Nix input or a default plugin package

### Requirement: Isolated complete release verification

The release gate SHALL validate the catalog and demonstrate install, complete runtime discovery and upgrade under isolated temporary profiles on Linux, macOS and native Windows. It SHALL use no provider credentials or model requests, leave real OMP state unchanged and clean its owned state. All platforms SHALL retain positive and negative capability and upgrade controls, using a verified official binary selected by one reviewed tag and six-digest pin aligned with the host runtime.

#### Scenario: Observe the complete installed surface

- **WHEN** the gate verifies a candidate release from its installed cache
- **THEN** it observes the tools through OMP's live registry and verifies discovery of the skills, always-applied rules, MCP capabilities and LSP overrides
- **AND** skill and rule expectations come from the reference payload, not a second inventory or copied policy prose
- **AND** a plugin list or doctor result alone does not satisfy runtime verification
- **AND** deterministic executable probes prove configuration selection, not real language-server protocol or native-browser acceptance
- **AND** no platform skips a positive or negative capability or upgrade control because its Unix process or terminal fixture is unavailable

#### Scenario: Confirm installed payload parity

- **WHEN** the manager copies the payload into its cache
- **THEN** the gate compares the installed files to the source by path and bytes, and verifies readability and applicable executable permissions
- **AND** the native suite verifies the same Bun behavior once, without rerunning it against the verified copy
- **AND** Python behaviors that rely on the install location or its process environment still run from the installed cache

#### Scenario: Provision an isolated official runtime

- **WHEN** setup provisions the selected release gate runtime
- **THEN** it downloads only the host asset from its fixed release URL, verifies the pinned digest before execution and uses the absolute executable
- **AND** setup does not fetch release metadata, require a GitHub token, run a PATH or registry-changing installer, or depend on Nix or a contributor's OMP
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
- **THEN** actual installation, fresh capability discovery, terminal-observed LSP selection, installed-cache Python behavior tests, damaged-candidate controls, and upgrade and state preservation execute without WSL or Nix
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
- **THEN** its owned scratch and captured environment, request and provision inputs remain independent, and it cannot remove or change the other case's profile, executable identity, or evidence log
- **AND** compiled executable fixtures are prepared once per test file and reused through per-case hardlinks with explicit 30 s case bounds

#### Scenario: Isolated gate fails during a terminal probe

- **WHEN** a capability or terminal observation fails or times out on any supported host
- **THEN** the gate reports the failed capability and releases its owned terminal, subprocess tree, and disposable state
- **AND** it does not declare that scenario skipped or leave a real user-profile installation

### Requirement: Plain prose rule

The plugin SHALL ship an always-applied plain-prose rule, separate from the personal policy, for documentation, comments, docstrings, notebooks, commit messages, draft correspondence, review cards and chat. It SHALL ask for what the reader needs, in the reader's words, without filler or hedging, and SHALL exclude semicolons between clauses, typographic quotes, em and en dashes, ellipses, arrows, section signs, bold lead-ins and slogans.

#### Scenario: Load the rule

- **WHEN** OMP starts with the manager-installed personal plugin
- **THEN** the system prompt carries the plain-prose rule beside the personal policy

#### Scenario: Explain a setting to a player

- **WHEN** an agent writes help text for a setting in a game mod
- **THEN** the rule directs it to say what the setting does for the player in the words players use
- **AND** to leave out cases the player does not need, such as a broken weapon slot

#### Scenario: Revise a draft reply or review card

- **WHEN** an agent drafts a reply or opens a new review round
- **THEN** the draft gives the recipient only the current request or choice, the context they need and what they can do next
- **AND** it does not retell earlier rounds

### Requirement: Prose rule exemptions

The plain-prose rule SHALL leave the punctuation of code, grammars, quotations, and manuscripts such as papers and theses unchanged. It SHALL NOT route writing to a skill or prescribe a controlled language.

#### Scenario: Read the exemptions

- **WHEN** OMP loads the plugin rules
- **THEN** the plain-prose rule names code, grammars, quotations and manuscripts as exempt
- **AND** it routes no writing task to a skill

### Requirement: Documentation rule

The plugin SHALL ship a separate always-applied rule for repository documentation, including READMEs, guides, runbooks and agent instructions. Documentation SHALL describe the current state, refer facts to their source and keep evidence, history and longer rationale in change records. Finished one-time procedures SHALL be deleted. Plans changing documentation SHALL name reader needs rather than content to copy. The rule SHALL defer to the vault's own conventions for vault notes.

#### Scenario: Load the rule

- **WHEN** OMP starts with the manager-installed personal plugin
- **THEN** the system prompt carries the documentation rule beside the personal policy and the plain-prose rule
- **AND** documentation addresses its reader and agent instructions say what needs approval

#### Scenario: Edit a vault note

- **WHEN** an agent records a reversed decision in a note of the notes vault
- **THEN** the documentation rule defers to the vault's conventions rather than deciding what belongs in the note

#### Scenario: Introduce a repository

- **WHEN** an agent writes the opening of a README for a plugin that serves one person's vault
- **THEN** the rule directs it to say what the plugin does and for which vault

#### Scenario: Rewrite a README

- **WHEN** an agent rewrites a README that mixes setup with release procedures and internals
- **THEN** the rule directs it to explain the project, setup and use and link to the rest rather than repeat it

### Requirement: Native repository hooks

Development and hooks SHALL use the pinned native toolchain without Nix. Hooks SHALL use installed tools and retain staged formatting, type checks, commit-message validation, frozen installation and `check:local`. When selected, Linux and Windows CI SHALL run both test sets with the unchanged full-suite coverage floor. Hosted artifact-only validation SHALL run in the reusable OpenSpec workflow.

#### Scenario: Commit from a native Windows client

- **WHEN** a native Windows Git client invokes the installed repository hooks after documented setup
- **THEN** formatting and type checks and commit-message validation run without a Nix shell or WSL
- **AND** a failed applicable hook prevents the Git operation
- **AND** pre-push covers toolchain, lint, types, dead code, release version, deterministic unit tests, adapter freshness and strict artifact validation

#### Scenario: Native Bun has no optional executable alias

- **WHEN** the installed pinned Bun is available as `bun.exe` or `bun` without a separate `bunx` alias
- **THEN** hook installation and npm-bin hook commands use Bun's built-in `x --no-install` subcommand without fetching a tool or adding a host alias
- **AND** real commit-message validation remains authoritative and missing required native tools stay visible failures

#### Scenario: Push runs from a Git hook environment

- **WHEN** the pre-push hook inherits Git's repository-local environment variables
- **THEN** its native child receives the correctly sanitized environment and runs frozen installation plus the fast local gate, without network audit or installed-release download and terminal checks
- **AND** sanitization does not depend on POSIX shell substitution or mutate the parent environment
- **AND** both CI hosts run the native gate, including toolchain, audit and installed-release checks, when path classification selects native CI
- **AND** the local unit selector excludes real OpenSpec, commitlint, lefthook and Git command fixtures and compiled executable launchers, which still run in native CI
- **AND** real external-toolchain and process-lifecycle integration tests retain explicit 30 s case budgets

#### Scenario: A loaded native workstation pushes a change

- **WHEN** the standard-user host has an endpoint scanner or other live sessions affecting external-toolchain timing
- **THEN** pre-push runs the deterministic unit set without executing real-toolchain integration fixtures
- **AND** Linux and Windows CI exercise every integration fixture with explicit 30 s case budgets and unchanged complete-suite coverage when path classification selects native CI

### Requirement: Notes vault skills

The plugin SHALL ship `notes` and `weekly-review` for the Obsidian vault `notes`. The notes skill SHALL require reading the vault conventions before edits, explain how to reach and safely back up the vault, and link Workbench's README agent section. Weekly review SHALL point to the vault checklist and the notes skill's backup procedure. Neither skill SHALL restate vault conventions or the review checklist.

#### Scenario: Discover the skills

- **WHEN** OMP starts with the manager-installed personal plugin in any working directory
- **THEN** the `notes` and `weekly-review` skills are discoverable

#### Scenario: Change a convention

- **WHEN** a convention changes in the vault's conventions note
- **THEN** agents follow the changed convention without a plugin release

#### Scenario: Read the review model

- **WHEN** a review needs data from Workbench
- **THEN** the notes skill directs the agent to Workbench's README agent section and the review skill defers to the checklist for the review steps
- **AND** neither skill sends the agent to Portfolio or Look ahead

#### Scenario: Repository-native status question

- **WHEN** someone asks about repository status without referring to the vault or an item handoff
- **THEN** the `notes` skill does not claim that request by itself

#### Scenario: Reuse the backup procedure

- **WHEN** weekly review or another workflow such as booking needs to back up changes to notes
- **THEN** it can link to one stable procedure in the notes skill without copying the procedure

### Requirement: Project handoff rule

An always-applied rule SHALL direct agents to read an item's handoff before work. Workbench automatically links a repository only when exactly one item matches. The main session SHALL link through Workbench when needed. Subagents SHALL ask it to link. The rule SHALL defer to vault conventions for items, including events, and the notes skill for access and backup without naming a vault search mechanism or repeating the tool schema.

#### Scenario: Start a repository session

- **WHEN** OMP starts with the installed personal plugin before the notes skill is loaded
- **THEN** the system prompt contains the Project handoff rule
- **AND** the main session uses the existing link and returned handoff when its repository uniquely matches an item
- **AND** it reads the item note found through its repository URL when Workbench is unavailable

#### Scenario: Work moves to another item

- **WHEN** work moves from one item to another
- **THEN** the main session links the new item after any required update of the old handoff
- **AND** a subagent requests the link instead of attempting it

#### Scenario: The vault is reached in another way

- **WHEN** the way to search the vault changes or one route stops working
- **THEN** the rule needs no change because it points to the notes skill for reaching the vault

#### Scenario: More than one item lists a repository

- **WHEN** two or more items list the same repository
- **THEN** the rule does not assume Workbench already linked the session
- **AND** the main session identifies the intended item before linking and reads its handoff

### Requirement: Handoff line and the places of its facts

Before switching items or ending work that changed the item, the main session SHALL rewrite its `Resume here:` line if its handoff changed and the task permits a vault edit. Read-only work and delegated sessions SHALL NOT write the handoff. Pausing an active item for review SHALL NOT count as ending work. The rule SHALL defer to Item notes in `Conventions.md` for what the line holds and where to put facts it leaves out.

#### Scenario: Finish work with a matching note

- **WHEN** the main session finishes work that changed an item's handoff and the task allows a vault edit
- **THEN** it updates `Resume here:` and follows the notes skill to edit and back up the vault

#### Scenario: Finish a read-only audit

- **WHEN** the main session finishes a read-only audit of a linked project
- **THEN** it reports relevant next steps without editing the handoff

#### Scenario: Return delegated findings

- **WHEN** a subagent finishes a delegated slice
- **THEN** it reports its changes or next steps to the main session rather than editing the handoff

#### Scenario: Pause for review

- **WHEN** a main session opens a review and pauses work on the same item pending an answer
- **THEN** the pause alone does not trigger a handoff rewrite

#### Scenario: The old line carries another session's work

- **WHEN** the old line holds facts that another session wrote
- **THEN** the main session follows Item notes in `Conventions.md` when deciding where facts it leaves out belong

#### Scenario: The vault changes its item note conventions

- **WHEN** `Conventions.md` changes how an item note resumes work or places facts
- **THEN** the handoff rule directs the agent to those conventions without retaining a competing copy

#### Scenario: Switch from a worked item

- **WHEN** the main session is about to link another item after authorized work changes the current item's handoff
- **THEN** it updates the current item's handoff before switching

### Requirement: Handoff without a matching note

Agents SHALL skip the handoff when no vault note matches the work. A search that fails or cannot run SHALL NOT count as no note.

#### Scenario: Work without a matching note

- **WHEN** no note exists for the work
- **THEN** the rule directs the agent to skip both reading and updating the handoff

#### Scenario: The search for the note fails

- **WHEN** the agent cannot search the vault, or its search returns nothing although the vault holds item notes
- **THEN** the rule directs the agent to reach the vault another way or to say that the handoff could not be read
- **AND** not to skip the handoff as if no note existed

### Requirement: Persona trials skill

The plugin SHALL ship `persona-trials` for requested trials and changes to what people must do, not copyedits that preserve the action. The skill SHALL distinguish reading and real trials, account for ambient setup, protect shared state and require independent confirmation. Applicable real trials SHALL run on the intended version in private before approval, or before publishing when no approval is needed.

#### Scenario: Discover the skill

- **WHEN** OMP starts with the manager-installed personal plugin in any working directory
- **THEN** the `persona-trials` skill is discoverable

#### Scenario: Plan a trial

- **WHEN** an agent plans persona trials for install instructions, a website, a research artifact or a document
- **THEN** the skill says what each agent can see, how to set an unbiased persona and what to confirm independently

#### Scenario: A new install step changes the required action

- **WHEN** a comparison candidate adds a required install step
- **THEN** the agent trials the intended instructions in private before asking for approval
- **AND** the trial findings inform the comparison but do not select a choice

#### Scenario: Report trial results in research

- **WHEN** persona trial results could appear in a paper, a thesis or another research report
- **THEN** the skill states that they are not evidence about real users and must not be reported as a user study

#### Scenario: Real trial needs a running application

- **WHEN** a real trial needs a long-lived process to remain available while participants act
- **THEN** the guidance starts a named service, checks readiness and shuts it down when done rather than blocking the controller in a foreground call
- **AND** the setup and teardown affect only the trial's isolated state

### Requirement: Scoped vault runtime state

The plugin SHALL keep vault profiles, approvals, cached unlock keys, `bw` data and delivery files beneath `~/.omp/vault/` only as specified by vault-access. It SHALL NOT write unrelated OMP state, store credentials in the payload, install Bitwarden, or create a second delivery owner.

#### Scenario: Load without Bitwarden

- **WHEN** the manager-installed plugin loads with no `bw` on PATH
- **THEN** all extension factories and non-vault capabilities remain discoverable
- **AND** the vault capability explains its missing host prerequisite only when used
- **AND** loading does not create a logged-in profile or prompt for credentials

#### Scenario: Installed vault capability verification

- **WHEN** the isolated release gate loads the installed candidate
- **THEN** it verifies vault tool registration from the installed cache without a real vault or provider credential
- **AND** every vault state path stays within the redirected disposable home
- **AND** absence or damage of the vault extension fails the gate

### Requirement: Compare options skill

The plugin SHALL ship `compare-options` for unsettled visible wording and design choices that materially affect what readers see, understand or do. Ordinary drafting, applying exact approved text and deterministic corrections SHALL NOT require a comparison. The skill SHALL offer a short path for small wording choices and a full path for larger ones. Game behavior claims SHALL come from observing the running game or a recording of the same build.

#### Scenario: Discover the skill

- **WHEN** OMP starts with the manager-installed personal plugin in any working directory
- **THEN** the `compare-options` skill is discoverable

#### Scenario: Word text inside other work

- **WHEN** an agent must choose materially different player-facing wording while fixing a known issue
- **THEN** it presents options with a recommendation in Plannotator before changing the version that will ship

#### Scenario: A typo has one clear fix

- **WHEN** an agent corrects a typo without changing meaning or layout
- **THEN** the skill does not require opening a comparison

#### Scenario: Full review before publication

- **WHEN** a comparison covers more than one sentence, a layout change, a visual design choice or a post about a project
- **THEN** the skill directs the agent to use the full path rather than the short wording path
- **AND** the final choice comes from the person, not a model reviewer
- **AND** the comparison shows two to four distinct options, the current version if one exists, a way to reject all options and a reasoned recommendation

### Requirement: Checked recommendations

The `compare-options` skill SHALL have the agent check every option against the project's written reader-text rules and the wording earlier answers approved, say in the comparison which rule or approved wording an option breaks and which one decides between options, and recommend the option it judges best with a reason that is true of the option.

#### Scenario: Recommend a heading

- **WHEN** an agent recommends one of several headings for a known issue and earlier answers approved headings of one pattern
- **THEN** the comparison says which headings break that pattern

### Requirement: Elements the reader needs

The `compare-options` skill SHALL have the agent ask of every element and sentence in the options whether the reader needs it on that page and what they can do with it, and offer an option without an element the reader may not need.

#### Scenario: Question an added element

- **WHEN** a comparison covers an element that an agent or a model reviewer added, such as a line in a link preview
- **THEN** the options include leaving it out

### Requirement: Open decisions named in chat

The `compare-options` skill SHALL have the agent name the open decision, its options and the recommendation in chat beside the comparison's link.

#### Scenario: Wait for an answer

- **WHEN** a comparison is open for a person
- **THEN** the agent's message names the decision, the options and the recommendation besides the link

### Requirement: References written by people

For full comparisons, the skill SHALL model wording on relevant references people wrote and use the actual product as a visual reference when applicable. It SHALL take only structure from examples whose wording agents wrote and show only references that answer the decision's question.

#### Scenario: Draft a page another project has

- **WHEN** an agent drafts a site's About page and another project has a version written by agents
- **THEN** the skill directs it to take that page's structure and model the wording on pages people wrote

### Requirement: Options shown in place

The skill SHALL keep a comparison to what its decision needs. Full comparisons of layout or visuals SHALL show each option in place at matching relevant widths, including phone and layout-changing widths for responsive pages. The agent SHALL inspect each screenshot before showing it and verify the chosen option in its actual host after applying it. When appearance does not affect a text-only choice, it SHALL present the excerpts in context without requiring screenshots.

#### Scenario: Stray line break

- **WHEN** a screenshot shows a line that wraps although the layout has room for it
- **THEN** the skill directs the agent to fix or point out the break before it opens the comparison

#### Scenario: A layout that changes with the width

- **WHEN** a full comparison's layout changes between a desktop and a phone width
- **THEN** the skill directs the agent to show screenshots at a phone width and at each width where the layout changes

#### Scenario: A fixed-size native panel

- **WHEN** a full comparison concerns a panel in a native app with no responsive page
- **THEN** the options are shown in that panel or a representative preview, without inventing phone breakpoints

#### Scenario: A plain text post has no visual choice

- **WHEN** a comparison is about the wording of a plain text post and not its appearance
- **THEN** the review shows each option as text in enough context to choose without screenshots

### Requirement: Composition checked before showing

The `compare-options` skill SHALL have the agent check the composition of every screenshot before showing it: repeated items share one size, edges line up with the column or panel around them, and the layout holds at each width where it changes.

#### Scenario: Repeated items of different sizes

- **WHEN** a screenshot shows cards of one kind in a row with different widths
- **THEN** the skill directs the agent to fix or point out the difference before it opens the comparison

### Requirement: Comparison decisions in the notes vault

The `compare-options` skill SHALL separate the review file from the durable decision record. Repository decisions SHALL use an applicable approved OpenSpec workflow or an existing repository record if there is no OpenSpec root. The vault SHALL hold only decisions that have no place in an item's repositories. The skill SHALL NOT invent a durable destination or treat approval as permission for unrelated writes.

#### Scenario: Record a decision

- **WHEN** a person approves wording for an OpenSpec-backed project
- **THEN** the skill directs the agent to use the applicable approved OpenSpec workflow rather than directly editing a spec based on the card alone
- **AND** it records a lasting rule with its scope, one exact example and a short reason when needed

#### Scenario: A repository has no OpenSpec root

- **WHEN** the project has a repository with an existing text rule or decision record and does not use OpenSpec
- **THEN** the skill directs the agent to update that repository record rather than putting the project decision in the vault or creating an OpenSpec root

#### Scenario: Record a decision without a repository

- **WHEN** a decision belongs to an item and has no place in its repositories
- **THEN** it belongs under Notes in that vault item as directed by its conventions

#### Scenario: No durable record is suitable

- **WHEN** no existing decision destination applies
- **THEN** the agent says so rather than creating a destination as a side effect of review

#### Scenario: An answer changes an earlier decision

- **WHEN** an answer changes a subject that an earlier record covers
- **THEN** the skill directs the agent to replace that record without options, comparison history or inferences

#### Scenario: Applying an answer raises a question

- **WHEN** applying a choice reveals a fact that materially changes it
- **THEN** the skill directs the agent to reopen the decision in Plannotator rather than changing the approved record

### Requirement: Earlier decisions as evidence

The skill SHALL have agents use relevant earlier decisions as evidence that can be wrong or out of date. Full comparisons SHALL consider relevant earlier decisions from any project. The short path SHALL check the project's written text rules and approved wording without requiring a reference search.

#### Scenario: Prepare the next decision

- **WHEN** an agent prepares a full comparison
- **THEN** the skill directs it to search the project's specs and the notes vault for earlier decisions, also from other projects, and to say what transfers and what does not

### Requirement: Rounds after a rejection

The `compare-options` skill SHALL have the agent, when an answer rejects its options, change what the answer names, look for the same problem elsewhere on the page, and keep what earlier answers approved unless the new answer changes it.

#### Scenario: One sentence rejected

- **WHEN** an answer calls one sentence of the recommended option irrelevant
- **THEN** the next round leaves that sentence out, asks the same of the page's other sentences and keeps the parts that earlier answers approved

### Requirement: Subagents return options

A subagent whose work includes an unsettled visible wording or design choice SHALL receive the `compare-options` skill path and return options without applying, committing, pushing or deploying the choice.

#### Scenario: Delegate work that includes player-facing text

- **WHEN** an agent delegates an unsettled choice for a player-facing label in a game
- **THEN** it gives the subagent the skill's path
- **AND** the subagent returns options and leaves the version that will ship unchanged

#### Scenario: Delegate visible wording outside a game

- **WHEN** an agent delegates an unsettled visible label or design choice in another project
- **THEN** it gives the subagent the skill's path
- **AND** the subagent returns options and does not commit, push or deploy them

### Requirement: Compare options rule

The plugin SHALL ship an always-applied one-line pointer to `compare-options` for unsettled visible wording and design choices. The rule SHALL keep variants in a private preview until the choice is approved. The skill SHALL own the examples, including project posts and text within other or delegated work.

#### Scenario: Load the rule

- **WHEN** OMP starts a session or subagent with the manager-installed personal plugin in any working directory
- **THEN** the system prompt carries the compare-options rule

#### Scenario: Write a gallery item

- **WHEN** an agent drafts a gallery item about a game project and its wording is an unsettled choice
- **THEN** the rule directs it to the `compare-options` skill before changing the version that will ship

#### Scenario: Write a post about another project

- **WHEN** an agent drafts a post about a non-game project and its framing is unsettled
- **THEN** the rule directs it to the `compare-options` skill before changing the version that will ship

### Requirement: Follow-up questions in Plannotator

The `compare-options` skill SHALL have the agent reopen the decision in Plannotator before applying a version that materially changes the approved choice. Earlier approved parts remain in force unless the answer changes them. Chat is permitted only under the question card fallback.

#### Scenario: A fact changes the approved option

- **WHEN** a lab run shows that the approved option's claim does not hold
- **THEN** the agent opens a new comparison in Plannotator before applying the materially changed option

### Requirement: Approved changes to the conventions note

The `notes` skill SHALL have agents propose a change to the vault's conventions note in Plannotator and make it only once approved, never as a side effect of other work. It SHALL have them describe a plugin's behavior in the plugin's README.

#### Scenario: A plugin upgrade suggests a convention

- **WHEN** an agent upgrading a plugin finds behavior it would describe in the conventions note
- **THEN** the skill directs it to describe the behavior in the plugin's README
- **AND** to propose any change to the conventions note in Plannotator before making it

### Requirement: Questions in Plannotator

The personal policy SHALL have agents ask for decisions, approvals and answers in Plannotator. One installed Markdown reference SHALL own the formats and delivery independently of visual comparison. Decision and approval cards SHALL name a recommendation when evidence supports one. Open-ended cards SHALL NOT invent options or a recommendation. Opening a card or receiving comments SHALL NOT grant approval. Chat is allowed only when Plannotator cannot open, naming the file.

#### Scenario: A decision comes up during work

- **WHEN** an agent needs approval for a specific action
- **THEN** the card names the action, lets the recipient decline and requires an explicit answer before the action

#### Scenario: A missing fact blocks a workflow

- **WHEN** an agent must ask for a fact and cannot infer its answer from the source
- **THEN** it can use an open-ended card from the installed reference without loading the comparison skill or choosing a recommendation

### Requirement: Checks after a push

The personal policy SHALL have agents wait for the checks of a push and fix or report a failure when checks exist. A push to the private notes backup with no checks SHALL NOT require waiting for a check that does not exist.

#### Scenario: A pushed branch fails its checks

- **WHEN** an agent has pushed and a check fails
- **THEN** the personal policy directs it to fix the failure or report it

#### Scenario: The notes backup runs no checks

- **WHEN** the private notes backup receives a push and has no checks
- **THEN** the agent does not wait for a check

### Requirement: Notes hold current decisions

The `notes` skill SHALL direct agents to write notes as `Conventions.md` says rather than duplicate its rules for dates, decision makers or editing.

#### Scenario: A decision recorded in an item's Notes changes

- **WHEN** an agent records a changed decision in an item's Notes
- **THEN** the skill directs it to follow `Conventions.md`

### Requirement: Windows terminal cleanup verifies process exit

The Windows release gate SHALL verify the exit of each creation-qualified owned process through its native process handle before deleting disposable state. It SHALL not select a termination target by PID alone or retry a termination request. An owned process that remains unsignaled after the bounded wait, an unexpected termination error, or a failed process query SHALL remain a gate failure.

#### Scenario: RPC shutdown drains pending output

- **WHEN** installed-release verification closes a Windows RPC session
- **THEN** it sends EOF and continues to drain stdout and stderr during a bounded wait for normal shutdown
- **AND** if normal shutdown does not finish, verification force-terminates and verifies exit of the owned tree before releasing the profile

#### Scenario: Termination races with process exit

- **WHEN** Windows refuses a termination because the owned process is already exiting
- **THEN** cleanup succeeds only after the same process handle signals within the bounded wait
- **AND** it does not terminate a new process that reuses the PID

#### Scenario: Refused target remains alive

- **WHEN** the owned process remains unsignaled after the bounded wait or Windows reports a different unexpected failure
- **THEN** cleanup fails with the original termination diagnostic or identifies the surviving process

#### Scenario: Process observation fails

- **WHEN** the process query or exit wait fails
- **THEN** cleanup reports that failure rather than assuming the process exited

### Requirement: Vault commits from either machine

The `notes` skill SHALL own the private vault backup procedure on both machines. After changing notes, agents SHALL synchronize with rebase while preserving pending edits, stage all eligible completed vault changes, run the ordinary secret-scanning hook, commit and push promptly. They SHALL exclude changes from another session or Obsidian within the last 15 minutes and leave out uncertain files.

#### Scenario: Another session left changes

- **WHEN** an agent commits the vault while another session's completed edit from an hour ago is pending
- **THEN** the backup includes that edit

#### Scenario: A file is still in work

- **WHEN** another session or Obsidian changed a pending file five minutes ago
- **THEN** the agent leaves it out of the commit

#### Scenario: The current session finished its edit

- **WHEN** an agent finishes its own vault edit less than 15 minutes ago and no other session or Obsidian changed that file in the last 15 minutes
- **THEN** the skill directs it to commit that finished edit promptly

#### Scenario: Concurrent changes cannot be separated safely

- **WHEN** a pending file may contain current edits from someone else or safe synchronization cannot preserve those edits
- **THEN** the agent leaves the file untouched and reports any blockage rather than relying on its modification time alone

### Requirement: Efficient Windows release ownership queries

Windows installed-release verification SHALL query process ownership without starting a subprocess for each snapshot. It SHALL retain fresh creation-qualified PID and parent identities, fail visibly on unavailable ownership data and preserve every release scenario, coverage floor, observation deadline and cleanup assertion. Successful force requests SHALL wait boundedly for observed exit, still rejecting survivors and query failures.

#### Scenario: Repeated ownership snapshots

- **WHEN** Windows release verification observes a native process tree repeatedly
- **THEN** the query starts no shell or process-query subprocess
- **AND** reused PIDs cannot inherit cached creation identities

#### Scenario: Ownership query fails

- **WHEN** native enumeration fails or required ownership identities are unavailable
- **THEN** verification reports failure instead of declaring the owned process tree absent

#### Scenario: Force termination completes asynchronously

- **WHEN** a successful force request returns before the owned process exits
- **THEN** cleanup waits boundedly for the same native process handle to signal rather than assuming the request completed termination
- **AND** a survivor or failed process query still fails verification

### Requirement: One topic per announcement

The `compare-options` skill SHALL have the agent keep one topic in one post, with several images when needed and its link once, because readers should not piece one announcement together from several.

#### Scenario: Announce one topic with several images

- **WHEN** an agent prepares one announcement that needs several images and a link
- **THEN** the skill directs it to keep the topic and images in one post with the link once

### Requirement: Current vault decisions

The documentation rule SHALL distinguish vault notes from repository documentation and say that the vault's `Conventions.md` governs them. The `notes` skill SHALL direct agents to propose convention changes in Plannotator and make them only once approved, never as a side effect of other work. It SHALL retain the instruction to describe a plugin's behavior in its README.

#### Scenario: Correct an outdated note

- **WHEN** an agent corrects an outdated note
- **THEN** the notes skill directs it to follow `Conventions.md` rather than a separate plugin rule for note content

#### Scenario: Change a vault convention

- **WHEN** an agent needs to change `Conventions.md`
- **THEN** the skill requires a proposal in Plannotator and approval before the change
- **AND** it prohibits making the convention change as a side effect of other work

#### Scenario: Describe plugin behavior

- **WHEN** an agent documents a plugin's behavior
- **THEN** the notes skill directs it to the plugin's README

### Requirement: Preserve open todos

The personal policy SHALL direct agents to add requests or side tasks with `todo append` and update, finish or drop existing todos one by one. Agents SHALL use `todo init` only when no todo is open or after carrying every open todo into the replacement list.

#### Scenario: A request arrives during open work

- **WHEN** an agent receives a side task while todos remain open
- **THEN** the policy directs it to append that task without replacing the open list

#### Scenario: Replace a todo list

- **WHEN** an agent initializes a replacement list with open todos
- **THEN** every open todo is carried into the new list

### Requirement: Truthful transferred task records

The always-applied personal policy SHALL require recording a transfer and its destination in `tasks.md` before archiving an OpenSpec change whose remaining tasks moved to another change or repository. It SHALL require converting transferred tasks to plain bullets rather than leaving unchecked tasks or marking unperformed work complete.

#### Scenario: Archive transferred work

- **WHEN** remaining tasks moved to another change or repository
- **THEN** the personal policy directs the agent to record the transfer and destination in `tasks.md` before archiving
- **AND** transferred tasks become plain bullets without claiming completion

#### Scenario: Observe installed archive guidance

- **WHEN** a fresh OMP session loads the manager-installed personal plugin
- **THEN** the system prompt includes the transfer-record and plain-bullet instruction
- **AND** the installed-release gate rejects a candidate that omits this instruction while retaining the rest of the personal policy

### Requirement: Checks in a fresh Tern session

The always-applied personal policy SHALL forbid asking the person to restart OMP or open a terminal for a check. It SHALL point to the `tern` skill for creating a fresh session, observing the result and ending that session.

#### Scenario: A check needs a new environment

- **WHEN** a session must confirm something that only a newly started session shows
- **THEN** the policy directs the agent to the Tern skill to start a session, observe the result and end it
- **AND** it does not ask the person for a restart

### Requirement: Mail rule

The plugin SHALL ship an always-applied mail rule. It SHALL tell agents how to read mail on Windows and elsewhere, that filed mail, sent mail included, lives in subfolders of the Inbox, and that they search every folder. It SHALL direct agents to read the thread before they write what someone said, asked or answered, or whether they answered.

#### Scenario: Load the rule

- **WHEN** OMP starts a session or a subagent with the manager-installed personal plugin in any working directory
- **THEN** the system prompt carries the mail rule

#### Scenario: Find a sent mail

- **WHEN** an agent looks for a mail that was sent and then filed with its thread in a subfolder of the Inbox
- **THEN** the rule directs it to search every folder instead of Sent Items alone

#### Scenario: A waiting task predates the reply

- **WHEN** an agent prepares an agenda point from a task that waits on someone's answer
- **THEN** the rule directs it to read the mail thread first, so an answer that already arrived is not asked for again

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

### Requirement: Short wording comparison

For one visible label, button caption or sentence that does not change layout, the skill SHALL use the short path. It SHALL present two or three proposed versions plus the current text, checked against written project text rules and approved wording. It SHALL use one question card and one screenshot at the usual width without requiring references or screenshots at multiple widths.

#### Scenario: Revise one button caption

- **WHEN** the caption changes without moving the layout
- **THEN** the skill directs the agent to show two or three options plus the current text, a recommendation and one question card with one in-place screenshot at the usual width
- **AND** it does not require a reference search or breakpoint captures

### Requirement: Tern session skill

The plugin SHALL ship a `tern` skill for creating, targeting, observing and closing Tern sessions. It SHALL distinguish session names from pane and block IDs, use on-demand Tern help and inspection instead of duplicating the CLI, and direct agents to close only the session they created for the check. For work on another host, it SHALL direct agents to start the session through that host's Tern daemon over SSH so the program runs in the destination's desktop session.

#### Scenario: Verify skill and rule discovery in a new session

- **WHEN** an agent checks a candidate plugin through a fresh Tern-managed OMP session
- **THEN** it uses command help and Tern inspection to create and identify the intended session, observes loaded skills and rules there, and closes that session without closing a borrowed pane

#### Scenario: Start work on the Mac from another host

- **WHEN** an agent starts an OMP session on the Mac from another host
- **THEN** the skill directs it to invoke Tern over SSH on the Mac to start the session, not launch OMP in an `ssh -t` command inside a local pane
- **AND** OMP runs in the Mac's desktop session where `gh` and Git over HTTPS can use the login keychain

### Requirement: Vault backup credentials by host

The `notes` skill SHALL direct agents on the Mac to fetch and push from a session that can read the login keychain. It SHALL direct agents to report credential failures and not reset the branch to work around them.

#### Scenario: An agent works over SSH on Korolev

- **WHEN** an agent commits the vault in an SSH session on Korolev with working Git credentials
- **THEN** the skill allows it to push from that session

#### Scenario: The vault is backed up from the Mac

- **WHEN** the agent needs to fetch or push the private notes remote from the Mac
- **THEN** the skill directs it to run Git in a session with access to the Mac's login keychain, such as a Tern session on the Mac

#### Scenario: Backup credentials fail

- **WHEN** Git cannot authenticate during a vault fetch or push
- **THEN** the skill directs the agent to report the credential failure without resetting the branch

### Requirement: Personal finance skill

The plugin SHALL ship a discoverable `finances` skill for monthly close, YNAB imports, invoice collection, Arbeitnehmerveranlagung and contract or insurance reviews. The skill SHALL direct agents to the private YNAB workspace for operating instructions and tax records and to the Finances vault note for plans, decisions and deadlines. The public skill SHALL NOT contain private financial records or credentials.

#### Scenario: Discover the finance workflow

- **WHEN** OMP starts with the manager-installed personal plugin
- **THEN** the `finances` skill is discoverable without the private workspace being present

#### Scenario: Run the monthly close

- **WHEN** the agent is asked to close the month or import bank statements
- **THEN** the skill directs the agent to read the private monthly close instructions before acting
- **AND** it requires the person to approve bank login in the bank app and leaves imported rows unapproved in YNAB
- **AND** it directs web sign-ins to the Tern browser and requires tokens and passwords to be passed as vault files without printing them

#### Scenario: Prepare tax evidence

- **WHEN** the agent collects invoices or prepares the tax return
- **THEN** the skill points to the year's tax tracker and its policy mapping
- **AND** it requires asking about the tax relevance of new payees or one-off transactions at or above the review threshold
- **AND** it requires measuring use to determine deductible shares and documenting the method alongside the evidence

#### Scenario: Run the yearly review

- **WHEN** the agent needs to review contracts, insurance policies or the Pensionskonto
- **THEN** the skill points to the Yearly review section in the private YNAB workspace README

### Requirement: Notes and review access boundaries

The notes skill SHALL give vault conventions and its access, edit and backup rules precedence over generic Obsidian skills for this vault. It SHALL defer query details to the running OMP operation reference instead of inventorying operations. The weekly review skill SHALL distinguish reading the Workbench review model from having the controls to perform its actions.

#### Scenario: The review model is readable but actions are unavailable

- **WHEN** the agent can read the Workbench model but cannot carry out a review action
- **THEN** it prepares proposals from the model and hands unapplied accepted actions to the person with their Workbench controls instead of emulating them with direct file edits or marking review complete

### Requirement: Cross-host workflow preflight

The Tern skill SHALL distinguish SSH reachability, Tern daemon availability and local input file access. It SHALL document a Windows-compatible transfer that does not require the native SSH client to resolve a Git Bash temporary path. The finances skill SHALL verify the private checkout's repository identity and direct agents to use the Mac checkout through Tern when no verified local checkout is available.

#### Scenario: The private finance workspace is not on the current host

- **WHEN** there is no verified local checkout of the private finance workspace
- **THEN** the skill directs the agent to verify the Mac checkout before using it through Tern
- **AND** it does not substitute the neighboring YNAB repository

### Requirement: Evidence before actionable claims

The always-applied personal policy SHALL direct agents to check the authoritative source using the smallest relevant check before making a claim someone might act on about code, tools, services, documents or people. It SHALL require labeling anything the agent could not verify as unchecked.

#### Scenario: A proposed action depends on a service capability

- **WHEN** the agent needs to claim that a service can perform an action
- **THEN** it checks the relevant authoritative interface or documentation before recommending the action
- **AND** it labels the claim unchecked if it cannot verify it

### Requirement: Private previews preserve the artifact

The `compare-options` skill SHALL keep unapproved variants in an isolated file or preview. Opening a review SHALL NOT authorize changing the file, page or draft that will ship, even before publication. Unapproved variants SHALL NOT be committed, pushed or deployed as verified work.

#### Scenario: An unpublished cover needs a design choice

- **WHEN** the agent is comparing two possible cover lines for an unpublished document
- **THEN** it shows the lines in private previews and leaves the document that will ship unchanged until the answer

### Requirement: OpenSpec authoring and apply use current evidence

Generated instructions SHALL refresh CLI state when it controls readiness, scope or a safe write location, not merely to confirm a successful direct edit. Planning SHALL check real target containment and obtain approval before revising schema-discovered files. Apply SHALL stop while blocked and mark tasks at the CLI's source paths and lines. Chat summaries SHALL follow the plain-prose rule without imposing it on diagram or artifact syntax.

#### Scenario: A dependency is ready after an artifact write

- **WHEN** planning creates an artifact and the next artifact's readiness depends on current CLI state
- **THEN** planning refreshes status and reuses dependencies already in context unless they may have changed outside the workflow

#### Scenario: An apply task location changes externally

- **WHEN** the source checkbox no longer matches the task at its expected location
- **THEN** apply refreshes the task location before editing
- **AND** it does not rerun apply instructions merely to confirm a successful checkbox write

### Requirement: Windows release profile cleanup reaps detached OMP workers

Before removing an isolated release profile on Windows, the gate SHALL verify that no process running the OMP executable with that profile's home remains alive. It SHALL qualify worker identities before terminating them and SHALL NOT terminate processes using another home.

#### Scenario: An OMP worker outlives its launcher

- **WHEN** an OMP worker remains alive after the process that launched it has exited
- **THEN** the gate stops that worker and verifies its exit before removing the profile
- **AND** a process running the same executable with another home remains alive
