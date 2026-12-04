# Design

## Context

OMP 19.4.3 mounts discoverable tools as shell commands by default and renders a compact command catalog instead of the earlier `xd://` links. The tools are present even when neither the old links nor direct tool definitions appear in RPC state. The accepted mail contract now has six tools, including `save`.

## Decisions

- Select OMP's supported direct tool mode in the isolated profile and read tool identities from RPC state. Use OMP's resource catalog for an unadvertised URI to observe the live thread template without calling a mail tool or resolving a thread. Keep the tool identities independent of the server implementation.
- Derive installed skills and rule load markers from the source payload. Keep an independent check where a deleted source capability or unreferenced runtime asset would otherwise look intentional. Compare installed files against the reference payload, including bytes and permissions, so the source Bun tests need not run again against the same code. Retain the Python behaviors exercised only at the installed boundary.
- Let the reusable workflow own hosted artifact validation. Native jobs still exercise their own toolchains and generated adapter freshness. Retain the separate Nix version and adapter checks because a broken Nix package can pass npm checks. Keep the reusable Nix validator for unmigrated consumers.
- Stage the generated tree on the checkout's filesystem. A single rename cannot portably replace a nonempty directory. Rename new subtrees into place and replace changed files atomically without deleting existing directories first. Remove obsolete entries after publishing their replacements. Each reader sees a complete old or new version of an individual file, not a simultaneous snapshot of every file.
- Resolve the Biome schema from the installed CLI package so a dependency update cannot leave a separate schema version behind.
