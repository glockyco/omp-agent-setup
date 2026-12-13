# personal-omp-plugin Specification

## Purpose
Define the versioned personal OMP capability bundle that OMP's plugin manager installs from the `glockyco` marketplace without mutating unrelated OMP-owned state.

## Requirements

### Requirement: Capability isolation

The plugin SHALL export no agents, model providers, local-model support, remote services, general-purpose mutable configuration database, or Simplified Technical English skill. The installed release SHALL contain its complete declared runtime assets without depending on the source checkout. Private mutable state SHALL be limited to the vault-access contract and SHALL remain outside the installed payload. The manager installation SHALL be the only payload load path.

#### Scenario: Inspect plugin discovery

- **WHEN** OMP loads only the manager-installed personal plugin under a disposable profile
- **THEN** every shipped always-applied rule, the remaining personal skills, the generated OpenSpec workflow skills, one commit tool, the vault tool, and the declared LSP overrides are discoverable without personal agents, model changes, or Simplified Technical English guidance
- **AND** every declared extension module loads without import or registration errors

#### Scenario: Commands resolve from the payload

- **WHEN** OMP loads only the manager-installed personal plugin under a disposable profile with no project overrides
- **THEN** the OpenSpec workflow is invocable as skills, not as generated slash commands
- **AND** skill assets resolve from the installed release rather than a source checkout

#### Scenario: LSP overrides still apply

- **WHEN** upstream OMP starts after user-scoped installation of `personal@glockyco`
- **AND** a project matches an overridden server's root markers
- **AND** that server's binary resolves
- **THEN** the override is in effect without `--plugin-dir` or a user-owned copy of the override file
- **AND** extension modules load without a second explicit plugin root, extension load, wrapper or copied workflow assets

### Requirement: Runtime independence

Loading the installed release SHALL NOT require a global Bun, npm, Python, .NET, or Homebrew installation. OMP's own runtime SHALL load the declared modules without plugin dependency installation. External capability executables SHALL remain host-owned prerequisites, not installers or aliases shipped by the plugin.

#### Scenario: Load from an isolated environment

- **WHEN** OMP starts with the manager-installed release and a restricted executable path
- **THEN** plugin discovery succeeds and performs no dependency installation

#### Scenario: Optional server executable is absent

- **WHEN** a project matches Roslyn's declared root markers but `Microsoft.CodeAnalysis.LanguageServer` does not resolve
- **THEN** the personal Roslyn definition is not selected and no Roslyn startup is attempted
- **AND** the plugin does not install or substitute a language server

### Requirement: Single primary Markdown server

The personal plugin SHALL disable OMP's built-in Marksman definition and SHALL define Markdown Oxide as the only primary server for Markdown files. The plugin SHALL contain configuration only and SHALL NOT install either executable or provide a Marksman alias or fallback.

#### Scenario: Open a Markdown project

- **WHEN** OMP loads the plugin, `markdown-oxide` resolves, and a project matches the declared Markdown root markers
- **THEN** Markdown Oxide starts for `.md` and `.markdown` files
- **AND** diagnostics, definition, references, and rename are available
- **AND** Marksman does not start

#### Scenario: Marksman is also available

- **WHEN** both `markdown-oxide` and `marksman` resolve on `PATH`
- **THEN** the disabled Marksman definition remains inactive
- **AND** Markdown Oxide remains the only primary Markdown server

#### Scenario: Markdown Oxide is missing

- **WHEN** the `markdown-oxide` executable does not resolve
- **THEN** the plugin does not fall back to Marksman
- **AND** it does not install a language server

### Requirement: Runtime payload contents

Development tools and repository tests SHALL remain outside the manager-installed runtime plugin payload. The payload SHALL include the generated OpenSpec skills and their support files, because consuming repositories rely on it for the workflow.

#### Scenario: Inspect the default package

- **WHEN** a personal marketplace release is installed into a disposable OMP profile
- **THEN** its cached plugin tree contains the declared runtime plugin tree including generated OpenSpec skills and their support files
- **AND** excludes repository-only update automation, development tools, and repository tests

### Requirement: Marketplace delivery

The repository SHALL publish marketplace `glockyco` with plugin `personal` and runtime identity `personal@glockyco`. Its catalog SHALL identify a self-contained plugin payload, an explicit semantic release version, and an LSP configuration contained within that payload. The payload SHALL declare every runtime extension module through its OMP package manifest.

#### Scenario: Document native installation and upgrade

- **WHEN** a maintainer follows the documented runtime delivery procedure
- **THEN** installation uses `omp plugin marketplace add glockyco/omp-agent-setup` followed by `omp plugin install --scope user personal@glockyco`
- **AND** upgrade uses `omp plugin marketplace update glockyco` followed by `omp plugin upgrade --scope user personal@glockyco` and a fresh OMP session
- **AND** runtime installation and publication do not depend on the Nix validation interface or require or expose a Nix plugin package output

#### Scenario: Install the published personal plugin

- **WHEN** the documented user-scoped marketplace installation runs in a fresh OMP profile
- **THEN** OMP lists one enabled personal marketplace release at the advertised version
- **AND** its payload resolves from the plugin manager's installed cache, not a mutable repository checkout

### Requirement: Evidence for new instructions

The repository's agent guide SHALL tell agents to ask the owner before adding a skill or an always-loaded rule to the plugin, and to show the real sessions where agents fail without it, a run without it and what neither the model nor OMP's prompt already covers. A synthetic trial SHALL NOT on its own justify an addition.

#### Scenario: A trial fails and a skill would make it pass

- **WHEN** an agent working on this repository sees a synthetic trial fail and drafts a new skill to make it pass
- **THEN** the guide directs it to show the owner the real sessions with the same failure, a run without the skill and what the model and OMP's prompt don't cover, and to wait for approval before the skill ships
