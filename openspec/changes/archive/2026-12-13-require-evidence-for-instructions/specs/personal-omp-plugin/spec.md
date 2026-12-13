# Spec Delta

## ADDED Requirements

### Requirement: Evidence for new instructions

The repository's agent guide SHALL tell agents to ask the owner before adding a skill or an always-loaded rule to the plugin, and to show the real sessions where agents fail without it, a run without it and what neither the model nor OMP's prompt already covers. A synthetic trial SHALL NOT on its own justify an addition.

#### Scenario: A trial fails and a skill would make it pass

- **WHEN** an agent working on this repository sees a synthetic trial fail and drafts a new skill to make it pass
- **THEN** the guide directs it to show the owner the real sessions with the same failure, a run without the skill and what the model and OMP's prompt don't cover, and to wait for approval before the skill ships
