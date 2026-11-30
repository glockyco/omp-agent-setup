## MODIFIED Requirements

### Requirement: Deliberate runtime release

Automated dependency updates SHALL stop after tested pull-request creation. A plugin behavior or `llm-agents` change SHALL require human review, the applicable existing development and cross-system gates, and explicit owner-authorized publication before downstream consumption. Runtime releases SHALL use the native marketplace install/upgrade procedure and fresh upstream OMP sessions in Tern, not downstream Nix runtime-pin updates, a wrapper, or activation of a plugin package.

The downstream host SHALL retain its previous deployment until its own applicable release checks pass. Authentication and elevated host operations SHALL remain owner-assisted; pushes, merges, and release tags SHALL require explicit owner authorization. Publication and plugin upgrades SHALL NOT implicitly update upstream OMP or vice versa.

#### Scenario: Merge a behavior update

- **WHEN** a reviewed dependency update changes runtime behavior
- **THEN** no automation activates it on the workstation before the downstream release procedure succeeds
- **AND** the release is versioned, reviewed and explicitly authorized for publication before nix-config consumes it

#### Scenario: Verify the new deployment

- **WHEN** an owner upgrades the published personal plugin through the native manager
- **THEN** a fresh upstream OMP session in Tern observes the advertised installed version and exercises the changed capability
- **AND** no wrapper or Nix runtime-package activation is needed to expose the plugin

## ADDED Requirements

### Requirement: Version-signalled marketplace releases

The personal catalog entry and payload manifest SHALL declare the same semantic release version. Runtime-content, generated-adapter, catalog LSP or compatibility changes SHALL bump it in the same reviewed revision. Development-only or documentation-only changes MAY leave it unchanged. Marketplace metadata or a commit alone SHALL NOT replace the version signal. Published tags SHALL remain immutable and identify the reviewed release commit.

#### Scenario: A newer release is published

- **WHEN** the catalog entry and payload version are raised together and the reviewed release is published
- **THEN** catalog refresh makes the newer personal release available to OMP's version-based update detection
- **AND** explicit user-scoped upgrade installs that advertised version

#### Scenario: Runtime content changes without a bump

- **WHEN** a release revision changes distributed runtime content but leaves its catalog version unchanged or older
- **THEN** the release gate fails rather than publishing changed content under the prior version

#### Scenario: Version sources disagree

- **WHEN** the personal catalog entry and payload manifest declare different release versions
- **THEN** the release gate fails and identifies the mismatch

#### Scenario: Roll back a bad release

- **WHEN** the owner authorizes publication of known-good content as a newer corrective release
- **THEN** the ordinary catalog-refresh and user-scoped upgrade procedure installs it
- **AND** the corrective release restores the known-good runtime content
- **AND** no published tag or same-version cache content is rewritten as the rollback mechanism

### Requirement: Upgrade acceptance preserves deliberate state

The release gate SHALL test catalog refresh and upgrade to a newer fixture in a disposable profile. It SHALL verify the new installed version, complete capability discovery after a fresh load, and preservation of disabled state, selected features and manager settings. Documentation SHALL distinguish targeted reinstallation from newer-version detection and require catalog refresh before explicit user-scoped upgrade.

#### Scenario: Upgrade a disposable candidate

- **WHEN** the gate refreshes a candidate catalog to a newer declared version and upgrades `personal@glockyco` in user scope
- **THEN** the installed registry and a fresh capability load use the newer version
- **AND** the gate proves all declared capabilities remain available when the plugin is enabled
- **AND** neither startup notifications nor all-plugin partial-success output counts as release acceptance

#### Scenario: Upgrade an intentionally disabled plugin

- **WHEN** an installed personal plugin is disabled before the gate upgrades it
- **THEN** its disabled state and persisted feature/settings selections remain unchanged
- **AND** the gate does not mistake disabled discovery for missing installed release assets
