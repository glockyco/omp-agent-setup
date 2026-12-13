---
name: tern
description: Check or use the Mac, Korolev or the personal Windows desktop, including their desktop sessions and any configured browser relay. Hand off a sign-in or CAPTCHA, or create, observe or close a Tern session, such as a fresh OMP session for a check. Also for commands that need a host's desktop session, such as `gh`, Git over HTTPS or a plugin upgrade on the Mac, or `glab` on Korolev.
---

# Tern

Use `tern <cmd> --help` for syntax. Run `tern whoami --json` to confirm the host and `tern inspect --json` to find the named session, its tabs and the intended pane or block. A session name identifies the whole session. A pane or block ID identifies the program or view you can observe or send input to. `TERN_PANE` is a pane ID, not a session name.

## Hosts

| | Mac (`macbook-pro`) | Korolev (`korolev`) | Personal Windows desktop (`desktop`) |
| --- | --- | --- | --- |
| SSH probe | `ssh -o BatchMode=yes -o ConnectTimeout=8 macbook-pro true` | `ssh -o BatchMode=yes -o ConnectTimeout=8 korolev hostname`, because its SSH shell is PowerShell | `ssh -o BatchMode=yes -o ConnectTimeout=8 desktop hostname`, because its SSH shell is PowerShell |
| Desktop daemon | `ssh macbook-pro 'tern inspect --json'` | `ssh korolev 'tern inspect --json'` | `ssh desktop 'tern inspect --json'` |
| Browser relay | Brave | Edge | None |
| Network | No FortiClient VPN | SSH only on the SCCH network or its FortiClient VPN | Reachable over the tailnet |

SSH to `desktop` logs in elevated. `TERN_DAEMON_SOCKET` routes SSH sessions to the person's unelevated Tern daemon. Never start a daemon over SSH. `desktop-ac` belongs to another account.

On the desktop, `gh` and Git over HTTPS find the person's sign-in only in an unelevated program, so run them in a Tern session there. Over SSH they fail with HTTP 401 or a credential error, which says nothing about the sign-in.

Each check answers one question. The SSH probe shows the route to that host, and `tern inspect` shows that its desktop daemon answers. Neither shows that the browser relay, a sign-in or another service works, so check that service from the session that will use it before you claim access.

Korolev accepts SSH only while it's on the SCCH network or connected to the FortiClient VPN. Without the VPN, SSH to Korolev can authenticate and then drop with "Connection reset by peer", so check the VPN before looking for another cause. The Mac has no FortiClient VPN. Use an SCCH-only service, such as the `scch` vault, where it is reachable, which is on Korolev unless the Mac is on the SCCH network.

For work on another host, use SSH to start a session in that host's Tern daemon instead of running the program with `ssh -t` in a local pane. This puts the program in the destination host's desktop session, where `gh` and Git over HTTPS on the Mac can read the login keychain. A command run over plain SSH sees neither the keychain nor the desktop, so its result doesn't show what the desktop session can do.

On Korolev, Git over HTTPS works over plain SSH, but sshd's RedirectionGuard rejects every path through a link the user created. So OMP commands that load plugins, `bun` from WinGet and Git hooks that run tools from a Bun `node_modules` fail there. Run them in a Tern session on Korolev, as [Korolev's remote-access runbook](https://github.com/glockyco/nix-config/blob/main/docs/operations/korolev-remote-access.md) describes.

`glab`, GitLab's command-line tool, is how agents work with merge requests, pipelines, job logs and issues on SCCH GitLab. It is installed on Korolev only, because the Mac has no route to SCCH GitLab. It keeps its sign-in in Windows' credential store, which programs started over plain SSH can't use, so run it in a Tern session on Korolev while Korolev is on the SCCH network or its VPN.

If `glab auth status --hostname gitlab.scch.at` reports no sign-in, run `glab auth login --hostname gitlab.scch.at --device` in that session. Accept the suggested hostnames, choose HTTPS, and answer No to authenticating Git, because Git Credential Manager already signs Git in. Give the person the one-time code to approve at https://gitlab.scch.at/oauth/device. It expires after about ten minutes.

## Browsers and sign-in

OMP's browser relay runs in Brave on the Mac and in Edge on Korolev, never Chrome, even where OMP's own messages say Chrome. A sign-in command such as `gh auth login` opens the desktop's default browser instead, which can differ from the relay browser.

The desktop has no relay. To use a page there, open it in the Tern window's built-in browser with `tern browser`, not in the Mac's relay browser, which has other sign-ins. Joining a server or group through an invite link changes the person's account, so ask before you open one.

When the person has to sign in, approve or solve a CAPTCHA, open the page where they can reach it, in the relay browser or a Tern pane on their desktop, and leave it at the prompt. Tell them where it is and wait. After they confirm, check the page or the service again before you continue, because the confirmation can arrive before the sign-in finished.

## Cross-host failures

Check in this order:

1. Run the host's SSH probe from the table. A connection, host key or authentication error is an SSH problem, not a Tern problem.
2. Run the host's desktop daemon check. If SSH works but this command cannot reach the daemon, report that separately. The daemon check does not verify the browser relay or desktop authorization.
3. Before sending a file, check that the local shell can read it. In Git Bash, opening the file with input redirection lets native Windows SSH receive its bytes without resolving a Git Bash `/tmp` path itself. Use a new destination file in a directory you control:

   ```bash
   test -r "$local_file" &&
     ssh macbook-pro 'umask 077; set -C; cat > "$HOME/tern-input.txt"' < "$local_file"
   ```

After a Tern update on Windows, the open tabs can end up in a second window that isn't shown, behind the update's dialog. Their programs keep running. Find both windows and their keys in `tern inspect --json`, move each tab into the shown window with `tern move BLOCK window KEY --whole-tab`, then close the empty window.

## Fresh OMP check

1. Use `tern new session --help`, then create a uniquely named session with `tern new session NAME`. Set its working directory and launch program as needed. Tern starts the launch command through the host's shell, so name the program, such as `omp`, rather than a path with spaces. On Korolev, `bash` in a launch command is WSL's, not Git Bash. Keep the session open if you need to observe a program that exits quickly.
2. Confirm the session and block in `tern inspect --json`. Use the block ID for `tern capture` or `tern send`, consulting each command's help. Observe the actual program and result before reporting the check. Do not type into a borrowed pane.
3. Use `tern kill session --help`, then close only the session you created with `tern kill session NAME`.
