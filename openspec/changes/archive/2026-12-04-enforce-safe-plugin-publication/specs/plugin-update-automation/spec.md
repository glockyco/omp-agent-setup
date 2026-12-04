## MODIFIED Requirements

### Requirement: Enforced cross-system checks

Main protection SHALL apply to all actors, including administrators and automation. It SHALL require up-to-date branches and the Linux, Windows and shared OpenSpec CI contexts. It SHALL also require the Nix OpenSpec context while the retained Nix interface has consumers. Force-push and branch deletion SHALL remain disabled.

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

### Requirement: Deliberate runtime release

Plugin behavior, native release-tool pins and retained `llm-agents` changes SHALL require human review, applicable gates and explicit authorization before publication or downstream consumption. Runtime releases SHALL use native marketplace delivery. An authorized merge into the marketplace's default branch SHALL publish the versioned release. Its tag SHALL identify the published commit without controlling host availability.

#### Scenario: Merge a behavior update

- **WHEN** a reviewed runtime release passes all applicable pre-merge gates and its merge is explicitly authorized
- **THEN** merging it into the default branch makes the new release available to marketplace refresh immediately, even before tagging
- **AND** CI on a default-branch push detects problems after publication and does not replace the pre-merge gate
- **AND** authentication and elevated host operations remain interactive
- **AND** behavior-changing pushes, merges and release tags require explicit authorization

#### Scenario: Verify the new deployment

- **WHEN** isolated installed-release CI verifies a candidate through the native manager
- **THEN** a fresh isolated OMP session observes the advertised version, complete capabilities and always-applied rules in the system prompt
- **AND** no manual fresh-session check on macbook-pro or Korolev is required for routine release acceptance
- **AND** nix-config owns hourly host plugin upgrades independently of tagging
- **AND** hosts do not use wrappers or Nix runtime packages or pins to deliver the plugin
- **AND** publication and plugin upgrades do not implicitly update upstream OMP or vice versa

#### Scenario: Official binary CI finishes

- **WHEN** release verification completes with an isolated official OMP binary
- **THEN** Korolev's Tern-managed executable and real OMP state remain unchanged
- **AND** actual host UI acceptance for changed visual behavior remains required and separate from routine installed-release CI evidence

#### Scenario: Safe development update is eligible for preset automerge

- **WHEN** Renovate proposes a minor, patch or lockfile development update
- **THEN** the repository does not override the shared preset's automerge or release-age policy
- **AND** Bun retains its three-day resolution gate
- **AND** a dependency merge does not publish a plugin release or upgrade a host

### Requirement: Version-signalled marketplace releases

Distributed releases SHALL declare the same semantic version in the personal catalog entry, payload manifest and root manifest. Runtime, generated-adapter, catalog LSP or compatibility changes SHALL bump it in the same reviewed revision. Development and repository documentation changes MAY leave it unchanged. The gate SHALL detect candidate runtime changes from the merge base and reject any whose version is not newer than the current base tip.

#### Scenario: A newer release is published

- **WHEN** all three declared versions are raised together and the reviewed release is published
- **THEN** catalog refresh makes the newer personal release available to OMP's version-based update detection
- **AND** explicit user-scoped upgrade installs that advertised version
- **AND** a marketplace metadata version or source commit alone does not replace the personal catalog entry's version signal

#### Scenario: Runtime content changes without a bump

- **WHEN** a release revision changes distributed runtime content but leaves its catalog version unchanged or older
- **THEN** the release gate fails rather than publishing changed content under the prior version

#### Scenario: Two pull requests choose the same release version

- **WHEN** one runtime release reaches the base branch and another runtime candidate from their older common ancestor proposes the same version
- **THEN** the release gate rejects the second candidate until its matching version declarations exceed the version at the current base tip

#### Scenario: Version sources disagree

- **WHEN** the personal catalog entry, payload manifest and root manifest do not all declare the same release version
- **THEN** the release gate fails and identifies the mismatch

#### Scenario: Roll back a bad release

- **WHEN** publication of known-good content as a newer corrective release is authorized
- **THEN** the ordinary catalog-refresh and user-scoped upgrade procedure installs it
- **AND** no published tag or same-version cache content is rewritten as the rollback mechanism

### Requirement: Single pull request per release

Each plugin runtime release SHALL use one pull request containing the implementation, matching catalog, payload and root manifest version bumps, and its completed archived OpenSpec change. An immutable version tag SHALL mark the published commit. Release completion SHALL NOT require a separate archive pull request or routine manual per-host installation, upgrade or fresh-session smoke checks.

#### Scenario: Review a runtime release

- **WHEN** a runtime release pull request is ready to merge
- **THEN** its implementation, matching version bumps, accepted specs and archived change are reviewed together after applicable checks pass
- **AND** no later archive pull request or routine two-host smoke is needed

#### Scenario: Documentation-only update

- **WHEN** a pull request changes repository documentation or accepted procedure without changing the distributed runtime
- **THEN** its plugin version may remain unchanged
