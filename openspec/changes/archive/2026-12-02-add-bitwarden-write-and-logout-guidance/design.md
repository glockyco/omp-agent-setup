# Design

## Context

The plugin supplies the registered tool description, the always-applied policy and the finance skill. The Bitwarden web vault, not the plugin, owns changes to stored entries.

## Goals / Non-Goals

Keep each instruction at the point where the agent needs it. Do not add a tool action, change secret delivery or duplicate the private review instructions.

## Decisions

Keep Bitwarden edits in the web vault and fill secret fields directly from files to keep values out of the conversation. Use page controls in the signed-in Tern pane rather than navigating it.

Keep the logout check to one bullet. Put the yearly review pointer in the finance skill so the private README remains the source of the procedure.

## Risks / Trade-offs

The checks can observe tool registration, packaged Markdown and the installed system prompt. They do not prove that a live website completed logout or that a browser session can connect to Bitwarden.
