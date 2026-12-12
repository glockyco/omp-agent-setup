# Spec Delta

## MODIFIED Requirements

### Requirement: Web vault edits

The `vault` tool description SHALL state that the tool only reads from Bitwarden and explain how to save or change entries in the Bitwarden web vault immediately after the browser sign-in guidance.

#### Scenario: Save or change a Bitwarden entry

- **WHEN** an agent reads the tool description before saving or changing a Bitwarden entry
- **THEN** the description directs it to open vault.bitwarden.com in a Tern browser tab and ask the person to sign in there, to avoid a conflict with the Bitwarden extension in the relay browser
- **AND** it directs the agent to create the entry or use the page's own search to find the existing entry and edit it there, filling secret fields from files so values never enter the conversation
- **AND** it directs the agent to keep the tab on the web vault because reloading locks it

## ADDED Requirements

### Requirement: File-aware secret delivery

The `vault` tool description SHALL direct agents to pass a delivered file to a client that reads it, such as a password-file option, a header file or a dotenv loader, and SHALL NOT suggest expanding the file into a command argument, because process arguments are visible to other processes and logs.

#### Scenario: Use an API key with a command-line client

- **WHEN** an agent has a delivered key file and a command that needs the key
- **THEN** the description directs it to a client option that reads the file
- **AND** it does not suggest command substitution such as `$(cat PATH)`
