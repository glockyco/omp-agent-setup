# Proposal

## Why

Agents keep having to be told that they can read mail, and when they do, they script Outlook from scratch. Since 2026-10-01, about 150 Outlook calls in 20 sessions had about 20 failures, mostly quoting between bash and PowerShell and a search box that Outlook on the web hides in the Tern pane. A search that read every mail took over 180 seconds, while Outlook's own filter searches the whole SCCH mailbox in under 3 seconds. Graph, Microsoft's Mail MCP server and Work IQ all need admin approval at SCCH and at AAU, so they are no option.

## What Changes

- Add a local MCP server `mail`, shipped in the plugin and declared in the plugin's `.mcp.json`, with the tools `search`, `read`, `thread` and `draft`, and mail threads as resources.
- Two backends:
  - `scch`: classic Outlook on Korolev through COM, for the SCCH mailbox. On the Mac, Thunderbird's local copy of the mailbox, because Windows refuses COM from an SSH logon.
  - `fastmail`: Fastmail over JMAP with the existing read-only token, for private mail. This includes the Gmail accounts Fastmail fetches and the imported AAU staff mailbox.
- The server never sends mail. `draft` saves a draft in Outlook for review. It marks every mail text as external content.
- Search leaves out service mail by default: Fastmail mail to a configured service address pattern, such as the sign-up account or Masked Email.
- When a backend can't be reached, the server names it and the route that still works.
- The mail rule points agents to the server.
- Release as a new minor version.

## Capabilities

### New Capabilities

- `mail-access`: agents search and read SCCH and private mail and draft SCCH replies through one local MCP server, without sending.

### Modified Capabilities

None. The mail rule's pointer to the server is a requirement of `mail-access`.

## Impact

- New files under `plugin/`: the server, the Outlook script and `.mcp.json`. The server needs Python 3, which the research helper already requires.
- Korolev needs the Fastmail token at `~/.config/credentials/fastmail-token`, which `nix-config` delivers only on the Mac today.
- The Mac needs Thunderbird with the SCCH account, every folder kept offline.
- Hosts keep the previous behavior until they upgrade.
