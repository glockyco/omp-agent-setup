## MODIFIED Requirements

### Requirement: Discoverable mail server

The plugin SHALL declare a local MCP server `mail` that OMP discovers from the installed plugin in any working directory. It SHALL offer the tools `search`, `read`, `thread`, `save`, `draft` and `discard`, and SHALL offer each thread as a resource.

#### Scenario: Start a session

- **WHEN** OMP starts with the manager-installed personal plugin in any working directory
- **THEN** the `mail` server's six tools are listed in the session
- **AND** OMP discovers the thread resource template `mail://{backend}/thread/{id}`

#### Scenario: Verify mail discovery without mailbox access

- **WHEN** the installed-release gate starts OMP with the manager-installed local server
- **THEN** it observes the tools and thread resource template through OMP's live discovery
- **AND** it invokes no mail tool and reads no thread
- **AND** an unusable launcher fails discovery even when the declaration is present
