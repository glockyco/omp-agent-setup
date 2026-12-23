# AGENTS.md

Source for the [personal OMP plugin](README.md). OMP's plugin manager owns its delivery. Hosts own OMP, external tools and OMP state.

## Setup

Use host Git, the Bun version in [`.bun-version`](.bun-version), and the Node and Python versions in [native CI](.github/workflows/ci.yml). On Windows use Git for Windows, not Nix or WSL.

```sh
bun run check:toolchain
bun install --frozen-lockfile
bun x --no-install lefthook install
python -m venv .venv
.venv/bin/python -m pip install --only-binary=:all: -r requirements-dev.txt
```

On Windows, run `& .\.venv\Scripts\python.exe -m pip install --only-binary=:all: -r requirements-dev.txt` instead of the last command and check `$LASTEXITCODE` after native commands. Use the CI-selected Python to create the venv. Set `PYTHON_BIN` only to select another interpreter explicitly. Do not install global tools or change PATH for this setup.

## Planning

Plan work in the conversation or the vault item. This repository has no tracked planning format.

- Ask before you add a skill or an always-loaded rule to the plugin. Show the real sessions where agents fail without it, a run without it and what neither the model nor OMP's prompt already covers, because every always-loaded line and skill description costs each session context, and an addition can steer agents wrong. A synthetic trial can test an addition but does not justify one.

## Runtime boundaries

- Keep [`plugin/`](plugin) self-contained and limited to runtime content. Do not ship credentials, provider or model configuration, services, development tools, tests or mutable state. Do not depend on a checkout, sibling repository, Homebrew or a global package manager.
- Do not write to `~/.omp` except from the vault extension under `~/.omp/vault/`. Do not patch OMP or install or update host prerequisites.
- Do not introduce wrappers, `--extension` or `--plugin-dir` delivery, a Nix runtime package, copied user configuration or compatibility aliases. Use OMP's Bun runtime APIs unless they cannot implement the capability clearly.
- Keep Git hooks authoritative for `personal_commit` and keep preview read-only. Do not add staging, push or planning operations to the tool.
- Keep secrets out of tool arguments and results, including revised arguments, and keep vault redaction hooks synchronous and free of I/O. Use private OMP dialogs for sign-in, pass passwords and API keys only in the `bw` child's environment, and send two-step codes only to its stdin after its prompt.
- Keep the acquisition and citation rules in the [research-evidence skill](plugin/skills/research-evidence/SKILL.md) and its helper. Preserve the writing skill's support assets, upstream MIT license and [rights record](docs/research-paper-writing-rights.md).
- Start from OMP's LSP catalog. Add an override only when a representative scenario fails without it and passes with it. Keep one primary server per language and let hosts supply the executable.

## Checks

Use `bun run check:local` for the fast pre-push gate and `bun run ci` for a runtime release. [CI](.github/workflows/ci.yml) runs the full native gate on Linux and Windows when selected. Use macOS for local verification.

Keep the Linux, Windows, Renovate policy and `nix-openspec` checks required for every actor, including automation and administrators. Require branches to be up to date before merging so stale checks cannot reserve a release version.

Test behavior with observable failures rather than source text. Keep real-toolchain and process-lifecycle tests in full native CI with the per-file coverage floor, outside the fast local test set.

Keep installed-release verification inside its own home, with no real provider credentials or model calls. Wait for every expected LSP probe within the existing deadline and retain the unexpected-server assertions.

## Dependency updates

Use [Renovate](renovate.json) for routine dependencies and the procedures below for OMP and OpenSpec. Leave Nix flake updates to the [central scheduler](https://github.com/glockyco/nix-config/blob/main/docs/operations/dependency-updates.md). Do not add a competing scheduler or store App credentials here.

Regenerate the lockfile with the selected Bun when native dependencies change. Follow the [coordinated OpenSpec update](README.md#coordinate-an-openspec-update) when changing the OpenSpec pin. For an OMP pin update, run `bun run sync:release-omp -- vX.Y.Z`, review every digest and run the cross-system checks. The pin update does not authorize publication or a host upgrade.

Keep `lib.openspecCheck` and the central flake update target until `phd-thesis` and `test-generalization` pass the [shared workflow](README.md#validate-openspec-in-another-repository) on their default branches and remove their legacy checks and adapter wiring. Ask before removing the interface and update target.

## Release

Prepare one pull request per runtime release. Bump the personal entry in `.omp-plugin/marketplace.json`, `plugin/package.json` and root `package.json` to the same version in the commit that changes the runtime payload or its delivery metadata.

Collect changes that can wait into one release a week, because each release reaches open sessions only after a restart. Release a fix on its own when it stops work or gives wrong results.

Use installed-release CI for routine acceptance. For changed visual behavior, also verify the actual interface in fresh Tern-managed OMP sessions on Korolev and macbook-pro. Do not substitute isolated probes for that check or repeat routine release smoke on both hosts.

Merge a requested pull request once its required checks pass against the current default branch. The merge publishes the plugin without separate merge approval. Tag the published commit with an immutable `vX.Y.Z` tag. To roll back, publish known-good content as a newer version and follow the [upgrade instructions](README.md#upgrade).
