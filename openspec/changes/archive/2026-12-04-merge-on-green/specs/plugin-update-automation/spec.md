## MODIFIED Requirements

### Requirement: Deliberate runtime release

Plugin behavior, native release-tool pins and retained `llm-agents` changes SHALL require human review and applicable gates before publication or downstream consumption. Green required checks SHALL authorize the merge of a requested pull request. Runtime releases SHALL use native marketplace delivery. A merge into the marketplace's default branch SHALL publish the versioned release. Its tag SHALL identify the published commit without controlling host availability.

#### Scenario: Merge a behavior update

- **WHEN** a requested runtime release pull request passes all required checks against the current default branch
- **THEN** it merges without a separate approval, and merging it into the default branch makes the new release available to marketplace refresh immediately, even before tagging
- **AND** CI on a default-branch push detects problems after publication and does not replace the pre-merge gate
- **AND** authentication and elevated host operations remain interactive
- **AND** pushing a branch requires an explicit request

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

