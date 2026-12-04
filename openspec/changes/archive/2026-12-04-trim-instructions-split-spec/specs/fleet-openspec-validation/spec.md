## ADDED Requirements

### Requirement: Generated adapter freshness

Native Linux and Windows CI SHALL compare the transformed skills and support files byte for byte with output from the centrally pinned npm generator, without Nix or checkout mutation. Adapter changes SHALL fail the release gate until reviewed and committed. The sync command SHALL be the sole writer of the generated skills and support files. Repository formatting SHALL NOT rewrite them. Consumers SHALL NOT use adapter freshness as artifact validation.

#### Scenario: OpenSpec changes generated instructions

- **WHEN** the pinned OpenSpec package and repository transform would rewrite a generated skill or reference file in the payload
- **THEN** the release gate fails and identifies the generated adapter drift

#### Scenario: Payload is current

- **WHEN** the pinned generator and transform reproduce the payload exactly
- **THEN** the release gate passes and the working tree is unchanged

#### Scenario: A generated adapter is missing from the payload

- **WHEN** the payload lacks a skill or reference file the generator produces
- **THEN** the release gate fails

#### Scenario: Native Windows adapter check

- **WHEN** the native Windows contributor or runner checks adapter freshness with the pinned generator
- **THEN** a disposable project root reproduces and compares all generated skills and their support files without Nix or WSL
- **AND** extra or missing generated files and a remaining commands directory fail

#### Scenario: Formatter runs over the repository

- **WHEN** the repository's formatter runs across tracked files
- **THEN** it does not modify the generated payload

## MODIFIED Requirements

### Requirement: Every repository holding OpenSpec artifacts is verified

A repository that contains an `openspec/` directory SHALL fail its continuous integration when an artifact is invalid under strict validation, or when an archived change contains an unchecked task.

The same verification SHALL be reproducible on Linux, macOS, and native Windows with a matching host-owned CLI, without Nix or network access.

#### Scenario: Invalid artifact reaches the default branch

- **WHEN** a repository holding OpenSpec artifacts contains an artifact that fails strict validation
- **THEN** its continuous integration fails
- **AND** the failure identifies the artifact

#### Scenario: Change archived with unfinished work

- **WHEN** an archived change in such a repository contains an unchecked task
- **THEN** its continuous integration fails
- **AND** the failure names the change and the count of unchecked tasks
- **AND** this repository's plugin release gate also fails when the archived change is here

#### Scenario: An active change has invalid scenarios or task numbering

- **WHEN** an active change's scenarios or task numbering fail strict validation
- **THEN** the artifact gate fails rather than checking only archived task completion

#### Scenario: Reproducing a failure locally

- **WHEN** a maintainer runs the documented host-local checks with the same already-fetched CLI version as CI
- **THEN** the same verification runs without Nix or network access
- **AND** it reports the same result as continuous integration
- **AND** documented hooks require archive-validation support without installing a consumer-owned CLI pin

#### Scenario: Host-local OpenSpec lacks archive support

- **WHEN** the host CLI's validation help does not advertise `--archived`
- **THEN** the local hook fails explicitly rather than accepting only active validation

#### Scenario: Host and CI versions differ

- **WHEN** a maintainer compares the host's OpenSpec version with the advertised shared-workflow version and they differ
- **THEN** the guidance reports the mismatch and directs correction through host tooling ownership
- **AND** it does not silently download a repository-selected CLI or claim result parity

### Requirement: One definition, consumed rather than copied

This repository SHALL expose portable CI verification through `.github/workflows/openspec.yml` with `on: workflow_call`. Consumers SHALL reference a reviewed immutable full commit SHA rather than copy the implementation. `lib.openspecCheck` and the central flake update target SHALL remain operational until `phd-thesis` and `test-generalization` adopt portable validation on their published default branches.

#### Scenario: The verification changes

- **WHEN** the commands or flags in the shared definition change
- **THEN** a consuming repository picks the change up by updating its reviewed workflow reference or retained flake lock
- **AND** no file describing a private validation implementation is edited in that repository

#### Scenario: A repository adopts the verification

- **WHEN** a repository adopts the shared reusable workflow
- **THEN** it declares a job-level workflow reference and optionally its artifact root
- **AND** it states nothing about which validation commands run in CI
- **AND** it copies no validation commands, flags, or CLI installation

#### Scenario: No repository keeps its own implementation

- **WHEN** consumer CI configurations are searched for the validation commands
- **THEN** they appear only in the shared definition, not in consumer CI implementations
- **AND** documented host-local hooks are not mistaken for an independently owned validator
- **AND** local hooks may contain only the documented host-local command sequence

#### Scenario: Unmigrated Nix consumer still runs

- **WHEN** a named consumer still references `lib.openspecCheck` during the migration period
- **THEN** its strict and archive-completeness check remains available with its existing input lock
- **AND** publishing the portable workflow does not remove that interface

#### Scenario: Retire the legacy interface

- **WHEN** a later change proposes removing the retained flake interface and deregistering the central update target
- **THEN** that change records each remaining consumer's reviewed full workflow SHA, passing portable validation and removal of its legacy check and external adapter-freshness wiring
- **AND** the interface is removed and the target deregistered only in a separately accepted flake-removal change
