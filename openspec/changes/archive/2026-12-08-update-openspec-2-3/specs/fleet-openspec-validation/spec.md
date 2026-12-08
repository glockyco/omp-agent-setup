## MODIFIED Requirements

### Requirement: One repository-owned CLI selection

Native generation, reusable validation and retained Nix execution SHALL use the exact OpenSpec release selected by one repository-owned npm dependency. Its npm consumers SHALL run on a Node version supported by the CLI. Unrelated flake updates SHALL NOT change the CLI selection. Nix source and dependency inputs SHALL be fixed and verifiable. Existing `lib.openspecCheck` consumers SHALL retain their interface and artifact-only source boundary.

#### Scenario: An upstream flake input changes OpenSpec

- **WHEN** a lock refresh selects an upstream input containing another OpenSpec version
- **THEN** repository Nix generation and validation still execute the repository-selected CLI
- **AND** retained consumers need no CLI dependency or interface change

#### Scenario: A Nix packaging lock is stale

- **WHEN** the vendored npm lock identifies a different package or version than the canonical dependency
- **THEN** validation rejects that packaging input before claiming toolchain parity

#### Scenario: The package's Node floor changes

- **WHEN** OpenSpec is selected at 2.3.0
- **THEN** the native generator, reusable workflow and retained Nix package use Node 22.20.0 or newer
