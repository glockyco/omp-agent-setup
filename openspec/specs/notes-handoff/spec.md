# notes-handoff Specification

## Purpose

Use the personal notes vault for item handoff and review, follow its conventions for edits, and back up changes to the private repository.

## Requirements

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

### Requirement: Approved changes to the conventions note

The `notes` skill SHALL have agents propose a change to the vault's conventions note in Plannotator and make it only once approved, never as a side effect of other work. Agents SHALL follow the vault's `Conventions.md` rather than duplicate its rules for dates, decision makers or editing. Plugin behavior SHALL be described in the owning repository's documentation, not in the vault's conventions.

#### Scenario: A plugin upgrade suggests a convention

- **WHEN** an agent upgrading a plugin finds behavior it would describe in the conventions note
- **THEN** the skill directs it to describe the behavior in the owning repository's documentation
- **AND** to propose any change to the conventions note in Plannotator before making it

#### Scenario: A decision recorded in an item's Notes changes

- **WHEN** an agent records a changed decision in an item's Notes
- **THEN** the skill directs it to follow `Conventions.md`

#### Scenario: Correct an outdated note

- **WHEN** an agent corrects an outdated note
- **THEN** the notes skill directs it to follow `Conventions.md` rather than a separate plugin rule for note content

#### Scenario: Change a vault convention

- **WHEN** an agent needs to change `Conventions.md`
- **THEN** the skill requires a proposal in Plannotator and approval before the change
- **AND** it prohibits making the convention change as a side effect of other work

#### Scenario: Describe plugin behavior

- **WHEN** an agent documents a plugin's behavior
- **THEN** the notes skill directs it to the owning repository's documentation

### Requirement: Notes and review access boundaries

The notes skill SHALL give vault conventions and its access, edit and backup rules precedence over generic Obsidian skills for this vault. It SHALL defer query details to the running OMP operation reference instead of inventorying operations. The weekly review skill SHALL distinguish reading the Workbench review model from having the controls to perform its actions.

#### Scenario: The review model is readable but actions are unavailable

- **WHEN** the agent can read the Workbench model but cannot carry out a review action
- **THEN** it prepares proposals from the model and hands unapplied accepted actions to the person with their Workbench controls instead of emulating them with direct file edits or marking review complete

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

### Requirement: Workbench writes follow the notes skill

Workbench SHALL describe its `step`, `wait` and `log` tool calls and commands as vault writes. Agents SHALL follow `skill://notes` for the changes they start and back up their finished changes. These paths bypass the structured `edit` and `write` gate, so the description SHALL distinguish them from reading an item and changing the session link.

#### Scenario: An agent adds a step through Workbench

- **WHEN** an agent adds a task to a vault item with the Workbench tool
- **THEN** it has read the notes skill before the write and backs up the vault after it

### Requirement: Read models and collection

Workbench SHALL distinguish read-only model calls from explicit collection, including `api.refresh()`, because collection can move finished tasks on the desktop configured as `finishedTasksDevice`. An agent doing read-only work SHALL use the model without asking for a collection that can change notes.

#### Scenario: Preparing the weekly review on the task-history desktop

- **WHEN** an agent prepares the weekly review on the desktop that moves finished tasks
- **THEN** it reads the review model without asking for a collection or moving tasks

### Requirement: One vault backup procedure

Documents outside the notes skill, including the vault's conventions, the weekly review and workstation runbooks, SHALL link to the notes skill for backing up the vault instead of describing their own commit and push steps.

#### Scenario: Weekly review ends

- **WHEN** an agent finishes the weekly review
- **THEN** it backs up through the notes skill's procedure, not a copy in the review note

### Requirement: Backup when Obsidian Sync is ahead of the clone

When the vault clone is behind its upstream and Obsidian Sync has already written upstream's versions, the notes skill SHALL direct agents to compare each changed or untracked file with upstream. Only when every one matches SHALL the agent stash all changes, fast-forward, restore only its own edits and drop the stash. Otherwise it SHALL report the differing files and stop the backup.

#### Scenario: Sync wrote upstream's files

- **WHEN** the clone is behind and every changed or untracked file except the agent's own edits matches upstream
- **THEN** the agent fast-forwards, restores its edits and commits only those

#### Scenario: A file differs from upstream

- **WHEN** a changed file matches neither upstream nor the agent's edit
- **THEN** the agent reports that file and leaves the backup undone instead of committing or discarding it
