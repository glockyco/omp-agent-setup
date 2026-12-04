# Proposal

## Why

On the Mac, a mail that was moved to another folder showed up several times in search, because Thunderbird keeps the old copy in the first folder's mbox file until it compacts that folder.

## What Changes

- The Thunderbird copy shows each mail once, in the folders whose `.msf` index points to it, and in the folders of every copy when no index does.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `mail-access`: search on the Thunderbird copy lists each mail once.

## Impact

- `plugin/mail/server.py`: `ThunderbirdBackend.messages`, `read_mbox` and a reader for the storeToken column of Thunderbird's Mork index.
- `tests/test_mail_server.py`.
