## MODIFIED Requirements

### Requirement: Enforced cross-system checks

Main protection SHALL apply to all actors, including administrators and automation. It SHALL require up-to-date branches and the Linux, Windows, shared OpenSpec and Renovate policy CI contexts. It SHALL also require the Nix OpenSpec context while the retained Nix interface has consumers. Force-push and branch deletion SHALL remain disabled.

#### Scenario: A required check fails

- **WHEN** an update pull request has a failing required job
- **THEN** GitHub prevents the pull request from merging

#### Scenario: The base advances after the checks pass

- **WHEN** the default branch advances while a pull request still has passing checks against an older base
- **THEN** GitHub prevents merge until the pull request is up to date and its required checks pass again

#### Scenario: Windows check fails while Unix checks pass

- **WHEN** native Windows CI detects a process, path, hook, or release-gate regression while the Linux job passes
- **THEN** branch protection still prevents merge for humans and automation
- **AND** no platform skips the affected observable gate merely because a Unix fixture is unavailable

#### Scenario: Path classification selects native checks

- **WHEN** a pull request needs native checks
- **THEN** both host jobs run equivalent formatting, type, dead-code, audit, release-tree/version, behavior/coverage, adapter-freshness and isolated installed-release checks without Nix

#### Scenario: A change breaks the shared Renovate policy

- **WHEN** a pull request leaves lock file maintenance without a release-age gate or splits versions that must change together
- **THEN** the Renovate policy context fails and GitHub prevents the merge
