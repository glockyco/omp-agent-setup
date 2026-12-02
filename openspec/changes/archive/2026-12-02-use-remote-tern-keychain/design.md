# Design

## Context

Tern's daemon starts programs inside the desktop session on its own host. SSH can call the remote Tern CLI without making the programs that Tern starts children of the SSH login shell. On the Mac the desktop session can read the login keychain used by `gh` and Git over HTTPS.

## Decisions

- Teach remote launch in the Tern skill, where agents already look up the commands to create and observe a session. Do not copy host-specific executable paths into the skill.
- Teach the credential requirement and failure handling in the notes skill, alongside the vault backup procedure. Keep its existing rebase, staging, and push safeguards. Switching Git transports or moving a local branch does not fix a keychain failure.

## Verification

The incident supplied a live comparison: the Mac SSH launch could not read the keychain, and `gh auth status` accepted the credential in a session launched by the Mac's Tern daemon. Use that result without touching the actual notes vault. Review the installed guidance against the remote start and failed-credential scenarios. Existing release checks cover skill discovery. Do not add a test that pins prose.
