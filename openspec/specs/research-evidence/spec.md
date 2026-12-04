# research-evidence Specification

## Purpose
Define one evidence workflow that finds, acquires, reads, verifies, and registers literature without fabricated metadata or unsupported characterization.

## Requirements

### Requirement: Ordered evidence workflow

For a paper search or evidence request, the skill SHALL guide `search -> screen -> acquire -> read -> verify metadata -> register` and SHALL require relevant full-text reading before characterizing a paper.

Metadata-only citation maintenance SHALL verify authoritative metadata and update registration without unrelated evidence work. Requests that characterize papers or support claims SHALL use the full workflow.

#### Scenario: Add a paper to a writing repository

- **WHEN** a DOI, arXiv identifier, or candidate title is supplied for use as evidence
- **THEN** the workflow verifies authoritative metadata, acquires and reads relevant text, and only then registers and characterizes the citation

#### Scenario: Repair citation metadata only

- **WHEN** the user asks only to verify a DOI or correct an existing bibliography entry
- **THEN** the workflow verifies the metadata against authoritative sources and updates the registration
- **AND** it does not search for, acquire, or read full text unless that work is necessary to resolve the metadata

### Requirement: Acquisition precedence

Acquisition SHALL use DOI and open-access metadata to test for a publisher-hosted open-access published version without requiring interpretation of a publisher page. It SHALL then try the publisher-hosted open-access published version, Sci-Hub published version, green-open-access manuscript, arXiv, and manual author or institutional access in that order.

#### Scenario: Earlier source succeeds

- **WHEN** an earlier source yields a valid PDF
- **THEN** later sources are not queried and the selected source class is reported

#### Scenario: Publisher version is not open access

- **WHEN** authoritative metadata provides no publisher-hosted open-access PDF
- **THEN** acquisition continues to Sci-Hub without spending an agent interaction on a paywalled publisher page

### Requirement: Deterministic PDF validation

The acquisition helper SHALL resolve Sci-Hub viewer URLs, including relative paths, and SHALL reject any response whose bytes do not begin with `%PDF-`.

#### Scenario: Viewer page names a relative PDF

- **WHEN** a deterministic fixture contains a relative viewer path followed by valid PDF bytes
- **THEN** the helper resolves the absolute URL and returns the PDF with its source metadata

#### Scenario: Endpoint returns HTML

- **WHEN** a candidate PDF URL returns non-PDF content
- **THEN** the helper rejects it and does not save it as a paper

### Requirement: Explicit service identity

Unpaywall access SHALL require an explicit `UNPAYWALL_EMAIL`; no fabricated default identity is allowed. The skill SHALL direct agents to take the address from the host environment only.

#### Scenario: Unpaywall identity is absent

- **WHEN** the workflow reaches Unpaywall without `UNPAYWALL_EMAIL`
- **THEN** it reports the missing configuration instead of issuing the request

#### Scenario: Agent finds the variable unset

- **WHEN** an agent prepares a DOI acquisition command and the host environment has no `UNPAYWALL_EMAIL`
- **THEN** it does not set the variable in the command
- **AND** it reports the missing host configuration

### Requirement: Citation consistency

Changing a BibTeX key SHALL update every citation callsite, and metadata SHALL come from Crossref, OpenAlex, DBLP, the publisher, or the paper. Repository bibliography location, key, field, formatting, and ordering conventions SHALL take precedence over skill defaults. The skill SHALL use its BibTeX defaults only when the repository defines no applicable convention.

#### Scenario: Normalize an existing citation

- **WHEN** a citation key changes during registration
- **THEN** all callsites are changed in the same operation and no field is guessed
- **AND** the updated entry follows the repository's existing bibliography conventions

#### Scenario: Repository defines no bibliography convention

- **WHEN** a new or updated BibTeX entry has no applicable repository convention
- **THEN** the workflow applies the skill's documented defaults

### Requirement: Evidence characterization

When the workflow characterizes a paper as evidence, it SHALL record the supported claim, the supporting page, section, figure, table, or quotation, the relevant method or data, the relevant result, material limitations, and whether full text was read. It SHALL omit fields that do not apply instead of adding empty boilerplate.

#### Scenario: Record evidence for a claim

- **WHEN** the agent uses a paper to support a technical claim
- **THEN** the evidence record connects the claim to a precise location in text that the agent read
- **AND** it records the method or data, result, and limitations that affect the claim
- **AND** it does not add irrelevant placeholder fields

### Requirement: Computer-science research focus

The skill SHALL optimize its default sources and guidance for computer science and adjacent technical literature. It SHALL use other domain-specific sources only when the task or repository requires them, without adding unrelated domain workflows to ordinary computer-science research.

#### Scenario: Search computer-science literature

- **WHEN** the user requests evidence for a computer-science topic
- **THEN** the workflow uses its computer-science search and citation sources without introducing unrelated domain databases or systematic-review procedures

### Requirement: Host-native acquisition helper invocation

The bundled PDF helper SHALL run through host-owned Python 3 on Linux, macOS and native Windows, including from an installed path with spaces. The skill SHALL direct agents to the resolved interpreter, including when `python3` on Windows is an execution alias. The plugin SHALL NOT install or require Python at discovery, or require Nix, a patched shebang, Unix mode bits on Windows or ambient packages for invocation.

#### Scenario: Run an installed helper on Windows

- **WHEN** a native Windows user invokes the installed helper using host Python and a correctly quoted path containing spaces
- **THEN** deterministic acquisition fixtures execute with the same source precedence, explicit Unpaywall identity, PDF-byte validation and source metadata as on Linux and macOS
- **AND** invocation requires neither WSL nor Nix

#### Scenario: Python is unavailable at plugin discovery

- **WHEN** OMP loads the personal plugin with no Python executable on PATH
- **THEN** the research-evidence skill remains discoverable without installation
- **AND** guidance identifies Python as an explicit acquisition prerequisite rather than claiming the payload supplies it

#### Scenario: Installed helper loses its asset

- **WHEN** the release no longer contains a readable bundled acquisition script
- **THEN** release verification fails on the missing or unreadable support asset
- **AND** Unix release verification additionally retains its executable-mode check without imposing that mode contract on Windows

### Requirement: Routes around refusing hosts

The skill SHALL name the hosts that refuse scripted requests and SHALL direct agents not to request them directly. For each listed host it SHALL give a route that works: metadata and abstracts from an authoritative index, full text through the acquisition order, the person's browser session, or the person.

#### Scenario: Work hosted on a refusing publisher site

- **WHEN** an agent needs the abstract or the full text of a work whose landing page is on a listed host
- **THEN** it takes the metadata from an authoritative index and requests the full text through the acquisition order
- **AND** it sends no direct request to the listed host

#### Scenario: Listed route is confirmed

- **WHEN** a host and its route enter the skill
- **THEN** the change record shows the refusal and a successful use of the route on that host

### Requirement: Online full text as a reading source

The workflow SHALL accept full text that an open host serves as HTML as read text. An evidence record from such text SHALL give the section, figure, table or quotation in place of a page, and SHALL name the version that was read.

#### Scenario: Preprint read as HTML

- **WHEN** an agent reads the relevant section of a preprint on its HTML page
- **THEN** the evidence record counts as a full-text reading
- **AND** it names the section or quotation and the preprint version

### Requirement: Version-of-record disclosure

The acquisition helper SHALL report a distinct result when the DOI names a published work and only a manuscript was obtained. The result SHALL name the source, keep the file, and exit with a status that differs from success and from failure. The skill SHALL direct the agent to ask the person before citing from that copy.

#### Scenario: Publisher DOI yields a manuscript

- **WHEN** the DOI names a published work and the first valid PDF comes from a repository or from arXiv
- **THEN** the helper saves the file, reports that the published version was not obtained, and exits with the manuscript status
- **AND** the skill has the agent ask the person before it cites from the file

#### Scenario: DOI of a preprint

- **WHEN** the open-access metadata describes the DOI as posted content and a repository returns a valid PDF
- **THEN** the helper reports an ordinary success

### Requirement: Failed open-access lookup stops acquisition

When the open-access metadata service cannot be reached or returns an unreadable answer, the acquisition helper SHALL stop with a failure that names the lookup and SHALL try no source. An answer that the service does not know the DOI is not a failure.

#### Scenario: Lookup times out

- **WHEN** the open-access lookup fails for a DOI while a manuscript copy is reachable
- **THEN** the helper requests no source and saves no file
- **AND** its failure message says that the lookup failed and that it can be run again

#### Scenario: Service does not know the DOI

- **WHEN** the open-access service answers that it has no record of the DOI
- **THEN** the helper goes on to the later sources

### Requirement: Published version check for preprints

Before the workflow registers a preprint, it SHALL check authoritative indexes for a published version and SHALL register the published version when one exists.

#### Scenario: Preprint with a later proceedings paper

- **WHEN** a candidate is identified by its preprint and an authoritative index lists a published version
- **THEN** the registered entry is the published version with its DOI and venue

#### Scenario: Preprint without a published version

- **WHEN** no authoritative index lists a published version
- **THEN** the work is registered as a preprint

### Requirement: Keyed OpenAlex access

The skill SHALL have agents obtain the OpenAlex key through `vault` and send it in a request header read from the delivered file. The key SHALL NOT appear in a URL, tool argument, child process argument or log. If the key is missing or refused, the agent SHALL stop the search and ask for the entry or its approval.

#### Scenario: Key is available

- **WHEN** an agent queries OpenAlex and the vault delivers the key
- **THEN** the request carries the key in a header taken from the delivered file
- **AND** any helper or direct request command receives the file path, not the key or expanded header, in its arguments

#### Scenario: Key is not available

- **WHEN** the vault holds no OpenAlex entry or the delivery is refused
- **THEN** the agent sends no search without the key
- **AND** it asks the person to add or approve the entry

### Requirement: Handover of coverage questions

The plugin SHALL ship one `research-evidence` skill. Its entry SHALL keep routing, source rules, the prohibition on fabrication and the workflow for individual works or metadata. It SHALL keep survey operations in a bundled reference and direct the agent to read that reference before starting a survey.

#### Scenario: Coverage question reaches the evidence skill

- **WHEN** an agent is asked for the state of the art or prior art on a topic
- **THEN** the skill directs it to read the survey reference and run the program before reading or reporting on the search results

#### Scenario: Verify one citation

- **WHEN** an agent only verifies a named work's DOI or registers its metadata
- **THEN** it follows the entry skill without loading the survey reference

### Requirement: Screening on title and abstract

The workflow SHALL screen a candidate on its title and abstract and SHALL NOT reject a candidate on its title alone.

#### Scenario: Candidate with an unhelpful title

- **WHEN** a candidate's title does not show whether the work is relevant
- **THEN** the agent reads the abstract before it keeps or rejects the candidate

### Requirement: Acquisition prerequisites and source diagnostics

When a required prerequisite is missing, the workflow SHALL stop the affected step without silently weakening the evidence standard. Unaffected work MAY proceed. DOI acquisition SHALL stop on missing Unpaywall configuration or failed lookup. The arXiv-only acquisition path SHALL NOT require Unpaywall identity, and its failure SHALL name only arXiv as an attempted source class.

#### Scenario: An arXiv-only preprint does not return PDF bytes

- **WHEN** acquisition is requested with only an arXiv identifier and the endpoint does not return valid PDF bytes
- **THEN** the helper makes no DOI lookup and reports no PDF via arXiv without naming DOI sources

#### Scenario: A DOI lookup prerequisite is missing

- **WHEN** the DOI acquisition cannot start because the host is missing Unpaywall identity
- **THEN** the workflow requests the host configuration and does not fall back to another source for that acquisition
