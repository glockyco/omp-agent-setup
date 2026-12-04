## ADDED Requirements

### Requirement: Explain an unaccepted notes skill read

A notes mutation refusal SHALL tell the caller to complete the canonical skill read. If a previously successful read was invalidated by a known lifecycle event, it SHALL name that event. Otherwise it SHALL explain that the caller has not completed a successful read in this context. Diagnostics SHALL NOT grant mutation permission.

#### Scenario: A session transition invalidates a successful read

- **WHEN** a caller completes a canonical read, then switches sessions, branches or compacts and tries to edit a note
- **THEN** the refusal names the transition and the edit remains blocked until a new successful read completes
