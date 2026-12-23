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

Use OpenSpec for permanent changes to behavior that code produces or a host must provide. The rules and skills are the only source of their own text, so change them directly and explain why in the commit. Read the relevant [accepted spec](openspec/specs), create one change, run `openspec validate <change> --strict`, and include the completed archive and accepted specs in the implementation pull request. OpenSpec is the [sole tracked planning workflow](openspec/specs/repository/planning-state/spec.md).

Run `bun run sync:openspec-adapters` to regenerate the OpenSpec skills and version mirrors. Review and include the generated diff. Do not hand-edit or format generated files, run `openspec init` in a consumer, or add project copies or command aliases. Use `bun run check:openspec-adapters` for a read-only freshness check. Consumers follow the [portable validation recipe](README.md#validate-openspec-in-another-repository). Keep `lib.openspecCheck` working for phd-thesis and test-generalization under the [fleet validation contract](openspec/specs/fleet-openspec-validation/spec.md).

## Runtime boundaries

- Keep [`plugin/`](plugin) self-contained and limited to runtime content. Do not ship credentials, provider or model configuration, services, development tools, tests or mutable state. Do not depend on a checkout, sibling repository, Homebrew or a global package manager.
- Do not write to `~/.omp` except from the vault extension under `~/.omp/vault/`. Do not patch OMP or install or update host prerequisites.
- Do not introduce wrappers, `--extension` or `--plugin-dir` delivery, a Nix runtime package, copied user configuration or compatibility aliases. Use OMP's Bun runtime APIs unless they cannot implement the capability clearly.
- Keep the [commit tool's hooks](openspec/specs/structured-commit/spec.md#requirement-hook-preserving-git-execution) authoritative and preview read-only. Do not add staging, push or planning operations to the tool. Follow the [commit policy](plugin/skills/commit-policy/SKILL.md) for checkpoints and commits.
- Keep secrets out of tool arguments and results, including revised arguments. Keep vault redaction hooks synchronous and free of I/O. Follow the [private login contract](openspec/specs/vault-access/spec.md#requirement-private-login-and-unlock) for child environment and code delivery.
- Follow the [research evidence contract](openspec/specs/research-evidence/spec.md) for scope, source precedence, PDF validation, Unpaywall identity and bibliography conventions. Do not invent citation metadata. Preserve the writing skill's support assets, upstream MIT license and rights record in the `add-research-paper-writing-skill` change.
- Start from OMP's LSP catalog. Add an override only when a representative scenario fails without it and passes with it. Keep one primary server per language and let hosts supply the executable.
- Ask before you add a skill or an always-loaded rule to the plugin. Show the real sessions where agents fail without it, a run without it and what neither the model nor OMP's prompt already covers, because every always-loaded line and skill description costs each session context, and an addition can steer agents wrong. A synthetic trial can test an addition but does not justify one.

## Checks

Use `bun run check:local` for the fast pre-push gate and `bun run ci` for a runtime release. [CI](.github/workflows/ci.yml) and the [path selection contract](openspec/specs/repository/ci-path-classification/spec.md) distinguish hosted checks from local macOS support. Follow the [branch-protection contract](openspec/specs/plugin-update-automation/spec.md#requirement-enforced-cross-system-checks), including up-to-date branches and the retained Nix context, so stale checks cannot reserve a release version.

Test permanent behavior changes with observable failures, not source text. Follow the [native test contract](openspec/specs/repository/native-development/spec.md) when changing test selection or coverage. Preserve isolated scratch ownership under the [installed-release contract](openspec/specs/repository/installed-release-verification/spec.md). Observe every expected LSP probe before judging selection within the existing deadline. Retain the unexpected-server assertions.

## Dependency updates

Use the [dependency ownership contract](openspec/specs/plugin-update-automation/spec.md#requirement-explicit-dependency-ownership) and [Renovate configuration](renovate.json). Keep updates reviewable. Do not add a competing Nix scheduler or store App credentials here. The [workstation runbook](https://github.com/glockyco/nix-config/blob/main/docs/operations/dependency-updates.md) owns central update operations.

Regenerate the lockfile with the selected Bun when native dependencies change. Follow the [coordinated OpenSpec update](README.md#coordinate-an-openspec-update) when changing the OpenSpec pin. For an OMP pin update, run `bun run sync:release-omp -- vX.Y.Z`, review every digest and run the cross-system checks. The pin update does not authorize publication or a host upgrade.

## Release

Prepare one pull request with the runtime change, matching version bumps in the same commit, and the completed OpenSpec archive and accepted specs. [Version rules](openspec/specs/plugin-update-automation/spec.md#requirement-version-signalled-marketplace-releases) identify the declarations and when a bump is required.

Collect changes that can wait into one release a week, because each release reaches open sessions only after a restart. Release a fix on its own when it stops work or gives wrong results.

Use installed-release CI for routine acceptance. For changed visual behavior, also verify the actual interface in fresh Tern-managed OMP sessions on Korolev and macbook-pro. Do not substitute isolated probes for that check or repeat routine release smoke on both hosts.

Merge a requested pull request once its required checks pass against the current default branch. No separate merge approval is needed. The merge publishes the plugin. Tag that published commit with immutable `vX.Y.Z` for traceability. Roll back by publishing known-good content as a newer version. See the [release contract](openspec/specs/plugin-update-automation/spec.md#requirement-deliberate-runtime-release) and [upgrade instructions](README.md#upgrade).
