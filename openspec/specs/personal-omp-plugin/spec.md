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

The always-applied policy SHALL contain only personal deviations: host-native interface verification, atomic commit checkpoints with task-owned staging, no implicit push, checks after a push, questions in Plannotator, structured commit transport, causal commit bodies, and durable storage for lasting work. It SHALL NOT route writing tasks to Simplified Technical English.

Detailed commit instructions SHALL stay in their skill.

#### Scenario: Read global policy

- **WHEN** OMP loads the plugin rules
- **THEN** the personal policy does not route technical or scientific writing to an STE skill
- **AND** it requires a commit after each coherent, verified unit of multi-step work
- **AND** it permits staging only task-owned changes
- **AND** it prohibits pushing without an explicit user request
- **AND** it retains host-native interface verification, structured commit transport, and causal commit bodies without duplicating detailed skill guidance

#### Scenario: Preserve lasting work

- **WHEN** a fresh session loads the manager-installed personal plugin
- **THEN** its personal policy directs work that should outlive the session into its repository, the notes vault or a synced documents folder
- **AND** it forbids storing that work in temporary directories because the system deletes files there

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

### Requirement: Plain prose rule

The plugin SHALL ship an always-applied plain-prose rule, separate from the personal policy, for the prose an agent writes in documentation, comments, docstrings, notebooks, commit messages and chat. It SHALL ask for what the reader needs, in the reader's words, without filler or hedging, and SHALL exclude semicolons between clauses, typographic quotes, em and en dashes, ellipses, arrows, section signs, bold lead-ins and slogans.

#### Scenario: Load the rule

- **WHEN** OMP starts with the manager-installed personal plugin
- **THEN** the system prompt carries the plain-prose rule beside the personal policy
- **AND** the personal policy text is unchanged

#### Scenario: Explain a setting to a player

- **WHEN** an agent writes help text for a setting in a game mod
- **THEN** the rule directs it to say what the setting does for the player in the words players use
- **AND** to leave out cases the player does not need, such as a broken weapon slot

### Requirement: Prose rule exemptions

The plain-prose rule SHALL leave the punctuation of code, grammars, quotations, and manuscripts such as papers and theses unchanged. It SHALL NOT route writing to a skill or prescribe a controlled language.

#### Scenario: Read the exemptions

- **WHEN** OMP loads the plugin rules
- **THEN** the plain-prose rule names code, grammars, quotations and manuscripts as exempt
- **AND** it routes no writing task to a skill

### Requirement: Documentation rule

The plugin SHALL ship a separate always-applied rule for repository documentation, including READMEs, guides, runbooks and agent instructions. Documentation SHALL describe the current state, refer facts to their source and keep evidence, history and longer rationale in change records. Finished one-time procedures SHALL be deleted. Plans changing documentation SHALL name reader needs rather than content to copy.

#### Scenario: Load the rule

- **WHEN** OMP starts with the manager-installed personal plugin
- **THEN** the system prompt carries the documentation rule beside the personal policy and the plain-prose rule
- **AND** documentation for people describes the system and addresses its reader without describing a person such as the owner, user or maintainer
- **AND** agent instructions phrase what needs a person's decision as an instruction
- **AND** a README opens with what the project does and for whom, then setup and use, then further reading
- **AND** the README points to specs, docs and agent instructions instead of repeating them
- **AND** notes in the personal notes vault retain dates and decision owners under the vault's own conventions

#### Scenario: Edit a vault note

- **WHEN** an agent records a reversed decision in a note of the notes vault
- **THEN** the documentation rule retains the decision date and who decided without requiring the earlier choice

#### Scenario: Introduce a repository

- **WHEN** an agent writes the opening of a README for a plugin that serves one person's vault
- **THEN** the rule directs it to say what the plugin does and for which vault, without calling anyone the owner or the user

#### Scenario: Rewrite a README

- **WHEN** an agent rewrites a README that mixes setup with release procedures and internals
- **THEN** the rule directs it to keep what a reader needs to understand, set up and use the project, and to point to where the procedures and internals live

### Requirement: Native repository hooks

Repository development and Git hooks SHALL use the pinned native toolchain on Linux, macOS and Windows without Nix. Hooks SHALL retain staged formatting, type checks, commit-message validation, frozen installation and the fast `check:local` pre-push gate. They SHALL use installed tools without fetching missing executables. Every PR SHALL run complete CI on Linux and Windows, with both test sets and the unchanged complete-suite coverage floor.

#### Scenario: Commit from a native Windows client

- **WHEN** a native Windows Git client invokes the installed repository hooks after documented setup
- **THEN** formatting/type checks and commit-message validation run without a Nix shell or WSL
- **AND** a failed applicable hook prevents the Git operation
- **AND** pre-push covers toolchain, lint, types, dead code, release version, deterministic unit tests, adapter freshness and strict artifact validation

#### Scenario: Native Bun has no optional executable alias

- **WHEN** the installed pinned Bun is available as `bun.exe` or `bun` without a separate `bunx` alias
- **THEN** hook installation and npm-bin hook commands use Bun's built-in `x --no-install` subcommand without fetching a tool or adding a host alias
- **AND** real commit-message validation remains authoritative and missing required native tools stay visible failures

#### Scenario: Push runs from a Git hook environment

- **WHEN** the pre-push hook inherits Git's repository-local environment variables
- **THEN** its native child receives the correctly sanitized environment and runs frozen installation plus the fast local gate, without network audit or installed-release download/terminal checks
- **AND** sanitization does not depend on POSIX shell substitution or mutate the parent environment
- **AND** every PR still runs the complete gate, including audit and installed-release checks, on both CI hosts
- **AND** the local unit selector excludes real OpenSpec/commitlint/lefthook/Git command fixtures and compiled executable launchers, while preserving their complete CI and installed-cache coverage
- **AND** real external-toolchain and process-lifecycle integration tests retain explicit 30 s case budgets

#### Scenario: A loaded native workstation pushes a change

- **WHEN** the standard-user host has an endpoint scanner or other live sessions affecting external-toolchain timing
- **THEN** pre-push runs the deterministic unit set without executing real-toolchain integration fixtures
- **AND** the same PR still exercises every integration fixture with explicit 30 s case budgets and unchanged complete-suite coverage on Linux and Windows

### Requirement: Notes vault skills

The plugin SHALL ship a `notes` skill and a `weekly-review` skill for the personal Obsidian vault `notes`. The `notes` skill SHALL direct agents to the vault's conventions note before they change the vault, and SHALL state how to reach, change and commit the vault from any working directory. The `weekly-review` skill SHALL direct agents to the vault's review checklist note. Neither skill SHALL restate the conventions or the checklist.

#### Scenario: Discover the skills

- **WHEN** OMP starts with the manager-installed personal plugin in any working directory
- **THEN** the `notes` and `weekly-review` skills are discoverable

#### Scenario: Change a convention

- **WHEN** a convention changes in the vault's conventions note
- **THEN** agents follow the changed convention without a plugin release

### Requirement: Project handoff rule

The plugin SHALL ship an always-applied handoff rule for papers, projects, supervisions, talks and topics in the notes vault. Agents SHALL link work through Workbench or find the matching note by repository URL, and read the note before work. Vault changes and commits SHALL follow the notes skill without duplicating its instructions. The rule SHALL NOT name a search mechanism for the vault.

#### Scenario: Start a repository session

- **WHEN** OMP starts with the manager-installed personal plugin in a repository without loading the notes skill
- **THEN** its system prompt contains the Project handoff rule
- **AND** the rule directs the agent to link the session through the `workbench` tool, or to search the notes vault for the repository URL without the tool, and to read the matching note before work
- **AND** Workbench returns the item's note with its `Resume here:` line, steps, waiting follow-ups and repository work
- **AND** a session started in the item's repository uses its existing link
- **AND** without the tool, the matching note is found by its `links` containing the repository URL

#### Scenario: Work moves to another item

- **WHEN** a session's work moves from one item to another
- **THEN** the rule directs the agent to link the session to the other item with the `workbench` tool

#### Scenario: The vault is reached in another way

- **WHEN** the way to search the vault changes or one route stops working
- **THEN** the rule needs no change, because it points to the notes skill for reaching the vault

### Requirement: Handoff line and the places of its facts

Before finishing, agents SHALL rewrite the item's `Resume here:` line and put each fact it leaves out where `Conventions.md` says under Item notes. The handoff rule SHALL describe the line as how to pick the work up without duplicating the vault's rules for its content or the placement of facts.

#### Scenario: Finish work with a matching note

- **WHEN** a session finishes work on a paper, project, supervision, talk or topic with a matching vault note
- **THEN** the rule directs the agent to rewrite the item's `Resume here:` line and put each fact it leaves out where `Conventions.md` says under Item notes
- **AND** to follow the notes skill to change and commit the vault

#### Scenario: The old line carries another session's work

- **WHEN** the old line holds facts that another session wrote
- **THEN** the rule directs the agent to put each fact it leaves out where `Conventions.md` says under Item notes

#### Scenario: The vault changes its item note conventions

- **WHEN** `Conventions.md` changes how an item note resumes work or places facts
- **THEN** the handoff rule directs the agent to those conventions without retaining a competing copy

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

The plugin SHALL ship a `persona-trials` skill for checking material or a product with agents that act as the people who will use it. The skill SHALL cover choosing between trials that read the material and trials that use the real thing, keeping agents free of the author's assumptions, finding what the trial environment provides that real users lack, protecting shared state, and confirming findings. It SHALL work on every native host platform.

#### Scenario: Discover the skill

- **WHEN** OMP starts with the manager-installed personal plugin in any working directory
- **THEN** the `persona-trials` skill is discoverable

#### Scenario: Plan a trial

- **WHEN** an agent plans persona trials for install instructions, a website, a research artifact or a document
- **THEN** the skill tells it what each agent may see, how to describe a persona without the author's suspicions, and which findings to confirm independently before acting on them

#### Scenario: Report trial results in research

- **WHEN** persona trial results could appear in a paper, a thesis or another research report
- **THEN** the skill states that the results are not evidence about real users and must not be reported as a user study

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

The plugin SHALL ship a `compare-options` skill for deciding text that players see and visible design choices in game projects. The skill SHALL have the agent draft two to four options that differ in structure, drawn from how strong references handle the same situation, and ask which one to ship beside the current version and a way to reject all of them, with one option marked as recommended and its reason. Options SHALL state game behaviour only as observed in the running game.

#### Scenario: Discover the skill

- **WHEN** OMP starts with the manager-installed personal plugin in any working directory
- **THEN** the `compare-options` skill is discoverable

#### Scenario: Word text inside other work

- **WHEN** an agent writes the player-facing text of a known game issue while fixing a data error
- **THEN** the skill directs it to present options with a marked recommendation in Plannotator before the text ships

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

The `compare-options` skill SHALL have the agent model wording on text that people wrote, such as large game wikis, look at how the game itself shows a thing for a visible design choice, take only structure from other game projects whose text agents wrote, and show only references that answer the decision's question.

#### Scenario: Draft a page another project has

- **WHEN** an agent drafts a site's About page and another game project in the vault has one
- **THEN** the skill directs it to take that page's structure and to model the wording on pages that people wrote

### Requirement: Options shown in place

The `compare-options` skill SHALL have the agent keep a comparison to what its decision needs, show each option in place with screenshots of the real page at the same widths, including a phone width and every width where the layout changes, and look at every screenshot for layout defects before showing it.

#### Scenario: Stray line break

- **WHEN** a screenshot shows a line that wraps although the layout has room for it
- **THEN** the skill directs the agent to fix or point out the break before it opens the comparison

#### Scenario: A layout that changes with the width

- **WHEN** an option's layout changes between a desktop and a phone width
- **THEN** the skill directs the agent to show screenshots at a phone width and at each width where the layout changes

### Requirement: Composition checked before showing

The `compare-options` skill SHALL have the agent check the composition of every screenshot before showing it: repeated items share one size, edges line up with the column or panel around them, and the layout holds at each width where it changes.

#### Scenario: Repeated items of different sizes

- **WHEN** a screenshot shows cards of one kind in a row with different widths
- **THEN** the skill directs the agent to fix or point out the difference before it opens the comparison

### Requirement: Comparison decisions in the notes vault

The `compare-options` skill SHALL record current decisions in the repository's OpenSpec specs or active change, otherwise in the vault item's Notes. Records SHALL contain one exact example, scope and a one-sentence reason when needed, replacing the same subject without options, comparison history or inferences. Further questions SHALL use a new Plannotator comparison, not chat.

#### Scenario: Record a decision

- **WHEN** a person answers a comparison for a project with a repository
- **THEN** the skill directs the agent to record the current rule in that repository's OpenSpec specs or active change with one exact example, its scope and a one-sentence reason when needed
- **AND** the comparison need not quote the person's words

#### Scenario: Record a decision without a repository

- **WHEN** the project has no repository
- **THEN** the decision belongs under the Notes of its vault item

#### Scenario: An answer changes an earlier decision

- **WHEN** an answer changes a subject that an earlier record covers
- **THEN** the skill directs the agent to replace that record without options, comparison history or inferences

#### Scenario: Applying an answer raises a question

- **WHEN** a fact changes the approved option while applying an answer
- **THEN** the skill directs the agent to ask a new comparison in Plannotator rather than chat

### Requirement: Earlier decisions as evidence

The `compare-options` skill SHALL have the agent read earlier decisions from any project before drafting each decision. Decisions, specs and agent-written designs SHALL count as evidence that can be wrong or out of date.

#### Scenario: Prepare the next decision

- **WHEN** an agent prepares a new comparison
- **THEN** the skill directs it to search the project's specs and the notes vault for earlier decisions, also from other projects, and to say what transfers and what does not

### Requirement: Rounds after a rejection

The `compare-options` skill SHALL have the agent, when an answer rejects its options, change what the answer names, look for the same problem elsewhere on the page, and keep what earlier answers approved unless the new answer changes it.

#### Scenario: One sentence rejected

- **WHEN** an answer calls one sentence of the recommended option irrelevant
- **THEN** the next round leaves that sentence out, asks the same of the page's other sentences and keeps the parts that earlier answers approved

### Requirement: Subagents return options

A subagent whose work includes text players see or a visible design choice SHALL receive the path of the `compare-options` skill and SHALL return that text as options without committing, pushing or deploying it.

#### Scenario: Delegate work that includes player-facing text

- **WHEN** an agent hands a subagent work that includes player-facing text
- **THEN** the skill directs it to give the subagent the skill's path
- **AND** the subagent returns the text as options and does not commit, push or deploy it

### Requirement: Compare options rule

The plugin SHALL ship an always-applied rule that sends text players see and visible design choices in game projects through the `compare-options` skill before they ship, including posts about the games, such as Ko-fi gallery items, and text written inside other work or by subagents.

#### Scenario: Load the rule

- **WHEN** OMP starts a session or a subagent with the manager-installed personal plugin in any working directory
- **THEN** the system prompt carries the compare-options rule

#### Scenario: Write a gallery item

- **WHEN** an agent drafts the title and description of a Ko-fi gallery item about a game project
- **THEN** the rule directs it to the `compare-options` skill before the item is posted

### Requirement: Follow-up questions in Plannotator

The `compare-options` skill SHALL have the agent ask a question that comes up while it applies an answer, such as a fact that changes the approved option, as a new comparison in Plannotator instead of in chat.

#### Scenario: A fact changes the approved option

- **WHEN** a lab run made while applying an answer shows that the approved option's claim does not hold
- **THEN** the skill directs the agent to open a new comparison in Plannotator before the change ships

### Requirement: Approved changes to the conventions note

The `notes` skill SHALL have agents propose a change to the vault's conventions note in Plannotator and make it only once approved, never as a side effect of other work. It SHALL have them describe a plugin's behavior in the plugin's README.

#### Scenario: A plugin upgrade suggests a convention

- **WHEN** an agent upgrading a plugin finds behavior it would describe in the conventions note
- **THEN** the skill directs it to describe the behavior in the plugin's README
- **AND** to propose any change to the conventions note in Plannotator before making it

### Requirement: Questions in Plannotator

The personal policy SHALL have agents ask for decisions, approvals and answers in Plannotator, as question cards with a marked recommendation in a Markdown file opened with the `plannotator` tool. It SHALL allow chat only when Plannotator cannot open, naming the file.

#### Scenario: A decision comes up during work

- **WHEN** an agent needs the person's decision
- **THEN** the personal policy directs it to write the question as a question card with a marked recommendation and open the file in Plannotator

### Requirement: Checks after a push

The personal policy SHALL have agents wait for the checks of a push and fix or report a failure.

#### Scenario: A pushed branch fails its checks

- **WHEN** an agent has pushed and a check fails
- **THEN** the personal policy directs it to fix the failure or report it

### Requirement: Notes hold current decisions

The `notes` skill SHALL direct agents to write notes as `Conventions.md` says rather than duplicate its rules for dates, decision makers or editing.

#### Scenario: A decision recorded in an item's Notes changes

- **WHEN** an agent records a changed decision in an item's Notes
- **THEN** the skill directs it to follow `Conventions.md`

### Requirement: Windows terminal cleanup verifies process exit

The Windows release gate SHALL accept an unsupported-operation termination refusal only when the creation-qualified owned process disappears within a bounded wait. A surviving target, access denial, unknown termination error or process-query failure SHALL remain a gate failure.

#### Scenario: Termination races with process exit

- **WHEN** Windows refuses to terminate an already-exiting owned process with an unsupported-operation reason
- **THEN** cleanup waits briefly for that process identity to disappear and succeeds only after observing its exit
- **AND** it does not terminate a new process that reuses the PID

#### Scenario: Refused target remains alive

- **WHEN** the owned process remains after the bounded wait or Windows reports a different unexpected failure
- **THEN** cleanup fails with the original termination diagnostic

#### Scenario: Process observation fails

- **WHEN** the process query fails during the bounded exit wait
- **THEN** cleanup reports that failure rather than assuming the process exited

### Requirement: Vault commits from either machine

The `notes` skill SHALL have agents commit all pending vault changes, not only their own, on whichever machine they work, after a pull with rebase, and push right away. It SHALL have them leave out files that another session or Obsidian changed in the last 15 minutes, because they may still be editing them. It SHALL have agents commit their own finished edits right away.

#### Scenario: Another session left changes

- **WHEN** an agent commits the vault while another session's edit from an hour ago is pending
- **THEN** the commit includes that edit

#### Scenario: A file is still in work

- **WHEN** another session or Obsidian changed a pending file five minutes ago
- **THEN** the agent leaves it out of the commit

#### Scenario: The current session finished its edit

- **WHEN** an agent finishes its own vault edit less than 15 minutes ago and no other session or Obsidian changed that file in the last 15 minutes
- **THEN** the skill directs it to commit that finished edit right away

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

- **WHEN** a successful force request returns before the owned process disappears
- **THEN** cleanup waits boundedly for observed exit rather than assuming the request completed it
- **AND** a survivor or failed process query still fails verification

### Requirement: Vault pushes from any session

The `notes` skill SHALL NOT require a particular kind of session for vault pushes on either machine, because Git's credentials are reachable over SSH as well.

#### Scenario: An agent works over SSH on Korolev

- **WHEN** an agent commits the vault in an SSH session on Korolev
- **THEN** the skill has it push from that session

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

The always-applied personal policy SHALL forbid telling the person to restart OMP or to open a terminal in order to check something. It SHALL direct the agent to start a fresh session through Tern, observe the result there and end that session.

#### Scenario: A check needs a new environment

- **WHEN** a session must confirm something that only a newly started session shows, such as a host variable set after it started
- **THEN** the policy directs the agent to start a Tern session, observe the result and end the session
- **AND** not to ask the person for a restart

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
