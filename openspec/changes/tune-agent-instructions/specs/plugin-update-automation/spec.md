# Plugin update automation delta

## MODIFIED Requirements

### Requirement: Single Bun toolchain

The repository SHALL select one exact native Bun version through `.bun-version` for local Linux, macOS and Windows checks and hosted Linux and Windows native CI. Neither path SHALL require Nix. CI SHALL read that pin and local checks SHALL reject a different version. Renovate's Bun constraint SHALL be an enforced mirror of the pin. Frozen lock-file installation SHALL remain required.

#### Scenario: Compare local and CI execution

- **WHEN** a local checkout or a hosted native runner executes the documented release gate
- **THEN** all development commands resolve native Bun at the version named by the same `.bun-version`
- **AND** no command requires the Nix development shell

#### Scenario: Local Bun version differs

- **WHEN** the installed development Bun does not match the repository pin
- **THEN** checks fail with the expected and observed versions rather than silently running another toolchain

#### Scenario: Renovate updates Bun

- **WHEN** Renovate proposes a newer development Bun
- **THEN** the pin, mirrored lock-file-writing constraint and any regenerated lock file are reviewed together
- **AND** a stale mirrored constraint fails CI

#### Scenario: Find the hosted checks

- **WHEN** a reader looks up the repository's native CI coverage
- **THEN** the instructions direct them to the Linux and Windows gates and distinguish local macOS support from hosted checks
