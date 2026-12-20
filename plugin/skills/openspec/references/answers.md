# Answers to common questions

Check an answer against the CLI's own help (`openspec <command> --help`) before you rely on a flag.

## Where things live

- `openspec/specs/<capability>/spec.md`: how the system behaves today, as requirements with scenarios.
- `openspec/changes/<name>/`: one planned change. Usually `proposal.md`, `specs/` (the spec updates), `design.md` (optional), and `tasks.md`.
- `openspec/changes/archive/`: finished changes.
- `openspec/config.yaml`: the project's schema, workflow guidance, and linked presets.

## Checking things

- What is in progress: `openspec list`. The specs: `openspec list --specs`.
- Where one change stands: `openspec status --change "<name>"`.
- Read a change or a spec: `openspec show "<name>"`.
- Check the files are well formed: `openspec validate "<name>"`, or `openspec validate --all`.
- A dashboard of everything: `openspec view`.

## Configure an existing OpenSpec project

If configuration work needs project state, first follow `skill://openspec/references/root.md`.

Get the OpenSpec skills through OMP's managed `personal@glockyco` plugin. Follow its upgrade procedure in the [plugin README](https://github.com/glockyco/omp-agent-setup#upgrade). Do not refresh or install project copies. For an explicit request to inspect the OpenSpec CLI, `openspec update --help` and `openspec update --dry-run --json` are read-only.

- To save approved project guidance, read `project-config.md`.
- See or change the artifact workflow: `openspec schemas` lists the schemas, `openspec templates` shows where each artifact's template comes from.
- Use the same setup in several projects: share it as a preset.

### Inspect configured actions

The installed workflows do not run project-configured lifecycle actions. If the user asks what is configured, follow `skill://openspec/references/root.md` and run `openspec lifecycle actions --json` with the selected-root flags. The command lists actions without running them.

## Stores

A store is a separate OpenSpec repository registered on this machine, for specs that live outside the code. `openspec store --help` lists its commands. Most commands accept `--store <id>` to work in a store instead of this project.

## Something is wrong

- Run `openspec doctor` and read what it reports.
- To tell the maintainers, use `openspec feedback "<message>"`, after the user approves the message.
