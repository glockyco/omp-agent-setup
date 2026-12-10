# Spec Delta

## ADDED Requirements

### Requirement: External repository authorization

The commit policy SHALL direct agents to follow an external repository's own rule for when to commit, open pull requests or release, because the repository may reserve those actions. Where that rule requires a request, agents SHALL prepare and verify the change without committing.

#### Scenario: Upstream requires a commit request

- **WHEN** an agent changes a repository whose AGENTS.md requires an explicit request before committing
- **THEN** the agent leaves the verified change uncommitted until asked
