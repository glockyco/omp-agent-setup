# Personal OMP Plugin

This [Oh My Pi](https://github.com/can1357/oh-my-pi) plugin provides personal workflows, including writing, research and work with the `notes` vault. It installs through OMP and leaves host tools and configuration to the host.

## Install

Install OMP on macOS, Linux, WSL, or Windows, then run:

```sh
omp plugin marketplace add glockyco/omp-agent-setup
omp plugin install --scope user personal@glockyco
omp plugin list
```

Start a new OMP session to load the plugin. Use the plugin manager as the only installation path so OMP does not discover duplicate copies. Do not also pass `--extension` or `--plugin-dir`, or copy the plugin's rules or skills into your configuration.

Read the [skill](plugin/skills) for each workflow's prerequisites. For secrets, install the official Bitwarden CLI `bw`. For LSP overrides, see the executable and project marker declarations in the [LSP configuration](plugin/lsp/lsp.json). The [Tern survey widget](tern/research-surveys/README.md) installs separately.

The plugin ships no agents. On a host whose `~/.omp/agent/config.yml` maps a model to the `writer` role (`modelRoles.writer`), copy [the writer agent](host/agents/writer.md) to `~/.omp/agent/agents/writer.md` and copy it again when it changes here. Its `model: "@writer"` resolves through that role. Without the role, the agent runs on the calling session's model, so it adds nothing there.

## Upgrade

To check for a newer user-scope release, refresh the catalog and preview upgrades:

```sh
omp plugin marketplace update glockyco
omp plugin upgrade --dry-run
```

If the preview lists `personal@glockyco (user)`, upgrade it and check the installed version:

```sh
omp plugin upgrade --scope user personal@glockyco
omp plugin list
```

A named upgrade forces a reinstall, even if the catalog version is unchanged or older. Only run it without a matching preview result to repair the installed copy deliberately. Start a new session after upgrading or repairing. `/reload-plugins` does not load new extension modules. `omp update` updates OMP itself, not this plugin.

## Use the skills and workflows

Describe the task to OMP or load the relevant [skill](plugin/skills) by name. The [rules](plugin/rules) apply across sessions.

- Use `/skill:openspec` to choose an OpenSpec workflow, or call one by name, such as `/skill:openspec-propose`.
- Read [the notes skill](plugin/skills/notes/SKILL.md) before editing the `notes` vault. It explains the structured edit gate and applies to shell and CLI work too.
- Use `personal_commit --help` with the [commit policy](plugin/skills/commit-policy/SKILL.md) to create a local commit.
- Use [the Tern skill](plugin/skills/tern/SKILL.md) to check something in a fresh session.
- For browser annotation, install [Plannotator's OMP plugin](https://github.com/backnotprop/plannotator/tree/main/apps/pi-extension#oh-my-pi-omp) and use its commands. This plugin does not register annotation commands.

### Access SCCH mail

Put Python 3 on the OMP host's PATH as `python`. The plugin starts the `mail` server with that command.

The `mail` server uses Microsoft Graph to search, read, save attachments, file mail and manage SCCH drafts. The code only permits the requests it needs and blocks sending, even if the Microsoft sign-in grants sending permissions. Fastmail uses separate tokens.

On each computer, try an SCCH `search`. If it says you need to sign in, run the command it prints in a desktop terminal on that computer, as the same user who runs OMP. The command runs `sign-in` with the installed plugin's `mail/server.py`. Select your SCCH account in the browser and finish signing in there. Retry the tool once the terminal reports success.

Korolev stores the sign-in encrypted for your Windows user in `%LOCALAPPDATA%\omp-mail\scch-sign-in.dpapi`. The Mac uses the `omp-mail-scch` Keychain item and can reuse a valid sign-in. If the sign-in expires or is revoked, run the same command again. If the server can't reach SCCH mail, open [Outlook on the web](https://outlook.cloud.microsoft/mail/) to check it yourself. Fastmail still works independently.

SCCH search includes sent and filed mail. Use words or the start of a word in the subject or body, not the middle of a word. Use a folder, a date range or a sender or recipient to narrow results. The search index can lag behind mailbox changes. Use `read` with a known mail id to check a recent move or flag change.

### Request a secret

Use `vault --help` to find a Bitwarden entry and request its field as a private file. Pass the file without reading its value into the conversation. The main session handles interactive unlock and approval.

The cached unlock expires at local midnight. Delivery files are removed when a later session starts or a vault call detects expiry, or when you lock the vault. No timer deletes them at midnight. Redaction covers registered literal values of at least six characters other than usernames in hooked text. It does not cover encoded values, images or output saved outside the hooks. Same-user code can read the delivery files.

## Validate OpenSpec in another repository

Use the [shared workflow](.github/workflows/openspec.yml) to validate another repository's active and archived OpenSpec artifacts and the specs its open changes would produce. It needs neither the plugin nor the calling repository's dependencies.

Call it at job level with a reviewed full release commit SHA:

```yaml
jobs:
  openspec:
    uses: glockyco/omp-agent-setup/.github/workflows/openspec.yml@<reviewed full release SHA>
```

Pass `openspec-root` under `with` if the directory containing `openspec/` is not the repository root. Do not copy the validator or generated skills into the calling repository.

For offline hooks, use the host-installed CLI and the matching generated version below. The hook checks active and archived artifacts. Shared CI is still required to check prospective specs. Correct version mismatches or missing archive support through host tooling, not a download in the hook.

POSIX:

```sh
set -eu
version="$(openspec --version)"
test "$version" = "2.4.1" || { echo "Expected OpenSpec 2.4.1, observed $version. Ask the host tool owner to correct it." >&2; exit 1; }
help="$(openspec validate --help)"
printf '%s\n' "$help" | grep -q -- --archived || { echo "OpenSpec lacks validate --archived." >&2; exit 1; }
export CI=1 OPENSPEC_TELEMETRY=0
openspec validate --all --strict --no-interactive
openspec validate --archived --strict --no-interactive
```

PowerShell:

```powershell
$version = & openspec --version
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
if ($version.Trim() -ne '2.4.1') { Write-Error "Expected OpenSpec 2.4.1, observed $version. Ask the host tool owner to correct it."; exit 1 }
$help = & openspec validate --help
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
if (-not ($help -match '--archived')) { Write-Error 'OpenSpec lacks validate --archived.'; exit 1 }
$env:CI = '1'; $env:OPENSPEC_TELEMETRY = '0'
& openspec validate --all --strict --no-interactive
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
& openspec validate --archived --strict --no-interactive
exit $LASTEXITCODE
```

Existing Nix callers can still use [`lib.openspecCheck`](flake.nix) for strict active and archived validation. Use the shared workflow for prospective specs.

## Change the plugin

Follow [AGENTS.md](AGENTS.md) to set up the development tools, run checks and prepare a release.

### Coordinate an OpenSpec update

New OpenSpec releases appear under Pending Approval on the [Dependency Dashboard](https://github.com/glockyco/omp-agent-setup/issues/5). Use the entry as a release notice. Leave it unchecked rather than opening a dependency-only pull request.

Update the exact OpenSpec dependency in `package.json` and regenerate `bun.lock` with the pinned Bun. Refresh the [Nix package lock and hashes](nix/openspec) for the same release. Run `bun run sync:openspec-adapters` to regenerate the workflow and hook version pins and the skill adapters. Review the generated files instead of editing or formatting them by hand. Run the [repository checks](AGENTS.md#checks). Do not source Nix OpenSpec from `llm-agents`. The dependency update does not authorize publication or a host upgrade.

Use a Node version supported by the selected OpenSpec release wherever the CLI runs. Keep archive validation available in any version you select.

## License

[MIT](LICENSE) covers this repository's code and original text. The writing skill includes [Master-cai's upstream MIT license](plugin/skills/research-paper-writing/LICENSE).
