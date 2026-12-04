## MODIFIED Requirements

### Requirement: CI verifies the retained Nix generator

GitHub CI SHALL execute the retained Nix CLI version check and compare the transformed generated skills and their assets byte for byte. A Nix-selected executable or skill drift SHALL fail that CI job independently of the native npm checks. The shared workflow SHALL validate this repository's artifacts in hosted CI without repeating the same validation in each native job or in the Nix generator job.

#### Scenario: Nix generation disagrees with committed adapters

- **WHEN** the actual Nix CLI produces transformed skills or reference files that differ from, are missing from, or are extra to the payload
- **THEN** the Nix CI job fails
- **AND** successful native npm checks do not turn the workflow green

#### Scenario: An artifact is invalid while both generators agree

- **WHEN** this repository's adapters are current but its OpenSpec artifacts are invalid
- **THEN** the shared workflow fails the change independently of the native and Nix generator jobs

## ADDED Requirements

### Requirement: Regeneration keeps retained adapter paths readable

OpenSpec adapter synchronization SHALL stage generated files before changing the payload. It SHALL publish each retained generated file without temporarily removing its path or exposing a partial write. It SHALL leave unchanged files in place and remove obsolete generated content without touching other skills.

#### Scenario: Read a retained skill during regeneration

- **WHEN** a payload reader opens a retained generated file while an adapter generation replaces it
- **THEN** the reader can open a complete old or new file at the same path
- **AND** the directory containing the file is not temporarily removed
