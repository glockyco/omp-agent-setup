# comparison-review Specification

## Purpose

Review unsettled visible choices in private, separate trials from approval, and use Plannotator for questions and decisions.

## Requirements

### Requirement: Compare options rule

The always-applied personal policy SHALL carry a one-line pointer to `compare-options` for unsettled visible wording and design choices, instead of a separate rule file. The pointer SHALL keep variants in a private preview until the choice is approved. The skill SHALL own the examples, including project posts and text within other or delegated work.

#### Scenario: Load the rule

- **WHEN** OMP starts a session or subagent with the manager-installed personal plugin in any working directory
- **THEN** the system prompt carries the personal policy's pointer to `compare-options`

#### Scenario: Write a gallery item

- **WHEN** an agent drafts a gallery item about a game project and its wording is an unsettled choice
- **THEN** the pointer directs it to the `compare-options` skill before changing the version that will ship

#### Scenario: Write a post about another project

- **WHEN** an agent drafts a post about a non-game project and its framing is unsettled
- **THEN** the pointer directs it to the `compare-options` skill before changing the version that will ship

### Requirement: Compare options skill

The plugin SHALL ship `compare-options` for unsettled visible wording and design choices that materially affect what readers see, understand or do. Ordinary drafting, applying exact approved text and deterministic corrections SHALL NOT require a comparison. The skill SHALL offer a short path for small wording choices and a full path for larger ones. How a project establishes facts about a game's behavior belongs to that project's repository rules, not to this skill.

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

### Requirement: Short wording comparison

For one visible label, button caption or sentence that does not change layout, the skill SHALL use the short path. It SHALL present two or three proposed versions plus the current text, checked against written project text rules and approved wording. It SHALL use one question card and one screenshot at the usual width without requiring references or screenshots at multiple widths.

#### Scenario: Revise one button caption

- **WHEN** the caption changes without moving the layout
- **THEN** the skill directs the agent to show two or three options plus the current text, a recommendation and one question card with one in-place screenshot at the usual width
- **AND** it does not require a reference search or breakpoint captures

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

### Requirement: Follow-up questions in Plannotator

The `compare-options` skill SHALL have the agent reopen the decision in Plannotator before applying a version that materially changes the approved choice. Earlier approved parts remain in force unless the answer changes them. Chat is permitted only under the question card fallback.

#### Scenario: A fact changes the approved option

- **WHEN** a lab run shows that the approved option's claim does not hold
- **THEN** the agent opens a new comparison in Plannotator before applying the materially changed option

### Requirement: Questions in Plannotator

The personal policy SHALL have agents ask for decisions, approvals and answers in Plannotator. The `question-cards` skill SHALL own the card formats and delivery independently of visual comparison. Decision and approval cards SHALL name a recommendation when evidence supports one. Open-ended cards SHALL NOT invent options or a recommendation. Opening a card or receiving comments SHALL NOT grant approval. Chat is allowed only when Plannotator cannot open, naming the file.

#### Scenario: A decision comes up during work

- **WHEN** an agent needs approval for a specific action
- **THEN** the card names the action, lets the recipient decline and requires an explicit answer before the action

#### Scenario: A missing fact blocks a workflow

- **WHEN** an agent must ask for a fact and cannot infer its answer from the source
- **THEN** it can use an open-ended card from the `question-cards` skill without loading the comparison skill or choosing a recommendation

#### Scenario: The skill matches the moment of asking

- **WHEN** an agent reads the skill listing while it needs the person's approval, decision or answer, including a yes-or-no approval before publishing
- **THEN** the `question-cards` description matches that moment, so the agent reads the skill before it asks

### Requirement: One topic per announcement

The `compare-options` skill SHALL have the agent keep one topic in one post, with several images when needed and its link once, because readers should not piece one announcement together from several.

#### Scenario: Announce one topic with several images

- **WHEN** an agent prepares one announcement that needs several images and a link
- **THEN** the skill directs it to keep the topic and images in one post with the link once

### Requirement: Private previews preserve the artifact

The `compare-options` skill SHALL keep unapproved variants in an isolated file or preview. Opening a review SHALL NOT authorize changing the file, page or draft that will ship, even before publication. Unapproved variants SHALL NOT be committed, pushed or deployed as verified work.

#### Scenario: An unpublished cover needs a design choice

- **WHEN** the agent is comparing two possible cover lines for an unpublished document
- **THEN** it shows the lines in private previews and leaves the document that will ship unchanged until the answer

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

### Requirement: Comparison at the proposed edit

The `compare-options` description SHALL make the skill apply before the agent proposes or applies a material change to visible wording, layout or framing while the choice is open, including a departure from an approved version, and not only when the person asks for a comparison.

#### Scenario: An agent is about to change approved copy

- **WHEN** an agent's next edit would materially change visible text the person approved
- **THEN** the skill's trigger applies before the edit and the change goes to a private preview

### Requirement: Answerable question cards

A decision, approval or question card SHALL contain everything needed to answer it without the chat: the current state, the proposal, the feedback it addresses, every candidate the decision depends on and, for visual changes, the matching views or the live preview.

#### Scenario: Review of feedback-driven changes

- **WHEN** an agent asks the person to approve changes made in response to feedback
- **THEN** the card lists that feedback beside each change

### Requirement: Reachable question cards

When a decision, approval or answer needs the person, the agent SHALL open its card in Plannotator and check that the card is there with the material needed to answer it. This SHALL include a yes-or-no approval, because a question in chat leaves out the material the card shows and does not return the answer through the review. If Plannotator cannot open it, the agent SHALL name the card file and the open decision, because a card the person cannot open cannot collect an answer.

#### Scenario: Approval before publishing

- **WHEN** a step needs the person's approval before it publishes
- **THEN** the agent asks in a Plannotator card that shows what will be published and waits for the answer
- **AND** it does not ask for the approval in chat while Plannotator can open

#### Scenario: The person cannot find the review

- **WHEN** the person says they see no open review for a decision the agent is waiting on
- **THEN** the agent lists its open reviews, reopens the card or opens a new one, and names its link and the decision it holds

### Requirement: Question cards held in the main session

The plugin SHALL hold the main session to question cards, because agents skip the card for questions they judge small. A reply that asks the person something in a turn that opened no Plannotator review SHALL continue the turn once with a reminder, and the main session's ask tool SHALL be refused.

#### Scenario: A question in the reply

- **WHEN** the main session's last reply asks the person something and its turn opened no Plannotator review
- **THEN** the turn continues once with a reminder to ask through a question card, or to end the turn when the reply waits for nothing or the question already waits in an open card
- **AND** the reminder tells the agent not to turn a decision it already made into a question
- **AND** the stop after that continuation ends the turn

#### Scenario: The ask tool

- **WHEN** the main session calls the ask tool
- **THEN** the call is refused with the route to a question card
