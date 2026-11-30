# Design

## Context

- **The Mac's `scch` backend** reads Thunderbird's offline mbox copy of the SCCH mailbox and refuses drafts. Korolev saves drafts through Outlook COM.
- **Thunderbird's Microsoft registration** is the public client `9e5f94bc-e8a4-4e73-b8be-63364c29d753` with the common authorization and token endpoints and an external browser (`OAuth2Providers.sys.mjs`). SCCH let it sign in to IMAP without admin approval in the spike of `add-mail-server`.
- **Graph** needs admin approval at SCCH. Basic authentication to Exchange Online IMAP is off.

## Goals / Non-Goals

**Non-Goals:**
- Reading or searching over IMAP. Thunderbird's copy stays the read path, so reading never depends on the sign-in.
- Reusing the refresh token that Thunderbird stores. It is encrypted in Thunderbird's NSS key store, and Thunderbird rotates it.
- Attachments in drafts, HTML bodies and sending.

## Decisions

### Own sign-in under Thunderbird's client ID

`python3 plugin/mail/server.py sign-in` runs the OAuth 2.0 authorization code flow with PKCE against `login.microsoftonline.com/organizations`. It listens on a loopback port, opens the system browser, and requests `https://outlook.office.com/IMAP.AccessAsUser.All offline_access openid email`. It stores the refresh token and the signed-in address from the ID token, and prints which address signed in. A sign-in is a deliberate act by the person, so it is a command and not an MCP tool.

Alternatives:
- An own app registration. It needs SCCH's admin consent.
- The device code flow. Thunderbird's registration may not allow it, and the loopback flow is what Thunderbird itself uses.
- A Thunderbird MailExtension that saves drafts with `compose.beginReply` and `compose.saveMessage`. It would reuse Thunderbird's sign-in, but an add-on can only be reached through a native messaging helper, so it adds an add-on, a manifest and a helper, and drafts fail while Thunderbird is closed.
- `thunderbird -compose`. It opens a compose window without saving, and can't keep a reply in its conversation.

### Refresh token in the macOS keychain

The server keeps the refresh token as a generic password (service `omp-mail-scch`) through `/usr/bin/security`, and writes back each new refresh token that Microsoft returns, because Microsoft rotates them. Access tokens stay in memory for their lifetime. The keychain keeps the token out of plain files without a dependency.

Alternative: a mode 0600 file under `~/.config/credentials`. That directory holds chezmoi-delivered secrets, and this token is created on the host.

### IMAP APPEND with XOAUTH2

`draft` opens `imaplib.IMAP4_SSL` to `outlook.office365.com:993`, authenticates with XOAUTH2, finds the folder with the `\Drafts` special-use attribute in `LIST`, and appends the message with the `\Draft` and `\Seen` flags. It never selects a folder for writing other than that APPEND, and the module has no SMTP code. A test checks both.

### Building the message

The message is `text/plain` in UTF-8 from `email.message.EmailMessage`, with `From` set to the signed-in address. A reply finds the original in Thunderbird's copy by its id and sets `In-Reply-To`, `References`, `Re:` on the subject, `To` from the original's `Reply-To` or `From`, and with `replyAll` the original's other `To` and `Cc` addresses without the signed-in one. The body ends with the quoted original under "On <date>, <sender> wrote:", so the draft reads like a reply in every client. Explicit `to`, `cc` and `subject` override what the reply derived, as on Korolev.

### Failures

- No stored token, or `invalid_grant`: `draft` fails with a message that names the sign-in command and that nothing was saved or sent.
- Network or IMAP errors: `draft` reports the backend unreachable with the route to Outlook on the web.
- Search, read and thread never touch the token.

## Risks / Trade-offs

- [Microsoft or SCCH blocks Thunderbird's client ID for other programs, or Conditional Access refuses the sign-in] → `draft` fails with the reason. Reading is unaffected. Task 1.1 checks the sign-in before anything else is built.
- [The refresh token expires after about 90 days without use] → `draft` names the sign-in command.
- [Any process of the user can read the keychain item through `security`] → the same holds for the chezmoi credentials. The token can only reach the person's own mailbox.

## Migration Plan

Release as 0.17.0. After the Mac upgrades, run the sign-in once. Rollback is the previous release, which refuses drafts on the Mac again.
