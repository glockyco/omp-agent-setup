## ADDED Requirements

### Requirement: Scoped vault runtime state

The plugin SHALL keep vault profiles, approvals, cached unlock keys, `bw` data and delivery files beneath `~/.omp/vault/` only as specified by vault-access. It SHALL NOT write unrelated OMP state, store credentials in the payload, install Bitwarden, or create a second delivery owner.

#### Scenario: Load without Bitwarden

- **WHEN** the manager-installed plugin loads with no `bw` on PATH
- **THEN** all extension factories and non-vault capabilities remain discoverable
- **AND** the vault capability explains its missing host prerequisite only when used
- **AND** loading does not create a logged-in profile or prompt for credentials

#### Scenario: Installed vault capability verification

- **WHEN** the isolated release gate loads the installed candidate
- **THEN** it verifies vault tool registration from the installed cache without a real vault or provider credential
- **AND** every vault state path stays within the redirected disposable home
- **AND** absence or damage of the vault extension fails the gate
