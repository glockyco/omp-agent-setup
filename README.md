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

Start a new OMP session to load the plugin. Use the plugin manager as the only installation path so OMP does not discover duplicate copies. Do not also pass `--extension` or `--plugin-dir`, or copy the plugin's rules or skills into your configuration.

Install the external tools for the capabilities you use. Vault access needs the official Bitwarden CLI `bw` on PATH. The research helper needs Python 3, and literature surveys need `omp` on PATH for their model calls. Language-server overrides in [plugin/lsp/lsp.json](plugin/lsp/lsp.json) need the corresponding server executables on PATH and matching project markers.

In Tern, the [Research surveys plugin](tern/research-surveys/README.md) shows running and recent literature surveys in the widget bar. Tern installs it separately from OMP's plugin manager.

## Upgrade

Hosts set up with nix-config check for newer plugin releases at login and hourly. To update now, refresh the catalog and check for a newer user-scope release:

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

Ask OMP to create a commit, investigate evidence, draft a paper section, run persona trials, [compare visible wording or design options](plugin/skills/compare-options/SKILL.md), work with the `notes` vault, or prepare its weekly review. The [skills](plugin/skills) explain their workflows and prerequisites. The [rules](plugin/rules) apply across sessions.

For a fresh session check, use the [Tern skill](plugin/skills/tern/SKILL.md) to open, observe and close a session.

Ask OMP to propose, explore, apply, update, sync, or archive an OpenSpec change. To load a workflow by name, type `/skill:openspec-<name>`, for example `/skill:openspec-propose`. Use `/skill:openspec` for help choosing a workflow. The [generated skills](plugin/skills) describe each workflow.

## Annotate in the browser

Annotation comes from Plannotator's own OMP plugin. This plugin registers no annotation commands. Install it on each host:

```sh
omp plugin install @plannotator/pi-extension
```

Its [README](https://github.com/backnotprop/plannotator/tree/main/apps/pi-extension#oh-my-pi-omp) describes `/plannotator-annotate`, `/plannotator-last` and the tool agents use to open reviews.

## What it changes

OMP manages the installed plugin cache and registry, authentication, sessions, and settings. The plugin payload does not install or update host tools. It contains no credentials, provider or model configuration, sessions, or mutable caches. The vault extension is the only part that writes to `~/.omp`, and only below `~/.omp/vault/`.

`personal_commit` verifies the work tree before previewing, creating or amending a local commit. Stage changes before committing. Use `personal_commit --help` for inputs and the [commit policy](plugin/skills/commit-policy/SKILL.md) for message and push rules.

Structured `edit` and `write` calls to the Obsidian `notes` vault require a successful `read` of `skill://notes` in the current context. This does not cover shell commands, Obsidian CLI calls or direct filesystem writes in eval. Follow the [notes skill](plugin/skills/notes/SKILL.md) on those routes too.

Use `vault --help` to find Bitwarden entries, request a field and use its private delivery file without reading its value into the conversation. The main session unlocks the vault and handles new approvals using OMP dialogs. Headless subagents can use entries marked "Allow always" after unlock or send a non-secret request to the main session.

The cached unlock expires at local midnight. Delivery files are removed when a later session starts or a vault call detects expiry, or when you lock the vault. No timer deletes them at midnight. Redaction covers registered literal values of at least six characters other than usernames in hooked text. It does not cover encoded values, images or output saved outside the hooks. Same-user code can read the delivery files.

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
test "$version" = "2.2.0" || { echo "Expected OpenSpec 2.2.0, observed $version. Ask the host tool owner to correct it." >&2; exit 1; }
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
if ($version.Trim() -ne '2.2.0') { Write-Error "Expected OpenSpec 2.2.0, observed $version. Ask the host tool owner to correct it."; exit 1 }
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

Before requesting review, inspect the [CI workflow](.github/workflows/ci.yml) for the hosted Linux and Windows jobs. The [path-selection contract](openspec/specs/repository/ci-path-classification/spec.md) explains when the native jobs are skipped. A skipped job has no runner log. Shared OpenSpec validation must still pass. For local checks, including on macOS, follow [AGENTS.md](AGENTS.md#checks).

Follow the [dependency update procedure](AGENTS.md#dependency-updates) to update the pinned OpenSpec CLI, regenerate the skills and refresh the workflow and offline hook pins together.

## License

[MIT](LICENSE) covers this repository's code and original text. The writing skill includes [Master-cai's upstream MIT license](plugin/skills/research-paper-writing/LICENSE).
