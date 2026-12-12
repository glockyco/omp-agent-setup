# Proposal

## Why

Merged work left its traces behind. A cleanup on 2026-12-12 deleted merged branches in five repositories on the Mac and Korolev, two finished worktrees, an empty worktree folder and four identical stashes. Agents had created them for their own pull requests, and no instruction said who removes them once the work is merged, so nobody did. GitHub's automatic head-branch deletion and Git's fetch pruning now remove the remote branches and their tracking refs, but no setting removes a local worktree, branch or stash.

## What Changes

- The personal policy's finishing rules tell an agent to remove the worktree, local branch and stash it created for a pull request once that pull request is merged, unless they hold work that isn't on `main`, and to say what it kept.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `personal-policy`: closing out merged work includes removing the agent's own worktree, branch and stash.

## Impact

One sentence in `plugin/rules/personal-policy.md`. It ships with the plugin's next release.
