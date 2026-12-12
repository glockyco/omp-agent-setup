---
name: tern
description: Create, target, observe or close a Tern session, including a fresh OMP session for a host check, or run a command on another host that needs its desktop session, such as `gh`, Git over HTTPS or a plugin upgrade on the Mac.
---

# Tern

Use `tern <cmd> --help` for syntax. Run `tern whoami --json` to confirm the host and `tern inspect --json` to find the named session, its tabs and the intended pane or block. A session name identifies the whole session. A pane or block ID identifies the program or view you can observe or send input to. `TERN_PANE` is a pane ID, not a session name.

For work on another host, use SSH to start a session in that host's Tern daemon instead of running the program with `ssh -t` in a local pane. This puts the program in the destination host's desktop session, where `gh` and Git over HTTPS on the Mac can read the login keychain.

Korolev accepts SSH only while it's on the SCCH network or connected to the FortiClient VPN. Without the VPN, SSH to Korolev can authenticate and then drop with "Connection reset by peer", so check the VPN before looking for another cause.

Check cross-host failures in this order:

1. Run `ssh -o BatchMode=yes -o ConnectTimeout=8 macbook-pro true`. A connection, host key or authentication error is an SSH problem, not a Tern problem.
2. Run `ssh macbook-pro 'tern inspect --json'`. If SSH works but this command cannot reach the daemon, report that separately. The daemon check does not verify browser relay or desktop authorization.
3. Before sending a file, check that the local shell can read it. In Git Bash, opening the file with input redirection lets native Windows SSH receive its bytes without resolving a Git Bash `/tmp` path itself. Use a new destination file in a directory you control:

   ```bash
   test -r "$local_file" &&
     ssh macbook-pro 'umask 077; set -C; cat > "$HOME/tern-input.txt"' < "$local_file"
   ```

For a fresh OMP check:

1. Use `tern new session --help`, then create a uniquely named session with `tern new session NAME`. Set its working directory and launch program as needed. Keep it open if you need to observe a program that exits quickly.
2. Confirm the session and block in `tern inspect --json`. Use the block ID for `tern capture` or `tern send`, consulting each command's help. Observe the actual program and result before reporting the check. Do not type into a borrowed pane.
3. Use `tern kill session --help`, then close only the session you created with `tern kill session NAME`.
