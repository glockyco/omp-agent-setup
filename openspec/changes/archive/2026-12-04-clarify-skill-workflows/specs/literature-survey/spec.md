## ADDED Requirements

### Requirement: Agreed survey channels

The survey guide SHALL distinguish missing optional Semantic Scholar access from a failed configured channel. It SHALL require confirmation of channels before a run intended to support a gap, novelty or state-of-the-art claim. A gap requires an exhaustive search that saturated across those channels. Coverage reports SHALL name omitted optional channels.

#### Scenario: Optional snippet search is unavailable

- **WHEN** the Semantic Scholar key is unavailable and that channel is not required by the agreed scope
- **THEN** the workflow can proceed without snippet search and discloses the omission

#### Scenario: An agreed channel is unavailable

- **WHEN** the workflow cannot get access to a required channel or a configured channel fails
- **THEN** it stops rather than presenting narrower coverage as complete
