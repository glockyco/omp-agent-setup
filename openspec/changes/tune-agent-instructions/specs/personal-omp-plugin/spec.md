# Personal OMP plugin delta

## MODIFIED Requirements

### Requirement: Short personal policy

The plugin SHALL keep its five always-applied rules. Repeated procedures SHALL become one-line pointers to the skill or note that owns them. The personal policy SHALL retain verified checkpoints, task-owned staging, explicit push authorization outside the named private notes backup exception, host-native checks, durable storage and other personal safeguards. It SHALL NOT route writing to Simplified Technical English.

#### Scenario: Read global policy

- **WHEN** OMP loads the plugin rules
- **THEN** the personal policy does not route technical or scientific writing to an STE skill
- **AND** it requires a commit after each coherent, verified unit of multi-step work
- **AND** it requires task-owned staging and explicit push authorization outside the named notes backup exception
- **AND** it retains host-native verification and points to commit-policy for structured transport and causal bodies instead of repeating the procedure
- **AND** it retains questions in Plannotator, checks after pushes, deliberate todo changes and truthful transferred task records
- **AND** the documentation and plain-prose rules retain their distinct guidance

#### Scenario: Preserve lasting work

- **WHEN** a fresh session loads the manager-installed personal plugin
- **THEN** its personal policy directs work that should outlive the session into its repository, the notes vault or a synced documents folder
- **AND** it forbids storing that work in temporary directories because the system deletes files there

### Requirement: Notes vault skills

The plugin SHALL ship `notes` and `weekly-review` for the Obsidian vault `notes`. The notes skill SHALL require reading the vault conventions before edits, explain how to reach and safely back up the vault, and link Workbench's API declaration. Weekly review SHALL point to the vault checklist and the notes skill's backup procedure. Neither skill SHALL restate vault conventions or the review checklist.

#### Scenario: Discover the skills

- **WHEN** OMP starts with the manager-installed personal plugin in any working directory
- **THEN** the `notes` and `weekly-review` skills are discoverable

#### Scenario: Change a convention

- **WHEN** a convention changes in the vault's conventions note
- **THEN** agents follow the changed convention without a plugin release

#### Scenario: Read the review model

- **WHEN** a review needs data from Workbench
- **THEN** the notes skill directs the agent to Workbench's API declaration and the review skill defers to the checklist for the review steps
- **AND** neither skill sends the agent to Portfolio or Look ahead

#### Scenario: Repository-native status question

- **WHEN** someone asks about repository status without referring to the vault or an item handoff
- **THEN** the `notes` skill does not claim that request by itself

#### Scenario: Reuse the backup procedure

- **WHEN** weekly review or another workflow such as booking needs to back up changes to notes
- **THEN** it can link to one stable procedure in the notes skill without copying the procedure

### Requirement: Project handoff rule

An always-applied rule SHALL direct the main session to read the item's handoff before work and link through Workbench when needed. Workbench automatically links a repository only when exactly one item matches. Subagents SHALL ask the main session to link. The rule SHALL defer to vault conventions for item kinds, including events, and to the notes skill for vault access and backup. It SHALL NOT duplicate the tool schema or name a vault search mechanism.

#### Scenario: Start a repository session

- **WHEN** OMP starts with the installed personal plugin before the notes skill is loaded
- **THEN** the system prompt contains the Project handoff rule
- **AND** the main session uses the existing link and returned handoff when its repository uniquely matches an item
- **AND** it reads the item note found through its repository URL when Workbench is unavailable

#### Scenario: Work moves to another item

- **WHEN** work moves from one item to another
- **THEN** the main session links the new item after updating the old handoff
- **AND** a subagent requests the link instead of attempting it

#### Scenario: The vault is reached in another way

- **WHEN** the way to search the vault changes or one route stops working
- **THEN** the rule needs no change because it points to the notes skill for reaching the vault

#### Scenario: More than one item lists a repository

- **WHEN** two or more items list the same repository
- **THEN** the rule does not assume Workbench already linked the session
- **AND** the main session identifies the intended item before linking and reads its handoff

### Requirement: Handoff line and the places of its facts

Before switching away or ending, agents SHALL rewrite the worked item's `Resume here:` line and place the facts it leaves out as directed by Item notes in `Conventions.md`. The rule SHALL describe the line as how to pick the work up without duplicating the vault's rules for what it holds or where other facts go.

#### Scenario: Finish work with a matching note

- **WHEN** a session finishes work on an item, including an event, with a matching vault note
- **THEN** the rule directs it to rewrite `Resume here:` and place the facts it leaves out where Item notes in `Conventions.md` says
- **AND** to follow the notes skill to change and back up the vault

#### Scenario: The old line carries another session's work

- **WHEN** the old line holds facts that another session wrote
- **THEN** the rule directs the agent to put each fact it leaves out where `Conventions.md` says under Item notes

#### Scenario: The vault changes its item note conventions

- **WHEN** `Conventions.md` changes how an item note resumes work or places facts
- **THEN** the handoff rule directs the agent to those conventions without retaining a competing copy

#### Scenario: Switch from a worked item

- **WHEN** the main session is about to link another item after working on the current one
- **THEN** it updates the current item's handoff before switching

### Requirement: Persona trials skill

The plugin SHALL ship a `persona-trials` skill on all native hosts for requested trials and changed instructions people must follow. It SHALL distinguish reading and real trials, avoid leading prompts, account for ambient setup, protect shared state and require independent confirmation. It SHALL use an isolated supervised service with readiness and teardown when a trial needs a long-lived service.

#### Scenario: Discover the skill

- **WHEN** OMP starts with the manager-installed personal plugin in any working directory
- **THEN** the `persona-trials` skill is discoverable

#### Scenario: Plan a trial

- **WHEN** an agent plans persona trials for install instructions, a website, a research artifact or a document
- **THEN** the skill says what each agent can see, how to set an unbiased persona and what to confirm independently

#### Scenario: Report trial results in research

- **WHEN** persona trial results could appear in a paper, a thesis or another research report
- **THEN** the skill states that they are not evidence about real users and must not be reported as a user study

#### Scenario: Real trial needs a running application

- **WHEN** a real trial needs a long-lived process to remain available while participants act
- **THEN** the guidance starts a named service, checks readiness and shuts it down when done rather than blocking the controller in a foreground call
- **AND** the setup and teardown affect only the trial's isolated state

### Requirement: Compare options skill

The plugin SHALL ship a `compare-options` skill for visible wording and design choices in any project. The full path SHALL present two to four distinct options, the current version, a way to reject all options and a reasoned recommendation. A separate short path SHALL cover small wording changes. Game behavior claims SHALL come from observing the running game or a recording of the same build.

#### Scenario: Discover the skill

- **WHEN** OMP starts with the manager-installed personal plugin in any working directory
- **THEN** the `compare-options` skill is discoverable

#### Scenario: Word text inside other work

- **WHEN** an agent writes the visible text of a known issue while fixing it
- **THEN** the skill directs it to present options with a recommendation in Plannotator before the text ships

#### Scenario: Full review before publication

- **WHEN** a comparison covers more than one sentence, a layout change, a visual design choice or a post about a project
- **THEN** the skill directs the agent to use the full path rather than the short wording path
- **AND** the final choice comes from the person, not a model reviewer

### Requirement: References written by people

For full comparisons, the skill SHALL model wording on relevant references people wrote and use the actual product as a visual reference when applicable. It SHALL take only structure from examples whose wording agents wrote and show only references that answer the decision's question.

#### Scenario: Draft a page another project has

- **WHEN** an agent drafts a site's About page and another project has a version written by agents
- **THEN** the skill directs it to take that page's structure and model the wording on pages people wrote

### Requirement: Options shown in place

The skill SHALL keep a comparison to what its decision needs and show the rendered context. Full comparisons SHALL show each option in place at matching relevant widths, including phone and layout-changing widths for responsive pages. The agent SHALL inspect each screenshot before showing it and verify the chosen option in its actual host after applying it.

#### Scenario: Stray line break

- **WHEN** a screenshot shows a line that wraps although the layout has room for it
- **THEN** the skill directs the agent to fix or point out the break before it opens the comparison

#### Scenario: A layout that changes with the width

- **WHEN** a full comparison's layout changes between a desktop and a phone width
- **THEN** the skill directs the agent to show screenshots at a phone width and at each width where the layout changes

#### Scenario: A fixed-size native panel

- **WHEN** a full comparison concerns a panel in a native app with no responsive page
- **THEN** the options are shown in that panel or a representative preview, without inventing phone breakpoints

### Requirement: Earlier decisions as evidence

The skill SHALL have agents use relevant earlier decisions as evidence that can be wrong or out of date. Full comparisons SHALL consider relevant earlier decisions from any project. The short path SHALL check the project's written text rules and approved wording without requiring a reference search.

#### Scenario: Prepare the next decision

- **WHEN** an agent prepares a full comparison
- **THEN** the skill directs it to search the project's specs and the notes vault for earlier decisions, also from other projects, and to say what transfers and what does not

### Requirement: Subagents return options

A subagent whose work includes visible wording or a design choice SHALL receive the `compare-options` skill path and return options without committing, pushing or deploying the choice.

#### Scenario: Delegate work that includes player-facing text

- **WHEN** an agent delegates work that includes a player-facing label in a game
- **THEN** it gives the subagent the skill's path
- **AND** the subagent returns options and does not commit, push or deploy them

#### Scenario: Delegate visible wording outside a game

- **WHEN** an agent delegates work that includes a visible label or design choice in another project
- **THEN** it gives the subagent the skill's path
- **AND** the subagent returns options and does not commit, push or deploy them

### Requirement: Compare options rule

The plugin SHALL ship an always-applied one-line pointer to `compare-options` for visible wording and design choices in any project before they ship. The skill SHALL own its examples, including project posts and text within other or delegated work.

#### Scenario: Load the rule

- **WHEN** OMP starts a session or subagent with the manager-installed personal plugin in any working directory
- **THEN** the system prompt carries the compare-options rule

#### Scenario: Write a gallery item

- **WHEN** an agent drafts a gallery item about a game project
- **THEN** the rule directs it to the `compare-options` skill before posting

#### Scenario: Write a post about another project

- **WHEN** an agent drafts a post about a non-game project
- **THEN** the rule directs it to the `compare-options` skill before posting

### Requirement: Checks after a push

The personal policy SHALL have agents wait for the checks of a push and fix or report a failure when checks exist. A push to the private notes backup with no checks SHALL NOT require waiting for a check that does not exist.

#### Scenario: A pushed branch fails its checks

- **WHEN** an agent has pushed and a check fails
- **THEN** the personal policy directs it to fix the failure or report it

#### Scenario: The notes backup runs no checks

- **WHEN** the private notes backup receives a push and has no checks
- **THEN** the agent does not wait for a check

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

### Requirement: Checks in a fresh Tern session

The always-applied personal policy SHALL forbid asking the person to restart OMP or open a terminal for a check. It SHALL point to the `tern` skill for creating a fresh session, observing the result and ending that session.

#### Scenario: A check needs a new environment

- **WHEN** a session must confirm something that only a newly started session shows
- **THEN** the policy directs the agent to the Tern skill to start a session, observe the result and end it
- **AND** it does not ask the person for a restart

## ADDED Requirements

### Requirement: Short wording comparison

For one visible label, button caption or sentence that does not change layout, the skill SHALL use the short path. It SHALL present two or three proposed versions plus the current text, checked against written project text rules and approved wording. It SHALL use one question card and one screenshot at the usual width without requiring references or screenshots at multiple widths.

#### Scenario: Revise one button caption

- **WHEN** the caption changes without moving the layout
- **THEN** the skill directs the agent to show two or three options plus the current text, a recommendation and one question card with one in-place screenshot at the usual width
- **AND** it does not require a reference search or breakpoint captures

### Requirement: Tern session skill

The plugin SHALL ship a `tern` skill for creating, targeting, observing and closing Tern sessions. It SHALL distinguish session names from pane and block IDs, use on-demand Tern help and inspection instead of duplicating the CLI, and direct agents to close only the session they created for the check.

#### Scenario: Verify skill and rule discovery in a new session

- **WHEN** an agent checks a candidate plugin through a fresh Tern-managed OMP session
- **THEN** it uses command help and Tern inspection to create and identify the intended session, observes loaded skills and rules there, and closes that session without closing a borrowed pane
