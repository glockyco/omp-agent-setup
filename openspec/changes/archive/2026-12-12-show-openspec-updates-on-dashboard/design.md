# Design

## Context

The shared Renovate preset groups minor and patch updates and automerges that group. OpenSpec needs approval without transferring that policy to unrelated dependencies.

## Goals / Non-Goals

Keep update discovery separate from the coordinated change. Do not select or install a new version as part of this change.

## Decisions

Give OpenSpec its own Renovate group and turn off automerge for that group. Approval then applies only to OpenSpec, and opening an approved branch does not transfer ownership of the coordinated update to Renovate. Keep the inherited release-age policy unchanged.

## Risks / Trade-offs

Approving the dashboard entry can create a dependency-only branch. The README directs maintainers to use the entry as a release notice and perform the coordinated update instead.
