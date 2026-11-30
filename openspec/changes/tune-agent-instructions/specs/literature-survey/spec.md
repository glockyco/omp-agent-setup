# Literature survey delta

## MODIFIED Requirements

### Requirement: Survey scope

The `research-evidence` skill SHALL route topic coverage, prior art, novelty and publication-volume questions to its bundled survey reference before use of the program. The reference SHALL own the survey procedure. Individual works SHALL go through the evidence workflow for acquisition, reading, metadata and registration.

#### Scenario: Coverage question

- **WHEN** the person asks what has been published on a topic or whether an idea has been studied
- **THEN** the agent reads the survey reference and runs the program before reading or reporting on the search results

#### Scenario: Single citation

- **WHEN** the person asks to verify or add one named work
- **THEN** the agent follows the research-evidence workflow and starts no survey

### Requirement: Host-native search helper

The search helper and survey program SHALL run with host-owned Python 3 and the standard library on Linux, macOS and native Windows, including with spaces in installed paths. Examples SHALL use the resolved interpreter rather than assume `python3` works on Windows. The survey SHALL run as a CLI or in eval's Python kernel and use the search helper for all index requests. Automated tests SHALL use local fixtures.

#### Scenario: Run the installed helper on Windows

- **WHEN** a native Windows user invokes the installed helper with host Python and a quoted path that contains spaces
- **THEN** the fixture scenarios pass as on Linux and macOS

#### Scenario: Release without the helper

- **WHEN** a release tree lacks a readable search helper, survey program or survey reference
- **THEN** release verification fails

### Requirement: Search depth and continuation

Overview SHALL allow one expansion round and a small budget. Exhaustive SHALL stop no later than saturation, four expansion rounds or 2,500 screened records. The survey guide SHALL state those limits. A resumed run SHALL keep its plan, harvest and decisions and continue its rounds. Unsaturated coverage SHALL state that it supports no claim that a work does not exist or an idea is new.

#### Scenario: Overview grows into an exhaustive search

- **WHEN** an overview has run and the program runs again on the same directory with the exhaustive depth
- **THEN** it plans and harvests nothing again and continues with the next expansion round

#### Scenario: Overview report

- **WHEN** an overview ends on its round limit
- **THEN** `coverage.md` says that the search did not saturate and how to continue it

#### Scenario: Exhaustive search reaches the round cap

- **WHEN** an exhaustive survey is still finding new core works and reaches its fourth expansion round before spending its screening budget
- **THEN** it stops and reports the round limit rather than saturation
- **AND** the report supports no novelty or absence claim

### Requirement: Survey location and reuse

The survey reference SHALL direct agents to start a background Bash job with milestone notifications and an explicit disabled deadline. It SHALL have agents keep the survey in the item folder, look for earlier surveys of the same question and show `kept.md` beside the chat in Tern when the survey ends.

#### Scenario: Earlier survey of the same item

- **WHEN** an item's folder already holds a survey of the question
- **THEN** the agent continues that survey instead of starting a new directory

#### Scenario: Survey outlives the Bash default deadline

- **WHEN** a survey begins as a background Bash job
- **THEN** its invocation disables the Bash deadline explicitly and requests milestone notifications
- **AND** omitting the tool deadline and relying on the default is not the documented procedure
