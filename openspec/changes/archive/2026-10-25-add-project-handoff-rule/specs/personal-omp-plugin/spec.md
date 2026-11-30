## ADDED Requirements

### Requirement: Project handoff rule

The plugin SHALL ship an always-applied handoff rule for project, paper and supervision work. Before starting, agents SHALL read `Resume here:` in the matching personal notes vault item. Find repository items by their repository URL in `links`. Before finishing, agents SHALL write the current state and next step and update dated tasks for dated steps. Delegate vault changes and commits to the notes skill without copying its procedure. Skip the handoff when no note matches.

#### Scenario: Start a repository session

- **WHEN** OMP starts with the manager-installed personal plugin in a repository without loading the notes skill
- **THEN** its system prompt contains the Project handoff rule
- **AND** the rule directs the agent to search the notes vault for the repository URL and read the matching note's handoff before work

#### Scenario: Finish work with a matching note

- **WHEN** a session finishes work on a project, paper or supervision with a matching vault note
- **THEN** the rule directs the agent to replace the handoff with the current state and next step, update dated tasks for dated steps, and follow the notes skill to change and commit the vault
- **AND** the updated handoff lets a fresh session continue without other context

#### Scenario: Work without a matching note

- **WHEN** no note exists for the work
- **THEN** the rule directs the agent to skip both reading and updating the handoff
