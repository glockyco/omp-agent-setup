# Proposal

## Why

The personal plugin repeats workflow instructions at startup and describes behavior that no longer matches Workbench, OMP or its own tools. Agents need shorter instructions, checks the tools can enforce and clear limits on what those checks protect.

## What Changes

- Keep the five always-applied rules and move repeated procedures behind skill and vault pointers. Update item handoff, make the private notes backup exception explicit and add an on-demand Tern skill.
- Check the GitHub ownership of `origin` before enforcing Conventional Commits. Reject breaking markers for personal repositories and relative targets for every action, including preview. Check preview targets without Git mutations.
- Document how headless agents hand off Bitwarden requests and when redaction and delivery cleanup apply. Gate structured edits of the Obsidian notes vault on a successful read of its skill.
- Compare visible options in any project, with a shorter review for small wording choices. Update the persona-trial service recipe and separate survey instructions from routine evidence work without adding another skill.
- Refer to Workbench's own API declaration and the vault's weekly review checklist. Correct hosted CI coverage without removing local macOS support.

## Capabilities

### New Capabilities

- `notes-vault-edit-gate`: Require the notes skill before structured edits to the notes vault.

### Modified Capabilities

- `personal-omp-plugin`: Short rules, item handoff, vault backup, comparison paths, persona trials and Tern guidance.
- `structured-commit`: Origin-based subject style, verified targets, foreign-repository guidance and the private backup exception.
- `vault-access`: Headless handoff, literal redaction and delivery cleanup boundaries.
- `research-evidence`: On-demand survey instructions, Windows Python and key-file use.
- `literature-survey`: Scoped survey procedure, explicit job lifetime and bounded exhaustive depth.
- `plugin-update-automation`: Hosted CI on Linux and Windows, with local macOS support.

## Impact

The personal plugin's rules, skills, extensions, release discovery fixtures and behavior tests change. README and AGENTS.md point to the owning contract for tool and CI behavior. Every explicit `repo` must be absolute. Preview requires a real Git work tree, and personal repositories no longer accept `!` subjects.

## Non-goals

Do not change the OpenSpec version, generator or generated adapters. Do not add push enforcement, a cross-session Bitwarden UI bridge or protection for shell and direct eval writes to the Obsidian vault. Do not change booking, mail, decks or other repositories.
