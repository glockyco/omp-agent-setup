# Proposal

## Why

The installed release gate used an older OMP binary and inferred tool registration from system-prompt formatting. It did not prove that the manager-installed mail launcher could advertise tools and thread resources. Hosted checks repeated the same OpenSpec validation and some behavior tests, while adapter synchronization could temporarily remove skills that were still part of the payload.

## What Changes

- Use the reviewed host OMP release and observe the tool registry and MCP catalog in an isolated profile.
- Keep one artifact validation job in hosted CI and preserve separate native and Nix packaging checks. Verify the installed cache directly rather than rerunning source Bun suites against an identical payload.
- Publish staged OpenSpec adapter updates without removing paths that remain part of the generated payload.

## Capabilities

### Modified Capabilities

- `personal-omp-plugin`: Isolated installed-release discovery, cache parity and division of native checks.
- `mail-access`: Read-only discovery of the installed MCP tools and thread resource template.
- `fleet-openspec-validation`: Independent Nix checks, one hosted artifact check and safe adapter publication.

## Impact

The release gate, native CI and the OpenSpec synchronization command change. The installed plugin payload and the retained Nix consumer interface do not change.
