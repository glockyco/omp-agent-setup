## MODIFIED Requirements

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

### Requirement: Questions in Plannotator

The personal policy SHALL have agents ask for decisions, approvals and answers in Plannotator. One installed Markdown reference SHALL own the formats and delivery independently of visual comparison. Decision and approval cards SHALL name a recommendation when evidence supports one. Open-ended cards SHALL NOT invent options or a recommendation. Opening a card or receiving comments SHALL NOT grant approval. Chat is allowed only when Plannotator cannot open, naming the file.

#### Scenario: A decision comes up during work

- **WHEN** an agent needs approval for a specific action
- **THEN** the card names the action, lets the recipient decline and requires an explicit answer before the action

#### Scenario: A missing fact blocks a workflow

- **WHEN** an agent must ask for a fact and cannot infer its answer from the source
- **THEN** it can use an open-ended card from the installed reference without loading the comparison skill or choosing a recommendation

## ADDED Requirements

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
