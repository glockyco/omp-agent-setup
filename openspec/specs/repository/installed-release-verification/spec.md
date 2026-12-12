# repository/installed-release-verification Specification

## Purpose

Verify the candidate plugin through an official OMP runtime and isolate its installed cache, subprocesses and temporary state from normal use.

## Requirements

### Requirement: Isolated complete release verification

The release gate SHALL validate the catalog and demonstrate install, complete runtime discovery and upgrade under isolated temporary profiles on Linux, macOS and native Windows. It SHALL use no provider credentials or model requests, leave real OMP state unchanged and clean its owned state. All platforms SHALL retain positive and negative capability and upgrade controls, using a verified official binary selected by one reviewed tag and six-digest pin aligned with the host runtime.

#### Scenario: Observe the complete installed surface

- **WHEN** the gate verifies a candidate release from its installed cache
- **THEN** it observes the tools through OMP's live registry and verifies discovery of the skills, always-applied rules, MCP capabilities and LSP overrides
- **AND** skill and rule expectations come from the reference payload, not a second inventory or copied policy prose
- **AND** a plugin list or doctor result alone does not satisfy runtime verification
- **AND** deterministic executable probes prove configuration selection, not real language-server protocol or native-browser acceptance
- **AND** no platform skips a positive or negative capability or upgrade control because its Unix process or terminal fixture is unavailable

#### Scenario: Confirm installed payload parity

- **WHEN** the manager copies the payload into its cache
- **THEN** the gate compares the installed files to the source by path and bytes, and verifies readability and applicable executable permissions
- **AND** the native suite verifies the same Bun behavior once, without rerunning it against the verified copy
- **AND** Python behaviors that rely on the install location or its process environment still run from the installed cache

#### Scenario: Provision an isolated official runtime

- **WHEN** setup provisions the selected release gate runtime
- **THEN** it downloads only the host asset from its fixed release URL, verifies the pinned digest before execution and uses the absolute executable
- **AND** setup does not fetch release metadata, require a GitHub token, run a PATH or registry-changing installer, or depend on Nix or a contributor's OMP
- **AND** partial setup removes everything it created and final CI cleanup runs after successful setup even if later gates fail
- **AND** Windows home, application-data and temporary roots remain isolated

#### Scenario: Complete marketplace release is tested

- **WHEN** the gate installs the candidate catalog into a disposable profile
- **THEN** it observes all declared runtime capabilities from that installed release and no OpenSpec workflow command or alias
- **AND** Marksman remains unselected when both Marksman and Markdown Oxide executable probes are available with matching root markers
- **AND** real user OMP state is unchanged and temporary profiles are removed

#### Scenario: Catalog omits the LSP delivery field

- **WHEN** an otherwise valid candidate catalog no longer delivers the personal LSP overrides
- **THEN** the release gate fails on the lost override or active Marksman rather than accepting successful installation

#### Scenario: Capability registration is lost

- **WHEN** a candidate loses a declared extension, skill, rule, or required skill support asset
- **THEN** the release gate fails and identifies the missing capability or asset

#### Scenario: Native Windows complete gate

- **WHEN** CI runs the selected official OMP binary and candidate personal release on Windows
- **THEN** actual installation, fresh capability discovery, terminal-observed LSP selection, installed-cache Python behavior tests, damaged-candidate controls, and upgrade and state preservation execute without WSL or Nix
- **AND** temporary HOME, USERPROFILE, APPDATA, LOCALAPPDATA, and temp roots contain the test's state and are cleaned afterward

#### Scenario: Scratch lies beneath an already configured ancestor

- **WHEN** the gate's scratch directory is nested beneath a directory with its own `.omp` registry
- **THEN** candidate projects and working directories remain beneath the redirected fake HOME so ancestor discovery stops before that foreign registry
- **AND** native version probes execute from the redirected home, the pre-install manager list is empty, and every installed or discovered plugin path belongs to the gate's scratch root
- **AND** no extra configuration marker or environment override is needed and real user plugin state remains unchanged

#### Scenario: Owned scratch has a filesystem alias

- **WHEN** Windows TEMP uses an NTFS short name or a scratch directory is addressed through a symlink or Windows junction
- **THEN** owned profile roots are canonicalized through filesystem realpath before deriving redirected home, work, release and state paths
- **AND** actual cwd matches the redirected home boundary and the real manager discovers the installed candidate exactly once without output deduplication
- **AND** fixture ownership assertions use native filesystem canonical identities rather than raw TEMP spellings, retaining strict containment and case independence
- **AND** failed canonicalization remains visible and partial setup cleans its owned state

#### Scenario: ConPTY output has already drained

- **WHEN** the owned native tree has stopped and its ConPTY reader has already completed
- **THEN** cleanup closes its sockets and terminal handles without cancelling nonexistent I/O
- **AND** cancellation errors on a still-live reader and a reader that cannot join within its bound remain visible failures

#### Scenario: Runtime provisioning uses reviewed platform digests

- **WHEN** the native release gate provisions its selected OMP binary
- **THEN** it reads the tag and host digest from the reviewed six-platform pin and downloads only the fixed asset URL, without a release-metadata request or authentication token
- **AND** a missing or malformed digest fails before download, and a checksum mismatch fails before execution
- **AND** failed setup removes all owned partial state without requiring a success-only final-cleanup step

#### Scenario: Asset stream fails during setup

- **WHEN** the selected asset body is initially errored or fails after delivering binary bytes
- **THEN** setup reports the original stream failure, closes its owned binary handle, and removes every partial binary and disposable profile
- **AND** it does not hang in a stream adapter or attempt to execute the incomplete asset

#### Scenario: A delayed fixture case cannot corrupt another case

- **WHEN** a native launcher fixture is delayed or fails after another case has completed
- **THEN** its owned scratch and captured environment, request and provision inputs remain independent, and it cannot remove or change the other case's profile, executable identity, or evidence log
- **AND** compiled executable fixtures are prepared once per test file and reused through per-case hardlinks with explicit 30 s case bounds

#### Scenario: Isolated gate fails during a terminal probe

- **WHEN** a capability or terminal observation fails or times out on any supported host
- **THEN** the gate reports the failed capability and releases its owned terminal, subprocess tree, and disposable state
- **AND** it does not declare that scenario skipped or leave a real user-profile installation

### Requirement: Windows terminal cleanup verifies process exit

The Windows release gate SHALL verify the exit of each creation-qualified owned process through its native process handle before deleting disposable state. It SHALL not select a termination target by PID alone or retry a termination request. An owned process that remains unsignaled after the bounded wait, an unexpected termination error, or a failed process query SHALL remain a gate failure.

#### Scenario: RPC shutdown drains pending output

- **WHEN** installed-release verification closes a Windows RPC session
- **THEN** it sends EOF and continues to drain stdout and stderr during a bounded wait for normal shutdown
- **AND** if normal shutdown does not finish, verification force-terminates and verifies exit of the owned tree before releasing the profile

#### Scenario: Termination races with process exit

- **WHEN** Windows refuses a termination because the owned process is already exiting
- **THEN** cleanup succeeds only after the same process handle signals within the bounded wait
- **AND** it does not terminate a new process that reuses the PID

#### Scenario: Refused target remains alive

- **WHEN** the owned process remains unsignaled after the bounded wait or Windows reports a different unexpected failure
- **THEN** cleanup fails with the original termination diagnostic or identifies the surviving process

#### Scenario: Process observation fails

- **WHEN** the process query or exit wait fails
- **THEN** cleanup reports that failure rather than assuming the process exited

### Requirement: Efficient Windows release ownership queries

Windows installed-release verification SHALL query process ownership without starting a subprocess for each snapshot. It SHALL retain fresh creation-qualified PID and parent identities, fail visibly on unavailable ownership data and preserve every release scenario, coverage floor, observation deadline and cleanup assertion. Successful force requests SHALL wait boundedly for observed exit, still rejecting survivors and query failures.

#### Scenario: Repeated ownership snapshots

- **WHEN** Windows release verification observes a native process tree repeatedly
- **THEN** the query starts no shell or process-query subprocess
- **AND** reused PIDs cannot inherit cached creation identities

#### Scenario: Ownership query fails

- **WHEN** native enumeration fails or required ownership identities are unavailable
- **THEN** verification reports failure instead of declaring the owned process tree absent

#### Scenario: Force termination completes asynchronously

- **WHEN** a successful force request returns before the owned process exits
- **THEN** cleanup waits boundedly for the same native process handle to signal rather than assuming the request completed termination
- **AND** a survivor or failed process query still fails verification

### Requirement: Release profile cleanup reaps detached OMP workers

Before removing an isolated release profile on Linux, macOS or Windows, the gate SHALL verify that no process running the OMP executable with that profile's home remains alive. It SHALL qualify worker identities before terminating them and SHALL NOT terminate processes using another home.

#### Scenario: An OMP worker outlives its launcher

- **WHEN** an OMP worker remains alive after the process that launched it has exited, including in a different Unix session or a Windows breakaway process
- **THEN** the gate stops that worker and verifies its exit before removing the profile
- **AND** a process running the same executable with another home remains alive
