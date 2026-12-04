# Design

## Context

The marketplace resolves the default branch and uses the catalog version to detect upgrades. A tag does not control exposure.

## Decisions

- Keep the complete three-dot diff for PR path classification and give the payload directory precedence over Markdown suffixes. Repository-only Markdown and OpenSpec artifacts still skip both native jobs.
- Use the merge base to detect candidate delivery changes and the current base tip as the version floor. Check root, payload and catalog parity before deciding whether runtime changed.
- Require up-to-date branches to close the race between CI and merge. Require the existing Nix OpenSpec context while the Nix interface has consumers. Main-push validation detects regressions after publication and does not replace pre-merge protection.
- Treat the authorized merge as publication and tag the published commit for traceability. A second publication ref would add a second operation without an independent rollout requirement.

## Risks

CI cannot change branch protection. The protection settings must be applied before merging runtime releases under this policy.
