# Personal OMP Plugin

Personal OMP Plugin adds commit guidance, research and paper-writing skills, Bitwarden secrets, and OpenSpec workflows to [Oh My Pi](https://github.com/can1357/oh-my-pi). It is a personal configuration, including workflows for the `notes` vault, rather than a general-purpose OMP setup.

The repository publishes the `personal` plugin through the `glockyco` marketplace. It does not install OMP or the external tools its capabilities use.

## Install

Install OMP on macOS, Linux, WSL, or Windows, then run:

```sh
omp plugin marketplace add glockyco/omp-agent-setup
omp plugin install --scope user personal@glockyco
omp plugin list
```

Start a new OMP session to load the plugin. Use the plugin manager as the only installation path, so OMP does not discover duplicate copies. Do not also pass `--extension` or `--plugin-dir`, or copy the plugin's rules, skills, or commands into your configuration.

Install the external tools for the capabilities you use. Vault access needs the official Bitwarden CLI `bw` on PATH. The research helper and the mail server need Python 3, the mail server as `python` on PATH, and literature surveys need `omp` on PATH for their model calls. Language-server overrides in [plugin/lsp/lsp.json](plugin/lsp/lsp.json) need the corresponding server executables on PATH and matching project markers.

In Tern, the [Research surveys plugin](tern/research-surveys/README.md) shows running and recent literature surveys in the widget bar. Tern installs it separately from OMP's plugin manager.

## Upgrade

Refresh the catalog before upgrading, then check the installed version:

```sh
omp plugin marketplace update glockyco
omp plugin upgrade --scope user personal@glockyco
omp plugin list
```

Start a new session afterwards. `/reload-plugins` does not load new extension modules. `omp update` updates OMP itself, not this plugin.

## Use the skills and workflows

Ask OMP to create a commit, investigate research evidence, survey the literature on a topic, draft a paper section, check material with persona trials, [compare options](plugin/skills/compare-options/SKILL.md) for text that players see and visible design in game projects, work with the `notes` vault, or prepare its weekly review. The [skills](plugin/skills) describe when each workflow applies and its prerequisites. The [rules](plugin/rules) apply across sessions and cover commits, prose, documentation, comparisons, project handoffs and reading mail.

The plugin exposes OpenSpec commands with the `/personal:` prefix:

```text
/personal:opsx-propose
/personal:opsx-explore
/personal:opsx-apply
/personal:opsx-update
/personal:opsx-sync
/personal:opsx-archive
```

Follow each command's prompts in the repository you want to change. The [generated command definitions](plugin/commands) describe their inputs. Generated instructions may use `/opsx-*` as shorthand, but the installed commands need the prefix.

## Annotate in the browser

Annotation comes from Plannotator's own OMP plugin. This plugin registers no annotation commands. Install it on each host:

```sh
omp plugin install @plannotator/pi-extension
```

Its [README](https://github.com/backnotprop/plannotator/tree/main/apps/pi-extension#oh-my-pi-omp) describes `/plannotator-annotate`, `/plannotator-last` and the tool agents use to open reviews.

## What it changes

OMP manages the installed plugin cache and registry, authentication, sessions, and settings. The plugin payload does not install or update host tools. It contains no credentials, provider or model configuration, sessions, or mutable caches. The vault extension is the only part that writes to `~/.omp`, and only below `~/.omp/vault/`.

Skills can direct work on repository files and vault notes. The `personal_commit` tool creates or amends local Git commits after files have been staged, or previews the commit without changing the repository. It does not stage or push.

The `vault` tool gives agents secrets from Bitwarden vaults without the values entering the conversation. The `scch` vault is SCCH's Vaultwarden. Any other vault name asks for its server on first use. The agent searches entry names and asks for a field, and the tool writes the value to a private file under `~/.omp/vault/files/` and returns its path. The first use of each entry asks you to allow it always, once, or deny it. Login, two-step codes and unlock happen in masked OMP prompts. The unlock lasts until local midnight and is kept in Windows DPAPI or the macOS Keychain. Delivered values are replaced with `[vault:...]` labels in tool results and in everything sent to the model provider. Values inside images or encodings such as base64 are not recognized, and a tool that saves its own output before OMP's result hook runs can keep a value on disk. The extension does not sandbox same-user code, which can read the delivery files.

The `mail` MCP server lets agents search and read mail and save drafts, and has no way to send. On Windows it reads the SCCH mailbox through classic Outlook. Private mail comes from Fastmail through the read-only token at `~/.config/credentials/fastmail-token`. `~/.config/omp-mail/config.json` can list `serviceAddresses`, glob patterns of addresses whose mail searches leave out by default. The server marks mail text as written by its sender, and when a mailbox can't be reached it says where the mail is still available.

## Validate OpenSpec in another repository

This repository also publishes a reusable [OpenSpec validation workflow](.github/workflows/openspec.yml). It checks active and archived artifacts without requiring the plugin or the calling repository's dependencies.

CI also archives every open change in a disposable copy of the OpenSpec artifacts and strictly validates the resulting specs. This catches invalid full requirements before merge, even when their deltas pass validation. The simulation leaves the checkout unchanged, accepts repositories with no open changes and does not require unfinished active tasks to be complete.

Call it at job level, replacing the placeholder with a reviewed full release commit SHA:

```yaml
jobs:
  openspec:
    uses: glockyco/omp-agent-setup/.github/workflows/openspec.yml@<reviewed full release SHA>
```

If `openspec/` is not at the repository root, pass `openspec-root` under `with` as the repository-relative directory that contains it. Keep the reference immutable so updates can be reviewed. The shared workflow owns the validation flags and uses a generated CLI pin from this repository's [development dependency](package.json). It cannot read that manifest from a caller's checkout. Do not copy its implementation or the plugin's generated adapters into the calling repository.

Local hooks can validate active and archived artifacts offline with a host-provisioned OpenSpec CLI. These short commands do not simulate archive, so the shared CI check remains required for prospective specs. The expected versions below are generated from the same dependency. The commands stop when the CLI does not match or lacks `validate --archived`. Correct a mismatch through host provisioning, not with a download in the hook.

POSIX:

```sh
set -eu
version="$(openspec --version)"
test "$version" = "1.14.3" || { echo "Expected OpenSpec 1.14.3, observed $version. Ask the host tool owner to correct it." >&2; exit 1; }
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
if ($version.Trim() -ne '1.14.3') { Write-Error "Expected OpenSpec 1.14.3, observed $version. Ask the host tool owner to correct it."; exit 1 }
$help = & openspec validate --help
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
if (-not ($help -match '--archived')) { Write-Error 'OpenSpec lacks validate --archived.'; exit 1 }
$env:CI = '1'; $env:OPENSPEC_TELEMETRY = '0'
& openspec validate --all --strict --no-interactive
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
& openspec validate --archived --strict --no-interactive
exit $LASTEXITCODE
```

Existing Nix consumers can use `lib.openspecCheck` from [flake.nix](flake.nix).

## Change the plugin

[AGENTS.md](AGENTS.md) covers the development environment, checks, generated adapters, dependency updates, and release procedures. Use its setup instructions before running the complete native gate:

```sh
bun run ci
```

[package.json](package.json) defines the individual checks. [openspec/specs](openspec/specs) holds the behavior contracts. Documentation-only changes do not need a version bump. Runtime changes follow the release procedure in AGENTS.md.

Before requesting review, inspect the pull request's individual CI checks. The [path-selection contract](openspec/specs/repository/ci-path-classification/spec.md) explains when native gates run or are skipped. A skipped native gate has no runner log to inspect. Shared OpenSpec validation must still pass, so fix artifact errors rather than treating skipped native work as complete validation. Follow [AGENTS.md](AGENTS.md#checks) for local checks.

Select the OpenSpec CLI only through the exact development dependency in [package.json](package.json). Renovate leaves it alone, because a change to the manifest alone cannot pass. After updating it, install the updated dependencies and run `bun run sync:openspec-adapters` to refresh the reusable workflow, both offline-hook snippets above, and the generated adapters together. Refresh the independent [Nix npm lock](nix/openspec/package-lock.json) and its fixed hashes for the same selection. The native toolchain and adapter checks reject stale generated mirrors, and the native toolchain check also rejects a Nix lock with a different root version.

## License

[MIT](LICENSE) covers this repository's code and original text. The writing skill includes [Master-cai's upstream MIT license](plugin/skills/research-paper-writing/LICENSE).
