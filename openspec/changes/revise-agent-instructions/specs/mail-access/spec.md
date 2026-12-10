# Spec Delta

## ADDED Requirements

### Requirement: Partial search results

The `search` description SHALL tell agents that a result can come from some backends while another failed, and that a message can only be ruled out after the backend that would hold it answered.

#### Scenario: One backend fails

- **WHEN** a search returns no match and names an unreachable backend
- **THEN** the agent reports that backend as unchecked instead of reporting that no such mail exists
