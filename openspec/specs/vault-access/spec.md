# vault-access Specification

## Purpose
Give agents secrets from Bitwarden vaults through private files, with each entry approved once, so that secret values never reach the model provider or the saved session during normal work.

## Requirements

### Requirement: Value-free discovery and delivery

The `vault` tool SHALL search entries and deliver field values without placing a secret value in a tool argument or tool result. Search SHALL return entry names, entry ids, usernames, URIs and available field names, and no other field value. Delivery SHALL write the value to a new file under `~/.omp/vault/files/<vault>/` and return the file's path.

#### Scenario: Search entries

- **WHEN** the agent searches an unlocked vault
- **THEN** the result lists matching entry names, ids, usernames, URIs and field names
- **AND** it contains no password, TOTP secret, note or custom field value

#### Scenario: Tell entries with the same name apart

- **WHEN** two entries share a name, such as `github.com`
- **THEN** the search result shows each entry's username

#### Scenario: Deliver a field

- **WHEN** the agent requests an approved entry's field in `raw`, `dotenv` or `header` format
- **THEN** the file holds exactly the value, a `NAME=value` line or a `Name: value` line
- **AND** the tool result contains the path and a label but not the value
- **AND** the file is readable only by its owner on POSIX hosts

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

### Requirement: Remembered entry approval

The first delivery from an entry SHALL ask with the choices allow always, allow once and deny, showing the entry name, the field and the agent's stated purpose. `always` and `deny` SHALL be remembered per vault and entry id in `~/.omp/vault/approvals.json`.

#### Scenario: Remembered allow

- **WHEN** an entry was allowed always
- **THEN** later deliveries from it do not ask

#### Scenario: Remembered deny

- **WHEN** an entry was denied
- **THEN** later deliveries fail without asking and without fetching the entry

### Requirement: Task-first vault discovery

The `vault` description SHALL begin with using passwords, API keys, tokens and TOTP codes for website, API and command-line sign-ins before asking for credentials. It SHALL distinguish personal and university accounts in `private` from SCCH accounts in `scch`, and state the SCCH network or FortiClient VPN requirement before explaining delivery mechanics. It SHALL explain how to obtain a replacement for a missing or expired delivery file and a fresh TOTP code without exposing a value.

#### Scenario: University sign-in blocks work

- **WHEN** an agent sees a sign-in page for a university account and reads the tool listing
- **THEN** the description directs it to search `private` before asking the person for credentials

#### Scenario: Delivered path no longer exists

- **WHEN** the agent's delivered file has expired or was removed by locking the vault
- **THEN** the description and delivery result direct it to call `file` again and use the new path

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

### Requirement: Fresh result for an empty search

A search that finds no entry SHALL synchronize the vault and search once more before the tool reports that nothing matches. When that synchronization fails, the tool SHALL report the failure and SHALL NOT report an empty result.

#### Scenario: Entry added during the session

- **WHEN** an entry was added to the vault after the OMP process last synchronized it, and the agent searches for it
- **THEN** the tool synchronizes the vault and returns the entry
- **AND** it asks for no master password

#### Scenario: No such entry

- **WHEN** a search still finds no entry after the synchronization
- **THEN** the tool reports that nothing matches

#### Scenario: Synchronization fails after an empty search

- **WHEN** the search finds no entry and the synchronization fails
- **THEN** the tool reports the synchronization failure with its next step
- **AND** it does not say that no entry matches

### Requirement: Headless vault handoff

The tool description SHALL say that the main session unlocks the vault and subagents can then deliver entries marked `Allow always`. A subagent that needs interactive approval or unlock SHALL hand the main session only the vault, item, field and purpose. The main session SHALL run `vault` and return only the usable path or operation result, never the secret. No dialog forwarding is provided.

#### Scenario: Reuse a saved approval

- **WHEN** a headless child requests a previously approved entry after a main session unlocked its vault
- **THEN** `Allow always` lets it receive the path without opening a dialog

#### Scenario: Handoff is needed

- **WHEN** an item is not approved for headless delivery or the vault needs interactive unlock
- **THEN** the description directs the subagent to hand off the non-secret request and the main session to run `vault` itself
- **AND** the handoff does not grant approval, override a denial or carry a secret

### Requirement: Web vault edits

The `vault` tool description SHALL state that the tool only reads from Bitwarden and explain how to save or change entries in the Bitwarden web vault immediately after the browser sign-in guidance.

#### Scenario: Save or change a Bitwarden entry

- **WHEN** an agent reads the tool description before saving or changing a Bitwarden entry
- **THEN** the description directs it to open vault.bitwarden.com in a Tern browser tab and ask the person to sign in there, to avoid a conflict with the Bitwarden extension in the relay browser
- **AND** it directs the agent to create the entry or use the page's own search to find the existing entry and edit it there, filling secret fields from files so values never enter the conversation
- **AND** it directs the agent to keep the tab on the web vault because reloading locks it

### Requirement: Scoped vault runtime state

The plugin SHALL keep vault profiles, approvals, cached unlock keys, `bw` data and delivery files beneath `~/.omp/vault/` only as specified by vault-access. It SHALL NOT write unrelated OMP state, store credentials in the payload, install Bitwarden, or create a second delivery owner.

#### Scenario: Load without Bitwarden

- **WHEN** the manager-installed plugin loads with no `bw` on PATH
- **THEN** all extension factories and non-vault capabilities remain discoverable
- **AND** the vault capability explains its missing host prerequisite only when used
- **AND** loading does not create a logged-in profile or prompt for credentials

#### Scenario: Installed vault capability verification

- **WHEN** the isolated release gate loads the installed candidate
- **THEN** it verifies vault tool registration from the installed cache without a real vault or provider credential
- **AND** every vault state path stays within the redirected disposable home
- **AND** absence or damage of the vault extension fails the gate

### Requirement: File-aware secret delivery

The `vault` tool description SHALL direct agents to pass a delivered file to a client that reads it, such as a password-file option, a header file or a dotenv loader, and SHALL NOT suggest expanding the file into a command argument, because process arguments are visible to other processes and logs.

#### Scenario: Use an API key with a command-line client

- **WHEN** an agent has a delivered key file and a command that needs the key
- **THEN** the description directs it to a client option that reads the file
- **AND** it does not suggest command substitution such as `$(cat PATH)`

### Requirement: Server check before login prompts

Before it asks for an email, master password, two-step code or API key to log in, the extension SHALL check that the vault's server answers. When it does not, the call SHALL fail with the network failure guidance and SHALL NOT ask for credentials.

#### Scenario: Login from a host that cannot reach the server

- **WHEN** a vault that is not logged in is used on a host that cannot reach its server, such as `scch` on the Mac
- **THEN** the call fails with the network failure guidance for that vault
- **AND** the person is not asked for an email, master password, two-step code or API key
