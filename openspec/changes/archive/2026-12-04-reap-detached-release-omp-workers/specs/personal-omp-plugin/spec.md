## ADDED Requirements

### Requirement: Windows release profile cleanup reaps detached OMP workers

Before removing an isolated release profile on Windows, the gate SHALL verify that no process running the OMP executable with that profile's home remains alive. It SHALL qualify worker identities before terminating them and SHALL NOT terminate processes using another home.

#### Scenario: An OMP worker outlives its launcher

- **WHEN** an OMP worker remains alive after the process that launched it has exited
- **THEN** the gate stops that worker and verifies its exit before removing the profile
- **AND** a process running the same executable with another home remains alive
