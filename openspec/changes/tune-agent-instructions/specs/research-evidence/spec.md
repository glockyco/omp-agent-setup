# Research evidence delta

## MODIFIED Requirements

### Requirement: Host-native acquisition helper invocation

The bundled PDF helper SHALL run through host-owned Python 3 on Linux, macOS and native Windows, including from an installed path with spaces. The skill SHALL direct agents to the resolved interpreter, including when `python3` on Windows is an execution alias. The plugin SHALL NOT install or require Python at discovery, or require Nix, a patched shebang, Unix mode bits on Windows or ambient packages for invocation.

#### Scenario: Run an installed helper on Windows

- **WHEN** a native Windows user invokes the installed helper using host Python and a correctly quoted path containing spaces
- **THEN** deterministic acquisition fixtures execute with the same source precedence, explicit Unpaywall identity, PDF-byte validation and source metadata as on Linux and macOS
- **AND** invocation requires neither WSL nor Nix

#### Scenario: Python is unavailable at plugin discovery

- **WHEN** OMP loads the personal plugin with no Python executable on PATH
- **THEN** the research-evidence skill remains discoverable without installation
- **AND** guidance identifies Python as an explicit acquisition prerequisite rather than claiming the payload supplies it

#### Scenario: Installed helper loses its asset

- **WHEN** the release no longer contains a readable bundled acquisition script
- **THEN** release verification fails on the missing or unreadable support asset
- **AND** Unix release verification additionally retains its executable-mode check without imposing that mode contract on Windows

### Requirement: Keyed OpenAlex access

The skill SHALL have agents obtain the OpenAlex key through `vault` and send it in a request header read from the delivered file. The key SHALL NOT appear in a URL, tool argument, child process argument or log. If the key is missing or refused, the agent SHALL stop the search and ask for the entry or its approval.

#### Scenario: Key is available

- **WHEN** an agent queries OpenAlex and the vault delivers the key
- **THEN** the request carries the key in a header taken from the delivered file
- **AND** any helper or direct request command receives the file path, not the key or expanded header, in its arguments

#### Scenario: Key is not available

- **WHEN** the vault holds no OpenAlex entry or the delivery is refused
- **THEN** the agent sends no search without the key
- **AND** it asks the person to add or approve the entry

### Requirement: Handover of coverage questions

The plugin SHALL ship one `research-evidence` skill. Its entry SHALL keep routing, source rules, the prohibition on fabrication and the workflow for individual works or metadata. It SHALL keep survey operations in a bundled reference and direct the agent to read that reference before starting a survey.

#### Scenario: Coverage question reaches the evidence skill

- **WHEN** an agent is asked for the state of the art or prior art on a topic
- **THEN** the skill directs it to read the survey reference and run the program before reading or reporting on the search results

#### Scenario: Verify one citation

- **WHEN** an agent only verifies a named work's DOI or registers its metadata
- **THEN** it follows the entry skill without loading the survey reference
