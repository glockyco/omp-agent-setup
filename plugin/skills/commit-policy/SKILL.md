---
name: commit-policy
description: Create, preview, amend or review atomic Git commits. Read after a coherent, verified unit of work or when preparing a contribution.
---

# Commit policy

## Create verified checkpoints

The personal policy says when to commit. A repository whose `origin` isn't owned by `glockyco` decides for itself whether you may commit, open a pull request or release, because a project can reserve those steps for its maintainers or for an explicit request. Follow its AGENTS.md or CONTRIBUTING. Where it requires a request, prepare and verify the change and leave it uncommitted until asked.

Before each commit:

1. Inspect the working tree.
2. Stage only changes owned by the current task.
3. Inspect the staged diff.
4. Confirm that the staged change has one subject and that applicable checks pass.
5. Call `personal_commit`.

If you cannot separate another task's changes safely, wait. Only the private vault backup follows the [notes skill](skill://notes) for what may be staged and pushed without a request.

## Preserve useful history

Create a new commit when later work makes a distinct correction or improvement to a valid checkpoint. This preserves the development sequence and gives the user a rollback point.

Amend only when the user requests it or when the immediate commit does not yet represent the intended atomic action. Do not amend a valid checkpoint only to make the final history appear perfect.

## Write the message

In a repository without `origin` or with a GitHub `origin` owned by `glockyco`, use this subject form:

```text
type[(scope)]: imperative summary
```

Explain breaking changes in the body rather than marking the subject.

For other origins, consult the project's CONTRIBUTING, AGENTS.md, pull request template and recent history for commit subjects and pull request titles and bodies. Keep the causal body and no-push rules, and commit only where the project allows it, as described above.

The repository's hooks and CI define its permitted types, scopes, generated-file rules, and release policy. Do not repeat them here.

Every commit needs a body that explains **why** the change exists: the failure, constraint, invariant, or need behind it. Do not just list edited files or restate the subject. Name the work a commit does, not its task number in a plan, because task numbers repeat across changes and plans get renumbered.

Weak body:

```text
Update the configuration and tests.
```

Causal body:

```text
The wrapper loaded writable plugin paths, so a generation could not reproduce
the same agent behavior. Pin the plugin output so rollback restores the same
capabilities.
```

### Give the reason, not the requester

A request is not a reason. Do not write "as requested", "per feedback", or "the user asked". State the reason directly.

Weak body:

```text
The owner found the paragraph incoherent, so rewrite it as requested.
```

Better body:

```text
The paragraph used "generation" for both Nix generations and OMP source
generations, so the rollback claim was ambiguous. Name each generation
explicitly.
```

## Use structured transport

Use `personal_commit` for preview, commit, and amend. Pass the subject and body as separate structured fields. Do not put escaped `\\n` sequences in either field.

Use the absolute work tree path for `repo` when you name a target, even for preview. Omit it to use the OMP session directory, not the current shell directory. Check the verified root in the tool result.

Preview checks the work tree without mutating it. Commit and amend honor Git hooks. Stage with Git first because the tool does not stage or push.
