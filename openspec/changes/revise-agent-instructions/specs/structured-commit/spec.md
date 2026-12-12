# Spec Delta

## MODIFIED Requirements

### Requirement: Foreign repository message guidance

The commit policy SHALL have agents use a foreign project's CONTRIBUTING, AGENTS.md, pull request template and recent history for commit subjects and pull request titles and bodies. Causal commit bodies and explicit push authorization still apply. Atomic checkpoints apply where the project lets agents commit without a request.

#### Scenario: Prepare a contribution to another project

- **WHEN** a foreign project uses a non-Conventional subject and a pull request template
- **THEN** the agent follows its documented subject, title and body conventions instead of imposing the personal grammar
- **AND** the agent prepares an atomic commit with a causal body where the project allows it and does not push without a request

## ADDED Requirements

### Requirement: External repository authorization

The commit policy SHALL direct agents to follow an external repository's own rule for when to commit, open pull requests or release, because the repository may reserve those actions. Where that rule requires a request, agents SHALL prepare and verify the change without committing.

#### Scenario: Upstream requires a commit request

- **WHEN** an agent changes a repository whose AGENTS.md requires an explicit request before committing
- **THEN** the agent leaves the verified change uncommitted until asked
