## Why

The mail contract still assigns search routing to the mail rule, even though the rule now describes only how agents should use the server and handle mail evidence. Two descriptions also imply that native validation still depends on Nix.

## What Changes

- Keep the installed mail rule and thread-reading safeguards in one requirement. Assign search scope and discoverability to the search tool.
- Describe dependency automation and the retained Nix interface without implying that native workflows use Nix.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `mail-access`: Consolidate the mail rule and keep mailbox routing in the MCP tool contract.

## Impact

Accepted specs and a flake comment only. No plugin payload, tool behavior or Nix interface changes.
