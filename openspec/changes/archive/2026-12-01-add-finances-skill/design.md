# Design

## Context

The plugin already ships short skills that direct agents to procedures maintained outside the release. Finance records and operating instructions are private, while the plugin and its release tests are public.

## Goals / Non-Goals

Keep skill discovery independent of the private checkout. Do not add a finance extension, a new credential path or any automated approvals.

## Decisions

- Use a pointer skill instead of an embedded runbook. The procedure can change without a plugin release, and the public package does not need financial records or account details.
- Keep approval and credential handling explicit at the entry point rather than relying on the runbook alone. Agents need to know those limits before opening accounts or importing rows.
- Extend the existing release inventories rather than adding a finance-specific test harness. The installed gate already exercises discovery without the private workspace.

## Risks / Trade-offs

- A private workspace move can break the pointer. The skill names both the workspace and the section to locate, and installation remains independent of its location.
