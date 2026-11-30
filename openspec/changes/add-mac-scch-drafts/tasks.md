# Tasks

## 1. Sign-in

- [x] 1.1 Add the `sign-in` command to `plugin/mail/server.py` with the loopback PKCE flow under Thunderbird's client ID and the keychain store. Verify on the Mac that the sign-in succeeds for the SCCH account and that the keychain holds the token. If SCCH refuses the sign-in, stop and report before building the rest.
- [x] 1.2 Add the token refresh with rotation. Verify with tests on recorded token answers, including `invalid_grant`, and on the Mac that a refresh stores a new token.

## 2. Drafts over IMAP

- [x] 2.1 Add the IMAP draft path to the Mac's `scch` backend: XOAUTH2, the `\Drafts` folder from `LIST`, APPEND with `\Draft` and `\Seen`. Verify with tests on a fake IMAP connection, and with a test that the module has no SMTP code and no IMAP command other than those the draft needs.
- [x] 2.2 Build new mails and replies as the design describes, with reply-all and overrides. Verify with tests on a recorded mbox profile that a reply carries `In-Reply-To`, `References`, the subject and the recipients without the signed-in address.
- [x] 2.3 Replace the refusal with the failure messages for a missing or expired sign-in and for an unreachable server. Verify with tests that search and read never read the token.

## 3. Release

- [x] 3.1 Describe drafts on the Mac and the sign-in in the README's mail section, raise the version to 0.17.0 in `.omp-plugin/marketplace.json`, `plugin/package.json` and `package.json`, and run `bun run check:local`.
- [x] 3.2 On the Mac, save a reply draft to Brian's mail about the HDB Global Search API through the Thunderbird backend with the branch code. Verify that Outlook shows it in Drafts in that conversation, with Brian as recipient, and that nothing was sent. Delete the trial draft afterwards.

## Workflow follow-up

These steps follow the merge, outside this change's pull request.

- Merge, tag v0.17.0 and let both hosts upgrade. The Mac's keychain already holds the sign-in.
- Ask a fresh Tern session on the Mac, without naming the tool, to draft a reply to Brian's mail about the HDB Global Search API, and delete the draft afterwards.
- Archive the change after the Mac runs the release.
