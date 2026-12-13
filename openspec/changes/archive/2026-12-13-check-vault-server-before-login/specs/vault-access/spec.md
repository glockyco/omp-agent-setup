# Spec Delta

## ADDED Requirements

### Requirement: Server check before login prompts

Before it asks for an email, master password, two-step code or API key to log in, the extension SHALL check that the vault's server answers. When it does not, the call SHALL fail with the network failure guidance and SHALL NOT ask for credentials.

#### Scenario: Login from a host that cannot reach the server

- **WHEN** a vault that is not logged in is used on a host that cannot reach its server, such as `scch` on the Mac
- **THEN** the call fails with the network failure guidance for that vault
- **AND** the person is not asked for an email, master password, two-step code or API key
