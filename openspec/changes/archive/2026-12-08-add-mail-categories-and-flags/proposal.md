# Proposal

## Why

Agents can change an SCCH mail's categories but cannot read them back or manage its follow-up flag. Workbench uses the flag's due date, so agents still have to open Outlook to check or change it.

## What Changes

- Show Outlook categories and the follow-up flag when reading one SCCH mail. On the Mac, keep serving the local copy if Outlook metadata is unavailable.
- Give agents the Workbench link to copy into vault tasks for SCCH mail.
- Let `file` set a due date or clear a flag without changing the mail's folder.
- Report the flag after filing and preserve the existing no-send and no-delete limits.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `mail-access`: read SCCH categories and flags, and set or clear follow-up flags.

## Impact

- The mail server, its classic Outlook bridge, the mail tests and the plugin's release version.
