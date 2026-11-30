# Vault access delta

## MODIFIED Requirements

### Requirement: Redaction of delivered values

The extension SHALL replace registered literal values of at least six characters, except usernames, with `[vault:<vault>/<entry>/<field>]` in hooked tool results, model context and provider payload fields. It SHALL block calls containing such a value. Registrations SHALL be shared in the OMP process and restored from existing deliveries at session start. Docs SHALL state what the hooks cannot redact.

#### Scenario: A command prints a delivered value

- **WHEN** a tool result contains a delivered password as literal text
- **THEN** the saved result and the next provider request contain the label instead

#### Scenario: A delivered username appears in output

- **WHEN** a tool result or a message contains a delivered username
- **THEN** it stays readable

#### Scenario: Resume later the same day

- **WHEN** a new OMP process starts while delivery files from earlier exist
- **THEN** the eligible literal values in those files are redacted again without a vault unlock

#### Scenario: Read about redaction before using a file

- **WHEN** an agent or a reader checks the tool description or README
- **THEN** it does not promise redaction of short values, usernames, encoded forms, images or output outside the hooks

### Requirement: Private login and unlock

The extension SHALL obtain server, email, master password, two-step codes and API keys only through OMP dialogs, masking secrets. Passwords and keys SHALL reach `bw` through child-only environment variables. Two-step codes SHALL reach `bw` only through child stdin after its code prompt. Each vault SHALL use its own `bw` data directory under `~/.omp/vault/bw/<vault>/`. Without a UI the tool SHALL fail instead of asking for credentials in chat.

#### Scenario: First login with two-step login

- **WHEN** a vault is used for the first time and requires a YubiKey OTP, authenticator code or emailed code
- **THEN** the extension requests the code privately, using an empty answer to request email delivery
- **AND** neither the master password nor the code reaches the model, tool arguments, the saved session or child process arguments

#### Scenario: New-device verification

- **WHEN** the server still demands a code after valid two-step login
- **THEN** the extension asks for the account's personal API key and logs in with it
- **AND** it unlocks with the master password afterwards

#### Scenario: Headless use

- **WHEN** the vault is locked and the session has no interactive UI
- **THEN** the tool fails with an error that names the missing UI

### Requirement: Unlock until midnight

The extension SHALL cache the unlock key until the next local midnight using the OS keystore where supported. The next use that detects expiry SHALL lock the vault and delete its key and delivery files before asking again. Session startup SHALL remove expired deliveries it finds. The tool and docs SHALL NOT imply that a timer deletes files at midnight.

#### Scenario: Reuse within the day

- **WHEN** a new OMP process on a host with a supported keystore uses a vault before its unlock expires
- **THEN** no unlock prompt appears

#### Scenario: Use after midnight

- **WHEN** a vault is used after its cache expired
- **THEN** the old delivery files are gone and the extension asks for the master password

#### Scenario: Session starts after expiry

- **WHEN** an OMP session starts and finds expired delivery files
- **THEN** it removes them without requiring a vault request

#### Scenario: Midnight passes during an idle session

- **WHEN** no later session start, vault operation or explicit lock has occurred
- **THEN** the tool's delivery instructions do not assert that the file has already been removed

## ADDED Requirements

### Requirement: Headless vault handoff

The tool description SHALL say that the main session unlocks the vault and subagents can then deliver entries marked `Allow always`. A subagent that needs interactive approval or unlock SHALL hand the main session only the vault, item, field and purpose. The main session SHALL run `vault` and return only the usable path or operation result, never the secret. No dialog forwarding is provided.

#### Scenario: Reuse a saved approval

- **WHEN** a headless child requests a previously approved entry after a main session unlocked its vault
- **THEN** `Allow always` lets it receive the path without opening a dialog

#### Scenario: Handoff is needed

- **WHEN** an item is not approved for headless delivery or the vault needs interactive unlock
- **THEN** the description directs the subagent to hand off the non-secret request and the main session to run `vault` itself
- **AND** the handoff does not grant approval, override a denial or carry a secret
