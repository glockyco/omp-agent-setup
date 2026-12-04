# Where things stand

Use this when the user asks where things stand or what to do next. Reuse an OpenSpec root and store already resolved for this operation. Otherwise, or if the working directory, selected store or root inputs changed, follow `skill://openspec/references/root.md` before continuing. Keep the selected-root flags. Reuse the change list from that lookup for selection when it is still current.

- Use the change list returned by root resolution.
- `openspec status --change "<name>" --json` shows which parts of a change's plan exist and what comes next. `openspec status --all --json` does this for every change.
- `openspec show "<name>"` prints a change or a spec.

Say where things stand in a sentence or two, name the next step and the skill that does it, and offer to do it. Do not start it until they say so.
