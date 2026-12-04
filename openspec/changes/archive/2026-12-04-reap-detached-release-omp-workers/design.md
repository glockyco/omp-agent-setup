# Design

OMP 19.4.3 can launch a Windows daemon with breakaway enabled. A foreground session can exit between the process-tree snapshots that tracked it. The daemon can remain alive with the DLL mapped from the disposable home. Individual invocations still stop their observed process trees and close their handles.

Before removing a Windows profile, use its unique isolated HOME and the exact binary under test to identify any remaining OMP roots. Feed their creation-qualified identities into the existing owned-tree shutdown. Check that the profile has no remaining OMP workers before deleting, without retrying deletion or terminating any process by basename alone.
