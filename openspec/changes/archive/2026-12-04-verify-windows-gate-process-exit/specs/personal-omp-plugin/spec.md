# Spec Delta

## MODIFIED Requirements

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
