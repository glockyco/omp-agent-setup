# Tasks

## 1. CLI selection and installed workflow

- [x] 1.1 Refresh npm and Nix inputs and verify that the packaged CLI reports 2.3.0.
- [x] 1.2 Rebase adapter transforms on the new generated text. Check that the generated workflows preserve root, consent and archive gates and do not execute lifecycle actions.
- [x] 1.3 Regenerate skills and version mirrors, review the resulting diff, and bump all three release declarations together. Run the adapter freshness and release checks.

## 2. Validation

- [x] 2.1 Pass strict change validation and the fast local gate before archive.

## Workflow follow-up

- Archive the validated change through the CLI and include the refreshed accepted specs in the release changeset.
