# Spec Delta

## ADDED Requirements

### Requirement: Web vault edits

The `vault` tool description SHALL state that the tool only reads from Bitwarden and explain how to save or change entries in the Bitwarden web vault immediately after the browser sign-in guidance.

#### Scenario: Save or change a Bitwarden entry

- **WHEN** an agent reads the tool description before saving or changing a Bitwarden entry
- **THEN** the description directs it to open vault.bitwarden.com in a Tern browser tab and ask the person to sign in there, because the Bitwarden extension in their Chrome blocks the connection to the web vault tab
- **AND** it directs the agent to create the entry or use the page's own search to find the existing entry and edit it there, filling secret fields from files so values never enter the conversation
- **AND** it directs the agent not to reload or navigate that tab because reloading locks the web vault
