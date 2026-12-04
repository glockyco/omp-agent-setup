# Resolve the OpenSpec root

Use this before project-specific lookup or writes. General OpenSpec help and plugin refresh advice do not need a project root.

1. If a standalone store is selected, discover its registered id with `openspec store list --json`. Keep `--store <id>` on every command that supports it. Otherwise keep the working directory and let the CLI resolve the local root or declared store.
2. Run `openspec list --json` with the selected-root flags. Carry the returned `root.path`, working directory, flags and change list into the next workflow. Reuse them unless those inputs changed or the next operation needs current state. Do not reuse the previous root after selecting a different store.
3. If the root is null, read the diagnostic even if the command exits non-zero. A declaration error naming `openspec/config.yaml` or `config.yml` (such as `Declared in` or `Invalid store declaration in`) means the project declares a store that cannot be resolved. If needed, obtain that diagnostic with `openspec context --json` and the same selected-root flags. Report the message and fix, then stop. Report and stop on other lookup errors. Only `no_openspec_root` without a declaration error means the project does not have a root.
4. If there is no OpenSpec root and the workflow was selected automatically, continue without OpenSpec. If it was requested explicitly, stop before writing. Ask whether to use an existing registered store or continue without OpenSpec. Do not initialize a consumer, make its `openspec/` tree by hand or let a command create a root as a side effect.
