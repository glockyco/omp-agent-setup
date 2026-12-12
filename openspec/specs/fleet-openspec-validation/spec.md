# fleet-openspec-validation Specification

## Purpose

Define the validation every repository on this workstation applies to its own OpenSpec artifacts, and how this repository supplies that validation as one definition every repository consumes rather than copies.

## Requirements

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

### Requirement: The shared definition owns the pinned version

The shared CI definition SHALL pin an OpenSpec version supporting strict active validation and archived task completion. Its npm installation SHALL use a Node version supported by that OpenSpec release. Consumers SHALL select a workflow revision, not a CLI dependency, external CI installation or version input. Host-local commands SHALL use a separate host-owned installation.

#### Scenario: A consuming repository is inspected

- **WHEN** a consuming repository is searched for an OpenSpec CI CLI dependency
- **THEN** it declares none
- **AND** the version it validates with comes from the shared definition through its reviewed reference or retained flake lock

#### Scenario: Upgrading the version

- **WHEN** the OpenSpec version in the shared definition is raised
- **THEN** each consuming repository adopts it by updating the shared workflow reference or retained flake input
- **AND** no consuming repository is edited to name the new CLI version

#### Scenario: A candidate version lacks the archive check

- **WHEN** a version under consideration does not support validating archived task completion
- **THEN** it is rejected as a source for the shared definition
- **AND** the workflow fails when `openspec validate --help` lacks `--archived`

#### Scenario: The pinned CLI supports complete validation

- **WHEN** the workflow's CLI advertises archive support
- **THEN** it runs `openspec validate --all --strict --no-interactive` and `openspec validate --archived --strict --no-interactive` without an archive-disable option

#### Scenario: Caller tries to weaken the gate

- **WHEN** a consumer configures a call to the shared workflow
- **THEN** no supported input permits a CLI override, arbitrary commands, changed validation flags, or disabling archived checks

### Requirement: The verification reads only the artifacts

The shared definition SHALL validate only the caller's OpenSpec artifacts from its triggering checkout. Its optional repository-relative `openspec-root` input SHALL default to `.` and identify the directory containing `openspec/`. An absent artifact directory or root outside the checkout SHALL fail.

#### Scenario: A repository carries large unrelated files

- **WHEN** a repository containing large build outputs or documents is verified
- **THEN** only its OpenSpec artifacts are passed to artifact validation

#### Scenario: An unrelated file changes

- **WHEN** a file outside the OpenSpec artifacts changes
- **THEN** the retained Nix interface reuses its artifact-only result
- **AND** the portable CI job may rerun without changing the artifacts or requiring unrelated project dependencies
- **AND** only the retained Nix interface promises artifact-only cache reuse, not the reusable workflow

#### Scenario: Caller uses a nested OpenSpec root

- **WHEN** the caller provides a valid repository-relative `openspec-root` containing `openspec/`
- **THEN** the called workflow validates those artifacts from the caller's triggering checkout, not the workflow publisher's checkout

#### Scenario: Caller supplies an unavailable or escaping root

- **WHEN** the input is absolute, escapes the checkout, or contains no `openspec/`
- **THEN** the workflow fails clearly rather than silently validating nothing or another repository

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

### Requirement: Coordinated OpenSpec update artifacts

One npm dependency SHALL be the version-update target. Synchronization SHALL derive the reusable workflow and documented host-hook version mirrors from it and regenerate the OpenSpec skills. Checks SHALL reject stale, missing or ambiguous mirrors. The caller's manifest or a version input SHALL NOT select the shared validator's CLI. Renovate SHALL list newer OpenSpec releases on the Dependency Dashboard and require approval before opening a pull request.

#### Scenario: Update the canonical CLI pin

- **WHEN** the canonical npm version changes and synchronization runs
- **THEN** the workflow install mirror, both documented hook comparisons and diagnostics, and generated skills match that selection
- **AND** unrelated bytes remain unchanged

#### Scenario: A generated mirror drifts

- **WHEN** a mirror has another version or lacks a unique expected anchor
- **THEN** the native gate fails with the affected boundary identified
- **AND** malformed synchronization does not partially update other mirrors

#### Scenario: A new OpenSpec release appears

- **WHEN** Renovate finds a newer `@fission-ai/openspec` release
- **THEN** the Dependency Dashboard lists it separately from routine updates as pending approval
- **AND** Renovate opens no pull request without that approval and does not automatically merge an approved update
- **AND** the update happens only through the coordinated synchronization

### Requirement: CI verifies the retained Nix generator

GitHub CI SHALL execute the retained Nix CLI version check and compare the transformed generated skills and their assets byte for byte. A Nix-selected executable or skill drift SHALL fail that CI job independently of the native npm checks. The shared workflow SHALL validate this repository's artifacts in hosted CI without repeating the same validation in each native job or in the Nix generator job.

#### Scenario: Nix generation disagrees with committed adapters

- **WHEN** the actual Nix CLI produces transformed skills or reference files that differ from, are missing from, or are extra to the payload
- **THEN** the Nix CI job fails
- **AND** successful native npm checks do not turn the workflow green

#### Scenario: An artifact is invalid while both generators agree

- **WHEN** this repository's adapters are current but its OpenSpec artifacts are invalid
- **THEN** the shared workflow fails the change independently of the native and Nix generator jobs

### Requirement: Validate the specs produced by open changes

The shared workflow SHALL archive every open change in a disposable artifact copy and strictly validate the resulting specs. It SHALL fail on an archive error or invalid resulting spec, preserve the triggering checkout byte for byte and succeed when valid specs have no open changes. Prospective validation SHALL NOT require completed active tasks or unrelated repository dependencies.

#### Scenario: Delta produces an invalid full spec

- **WHEN** an open change passes strict delta validation but archive creates a main spec with a placeholder Purpose
- **THEN** the shared workflow fails before that change merges and identifies the resulting spec failure

#### Scenario: Multiple open changes contribute to the resulting specs

- **WHEN** the repository contains multiple open changes
- **THEN** the disposable copy archives every change before strict resulting-spec validation
- **AND** the original active changes, accepted specs and archived changes remain unchanged

#### Scenario: No open changes exist

- **WHEN** the repository has valid specs and no open changes
- **THEN** prospective validation succeeds after strictly validating those specs

#### Scenario: Prospective archive fails

- **WHEN** an open change cannot be archived in the disposable copy
- **THEN** the workflow fails with that change's archive diagnostic and removes its scratch directory

### Requirement: Regeneration keeps retained adapter paths readable

OpenSpec adapter synchronization SHALL stage generated files before changing the payload. It SHALL publish each retained generated file without temporarily removing its path or exposing a partial write. It SHALL leave unchanged files in place and remove obsolete generated content without touching other skills.

#### Scenario: Read a retained skill during regeneration

- **WHEN** a payload reader opens a retained generated file while an adapter generation replaces it
- **THEN** the reader can open a complete old or new file at the same path
- **AND** the directory containing the file is not temporarily removed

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
