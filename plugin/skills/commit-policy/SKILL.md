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

For other origins, follow the project's CONTRIBUTING, AGENTS.md, pull request template and recent history for subjects, bodies, language and pull request titles and bodies. Where its history has subject-only commits, as in an Overleaf project shared with co-authors, write subject-only commits. Keep the no-push rule, and commit only where the project allows it, as described above.

The repository's hooks and CI define its permitted types, scopes, generated-file rules, and release policy. Do not repeat them here.

In a repository without `origin` or with a `glockyco` GitHub `origin`, every commit needs a body that explains **why** the change exists: the failure, constraint, invariant, or need behind it. The tool rejects a commit without one there. Name the work a commit does, not its task number in a plan, because task numbers repeat across changes and plans get renumbered.

Write the body as a colleague would, in a few plain sentences:

- Don't restate the diff or list what each line changed.
- Don't describe people in the third person, by role or background, such as "contributors", "engineers" or "Johann works on this as SCCH staff". Name a person only when the reader needs it, as in "Apply Alexander's comments".
- Don't justify a change with who made it or what they did elsewhere.

Weak message in an Overleaf paper whose history has no bodies:

```text
Add SCCH affiliation and COMET acknowledgment

Johann works on the resubmission as SCCH staff, so he carries the
University of Klagenfurt and SCCH affiliations and the paper names
SCCH's COMET funding, as in his other recent papers.
```

Better message there:

```text
Add SCCH affiliation and COMET acknowledgment
```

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

Use `personal_commit` for preview, commit, and amend. Pass the subject and body as separate structured fields, and omit the body for a subject-only commit. Do not put escaped `\\n` sequences in either field.

Use the absolute work tree path for `repo` when you name a target, even for preview. Omit it to use the OMP session directory, not the current shell directory. Check the verified root in the tool result.

Preview checks the work tree without mutating it. Commit and amend honor Git hooks. Stage with Git first because the tool does not stage or push.
