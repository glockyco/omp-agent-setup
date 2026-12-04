## ADDED Requirements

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
