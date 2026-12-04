# repository/native-development Specification

## Purpose

Run development checks and Git hooks with native tooling on supported hosts and retain separate fast and complete test gates.

## Requirements

### Requirement: Native repository hooks

Repository development and Git hooks SHALL use the pinned native toolchain on Linux, macOS and Windows without Nix. Hooks SHALL use installed tools and retain staged formatting, type checks, commit-message validation, frozen installation and the fast `check:local` gate. When path classification selects native CI, hosted Linux and Windows SHALL run both Bun test sets together with the per-file coverage floor. Hosted artifact-only validation SHALL run in the reusable OpenSpec workflow.

#### Scenario: Commit from a native Windows client

- **WHEN** a native Windows Git client invokes the installed repository hooks after documented setup
- **THEN** formatting, type checks and commit-message validation run without a Nix shell or WSL
- **AND** a failed applicable hook prevents the Git operation
- **AND** pre-push covers toolchain, lint, types, dead code, release version, deterministic unit tests, adapter freshness and strict artifact validation

#### Scenario: Native Bun has no optional executable alias

- **WHEN** the installed pinned Bun is available as `bun.exe` or `bun` without a separate `bunx` alias
- **THEN** hook installation and npm-bin hook commands use Bun's built-in `x --no-install` subcommand without fetching a tool or adding a host alias
- **AND** real commit-message validation remains authoritative and missing required native tools stay visible failures

#### Scenario: Push runs from a Git hook environment

- **WHEN** the pre-push hook inherits Git's repository-local environment variables
- **THEN** its native child receives the correctly sanitized environment and runs frozen installation plus the fast local gate, without network audit or installed-release download and terminal checks
- **AND** sanitization does not depend on POSIX shell substitution or mutate the parent environment
- **AND** both CI hosts run the native gate, including toolchain, audit and installed-release checks, when path classification selects native CI
- **AND** the local unit selector excludes real OpenSpec, commitlint, lefthook and Git command fixtures and compiled executable launchers, which still run in native CI
- **AND** real external-toolchain and process-lifecycle integration tests retain explicit 30 s case budgets

#### Scenario: A loaded native workstation pushes a change

- **WHEN** the standard-user host has an endpoint scanner or other live sessions affecting external-toolchain timing
- **THEN** pre-push runs the deterministic unit set without executing real-toolchain integration fixtures
- **AND** Linux and Windows CI exercise every integration fixture with explicit 30 s case budgets and unchanged complete-suite coverage when path classification selects native CI
