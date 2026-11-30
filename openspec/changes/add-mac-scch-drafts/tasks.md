# Tasks

## 1. Sign-in

- [ ] 1.1 Add the `sign-in` command to `plugin/mail/server.py` with the loopback PKCE flow under Thunderbird's client ID and the keychain store. Verify on the Mac that the sign-in succeeds for the SCCH account and that the keychain holds the token. If SCCH refuses the sign-in, stop and report before building the rest.
- [ ] 1.2 Add the token refresh with rotation. Verify with tests on recorded token answers, including `invalid_grant`, and on the Mac that a refresh stores a new token.

## 2. Drafts over IMAP

- [ ] 2.1 Add the IMAP draft path to the Mac's `scch` backend: XOAUTH2, the `\Drafts` folder from `LIST`, APPEND with `\Draft` and `\Seen`. Verify with tests on a fake IMAP connection, and with a test that the module has no SMTP code and no IMAP command other than those the draft needs.
- [ ] 2.2 Build new mails and replies as the design describes, with reply-all and overrides. Verify with tests on a recorded mbox profile that a reply carries `In-Reply-To`, `References`, the subject and the recipients without the signed-in address.
- [ ] 2.3 Replace the refusal with the failure messages for a missing or expired sign-in and for an unreachable server. Verify with tests that search and read never read the token.

## 3. Release

- [ ] 3.1 Describe drafts on the Mac and the sign-in in the README's mail section, raise the version to 0.17.0 in `.omp-plugin/marketplace.json`, `plugin/package.json` and `package.json`, and run `bun run check:local`.
- [ ] 3.2 On the Mac, ask a fresh Tern session to draft a reply to Brian's mail about the HDB Global Search API. Verify that the draft shows in Outlook on the web in that conversation, with Brian as recipient, and that nothing was sent. Delete the trial draft afterwards.

## Workflow follow-up

- Merge, tag v0.17.0 and let both hosts upgrade, then run the sign-in on the Mac.
- Archive the change after the Mac runs the release.
