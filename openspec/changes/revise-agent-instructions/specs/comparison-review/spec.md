# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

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
