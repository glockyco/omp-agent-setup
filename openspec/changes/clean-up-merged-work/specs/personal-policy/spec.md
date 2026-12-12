# Spec Delta

## ADDED Requirements

### Requirement: Remove merged work's leftovers

Once a pull request of theirs is merged, agents SHALL remove the worktree, local branch and stash they created for it unless these hold work that is not on `main`, and SHALL report what they kept.

#### Scenario: A pull request of the agent is merged

- **WHEN** a pull request that an agent opened from its own worktree, branch or stash is merged
- **THEN** the policy directs the agent to remove them unless they hold work that isn't on `main`, and to say what it kept
