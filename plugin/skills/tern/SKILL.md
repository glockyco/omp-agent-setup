---
name: tern
description: Create, target, observe or close a Tern session, including a fresh OMP session for a host check, or run a command on another host that needs its desktop session, such as `gh`, Git over HTTPS or a plugin upgrade on the Mac.
---

# Tern

Use `tern <cmd> --help` for syntax. Run `tern whoami --json` to confirm the host and `tern inspect --json` to find the named session, its tabs and the intended pane or block. A session name identifies the whole session. A pane or block ID identifies the program or view you can observe or send input to. `TERN_PANE` is a pane ID, not a session name.

For work on another host, use SSH to start a session in that host's Tern daemon instead of running the program with `ssh -t` in a local pane. This puts the program in the destination host's desktop session, where `gh` and Git over HTTPS on the Mac can read the login keychain.

For a fresh OMP check:

1. Use `tern new session --help`, then create a uniquely named session with `tern new session NAME`. Set its working directory and launch program as needed. Keep it open if you need to observe a program that exits quickly.
2. Confirm the session and block in `tern inspect --json`. Use the block ID for `tern capture` or `tern send`, consulting each command's help. Observe the actual program and result before reporting the check. Do not type into a borrowed pane.
3. Use `tern kill session --help`, then close only the session you created with `tern kill session NAME`.
