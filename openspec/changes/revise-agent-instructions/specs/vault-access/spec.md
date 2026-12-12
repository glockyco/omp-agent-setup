# Spec Delta

## MODIFIED Requirements

### Requirement: Web vault edits

The `vault` tool description SHALL state that the tool only reads from Bitwarden and explain how to save or change entries in the Bitwarden web vault immediately after the browser sign-in guidance.

#### Scenario: Save or change a Bitwarden entry

- **WHEN** an agent reads the tool description before saving or changing a Bitwarden entry
- **THEN** the description directs it to open vault.bitwarden.com in a Tern browser tab and ask the person to sign in there, to avoid a conflict with the Bitwarden extension in the relay browser
- **AND** it directs the agent to create the entry or use the page's own search to find the existing entry and edit it there, filling secret fields from files so values never enter the conversation
- **AND** it directs the agent to keep the tab on the web vault because reloading locks it

### Requirement: Actionable vault failures

Every vault failure SHALL state the failed condition and a specific safe next step. Rejected login credentials, master-password decryption failures and rejected or expired two-step codes SHALL be described as recoverable private input, not as an unusable vault. After the existing bounded unlock attempts are exhausted, the error SHALL state that another vault call prompts again. Secret values SHALL remain absent from errors.

#### Scenario: SCCH server cannot be reached

- **WHEN** a Bitwarden operation reports a network failure for `scch`
- **THEN** the error names the SCCH network or FortiClient VPN requirement and points to the Tern skill for the host that has the VPN
- **AND** it says to retry from a host that reaches the server or use `private` for personal and university accounts, because the Mac has no VPN to connect

#### Scenario: Master-password input does not decrypt the vault

- **WHEN** Bitwarden reports an invalid master password or a master-key decryption failure
- **THEN** the existing bounded unlock loop asks for private input again
- **AND** exhaustion says that a new vault call prompts again

#### Scenario: Two-step input is rejected

- **WHEN** Bitwarden rejects a two-step code as invalid or expired
- **THEN** the error says to retry the vault call and provide a fresh code through the private prompt
- **AND** it does not suggest an API key as a cure for a wrong two-step code

#### Scenario: Approval is denied or dismissed

- **WHEN** an entry approval is denied or its dialog is dismissed
- **THEN** the error distinguishes a saved denial from a closed dialog
- **AND** it preserves the denial and forbids bypassing approval
- **AND** it allows retrying an accidentally dismissed dialog without claiming a denial was saved

#### Scenario: Requested entry or field is missing

- **WHEN** an entry id is not found or a field is missing
- **THEN** the error directs the agent to search for the correct entry id or use an available field

#### Scenario: Interactive input is unavailable

- **WHEN** unlocking or approval requires a UI and the session has none
- **THEN** the error directs the agent to retry in an interactive OMP session and not request secrets in chat

## ADDED Requirements

### Requirement: File-aware secret delivery

The `vault` tool description SHALL direct agents to pass a delivered file to a client that reads it, such as a password-file option, a header file or a dotenv loader, and SHALL NOT suggest expanding the file into a command argument, because process arguments are visible to other processes and logs.

#### Scenario: Use an API key with a command-line client

- **WHEN** an agent has a delivered key file and a command that needs the key
- **THEN** the description directs it to a client option that reads the file
- **AND** it does not suggest command substitution such as `$(cat PATH)`
