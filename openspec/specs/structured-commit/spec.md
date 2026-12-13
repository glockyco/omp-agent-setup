# structured-commit Specification

## Purpose
Define semantic commit guidance and structured commit transport that preserves repository hooks and never expands into repository-management policy.

## Requirements

### Requirement: Structured commit input

The `personal_commit` tool SHALL accept `commit`, `amend` and `preview` with separate subject and body fields. An explicit `repo` SHALL be absolute for every action. If omitted, the target SHALL be the session working directory. Every action SHALL require a single-line subject of at most 72 characters and SHALL reject literal `\n` in either field. The subject schema and generated help SHALL state the length limit.

#### Scenario: Preview a valid message

- **WHEN** the tool receives a valid subject and a causal body for preview in a Git work tree
- **THEN** it returns the exact formatted message without mutating the repository

#### Scenario: Reject escaped newlines

- **WHEN** either structured text field contains literal `\n`
- **THEN** the tool rejects the input before writing or executing anything

#### Scenario: Discover the limit before calling the tool

- **WHEN** an agent reads the subject field or runs `personal_commit --help`
- **THEN** it sees the 72-character limit
- **AND** a subject longer than that is rejected without truncation in any repository

#### Scenario: Reject a relative target for any action

- **WHEN** commit, amend or preview receives a relative `repo`
- **THEN** the tool rejects it before checking the repository and asks for an absolute path

### Requirement: Stable message formatting

The tool SHALL preserve paragraph boundaries and blank-line separation, wrap ordinary prose to 72 columns, and leave indivisible long tokens intact. Lists SHALL retain distinct items, nested indentation and hanging alignment. Fenced code and sufficiently indented non-marker code SHALL remain verbatim. A final paragraph consisting entirely of Git trailers SHALL retain each original line.

#### Scenario: Format multiple paragraphs

- **WHEN** the body contains two paragraphs and an overlong URL
- **THEN** ordinary words wrap, the blank line remains, and the URL remains intact

#### Scenario: List directly follows prose

- **WHEN** prose ending in `The reader:` is immediately followed by bullet items
- **THEN** the prose remains separate and every marker begins a separate item
- **AND** no preceding blank line is required to start the first list item

#### Scenario: Wrap bullet and ordered items

- **WHEN** a body contains long bullet items and numbered items including `10.` and `10)`
- **THEN** the items wrap at 72 columns with continuation lines aligned after their respective markers
- **AND** indivisible long tokens remain unbroken
- **AND** `- `, `* `, `+ ` and decimal markers followed by `. ` or `) ` start items, including multi-digit markers with leading indentation

#### Scenario: Preserve nested item indentation

- **WHEN** a body contains nested items with leading indentation
- **THEN** the markers retain that indentation and wrapped lines align with the item text

#### Scenario: Distinguish item continuation from following prose

- **WHEN** an item has a two-space-indented continuation followed immediately by unindented prose
- **THEN** the indented line is reflowed with its item and the unindented prose starts a separate block
- **AND** indented non-marker lines below the code indentation threshold continue the current item
- **AND** either a blank line or an unindented non-marker line ends the item

#### Scenario: Preserve code blocks

- **WHEN** a body contains fenced code with blank lines or non-marker lines indented by four spaces or a tab
- **THEN** those lines retain their indentation, spacing, line boundaries, and overlong text
- **AND** backtick-fenced code preserves internal blank lines

#### Scenario: Preserve final Git trailers

- **WHEN** the final paragraph contains only `Token: value`, `Token #value`, and `BREAKING CHANGE: ...` trailer lines
- **THEN** every trailer remains on its original line without wrapping

### Requirement: Hook-preserving Git execution

Commit and amend SHALL reject invalid targets before writing a temporary message or invoking a Git mutation. They SHALL use ordinary `git commit -F` or `git commit --amend -F` with one temporary message file and hooks enabled on native Windows, Linux and macOS.

#### Scenario: Repository has a commit hook

- **WHEN** the tool creates a commit in a disposable repository with a working hook
- **THEN** the hook runs and Git records the formatted subject and causal body

#### Scenario: Commit in a repository other than the session's

- **WHEN** the tool receives an absolute `repo` naming a different repository with staged changes
- **THEN** Git records the commit in that repository
- **AND** the session repository is left untouched

#### Scenario: Target is not a repository

- **WHEN** the tool receives an absolute `repo` that does not exist, is not a directory or is outside any Git work tree
- **THEN** it rejects the input and names the offending path
- **AND** it writes no message file and invokes no Git mutation

#### Scenario: Refuse a relative mutation target

- **WHEN** commit or amend receives a relative `repo` such as `.` after a shell `cd`
- **THEN** it rejects the input and requests an absolute repository path
- **AND** neither work tree is changed

#### Scenario: No target is given

- **WHEN** the tool receives no `repo`
- **THEN** it commits in the session working directory

#### Scenario: Native Windows repository and message paths contain spaces

- **WHEN** the tool commits or amends in a native Windows work tree with spaces in its path
- **THEN** Git receives one correctly addressed message file and target without shell interpolation
- **AND** the formatted message is preserved and the real Git hook runs

#### Scenario: Native Windows hook rejects a commit

- **WHEN** a native Windows repository's real Git hook rejects the proposed message
- **THEN** the tool reports Git's failure and creates no commit
- **AND** it does not bypass the hook, stage files or retry through WSL

### Requirement: Repository authority

The tool SHALL NOT stage, push, pass `--no-verify`, validate repository-specific type or scope enums itself, invoke planning tools, or depend on `bunx`.

#### Scenario: Inspect transport side effects

- **WHEN** a commit succeeds
- **THEN** the only Git mutation requested by the tool is the requested commit or amend operation and repository hooks remain authoritative

### Requirement: Reported commit target

Every action SHALL verify and report the Git work tree root. Preview SHALL perform only read-only repository checks, without writing a message file or making a Git mutation.

#### Scenario: Preview names the path it would use

- **WHEN** the tool previews a message in the session work tree or at an explicit absolute target inside a work tree
- **THEN** it reports the verified root of that work tree
- **AND** it never writes a message file or makes a Git mutation

#### Scenario: Preview a missing or invalid repository

- **WHEN** the preview target is missing, is a file or is outside a Git work tree
- **THEN** the tool refuses the preview and names the target

#### Scenario: Commit names its target

- **WHEN** a commit or amend succeeds
- **THEN** the result reports the repository root that received it

#### Scenario: Target resolves through a subdirectory

- **WHEN** the given `repo` is a subdirectory of a Git work tree
- **THEN** the reported root is the work tree root rather than the given subdirectory

### Requirement: Autonomous atomic checkpoints

During multi-step work, the agent SHALL commit each coherent, verified unit without waiting for an explicit commit request. It SHALL stage only task-owned changes except under the private notes backup procedure, inspect the staged diff and use `personal_commit`. Each commit SHALL cover one subject and leave applicable checks passing.

#### Scenario: Complete one unit of a multi-step change

- **WHEN** one coherent unit has its specified behavior implemented and verified while later units remain
- **THEN** the agent stages only that unit's task-owned changes and creates an atomic commit
- **AND** it continues the remaining work from that checkpoint

#### Scenario: Work tree contains unrelated changes

- **WHEN** the agent reaches an ordinary commit checkpoint and the work tree also contains unrelated or user-owned changes
- **THEN** it excludes those changes from the staged commit
- **AND** it delays the checkpoint if it cannot separate ownership safely

### Requirement: Useful revision history

The agent SHALL preserve a completed checkpoint when a later correction or improvement is a distinct coherent unit. It SHALL create a new commit for that revision instead of amending the earlier checkpoint. It MAY amend when the user requests it or when the immediate commit does not yet represent a complete atomic action.

#### Scenario: Improve a completed checkpoint

- **WHEN** an earlier commit is a valid checkpoint and subsequent verified work improves or corrects it as a distinct unit
- **THEN** the agent records the revision in a new atomic commit
- **AND** the earlier checkpoint remains available for review and rollback

#### Scenario: Complete an incomplete immediate commit

- **WHEN** the most recent commit does not yet represent the intended atomic action and no later checkpoint depends on it
- **THEN** the agent may amend it with `personal_commit`

### Requirement: Explicit push authorization

The agent SHALL NOT push commits or tags unless the user explicitly requests it, except for commits sent to the private notes vault backup as directed by the notes skill. Ordinary autonomous staging and commits SHALL remain local. Push authorization SHALL remain a rule, not a Bash command pattern gate.

#### Scenario: Finish local implementation

- **WHEN** the agent completes and commits the requested local work without an explicit push request
- **THEN** its commits remain local and no remote reference changes outside the private notes backup exception

#### Scenario: User requests a push

- **WHEN** the user explicitly requests pushing the reviewed commits
- **THEN** the agent may push through the repository's ordinary Git workflow

#### Scenario: A notes edit is ready to back up

- **WHEN** an agent finishes an edit in the personal notes vault and follows the notes backup procedure
- **THEN** it backs up the eligible changes to the private notes origin without a separate push request
- **AND** that exception permits no tag push or publication to a different repository

### Requirement: Self-contained commit messages

A commit body SHALL give the reason for the change, not who asked for it. It SHALL NOT cite a request, feedback, or the conversation as the reason. The commit policy and the `personal_commit` `body` field description SHALL both state this. The commit policy SHALL direct agents not to restate the diff, describe people in the third person by role or background, or justify a change by who made it.

#### Scenario: Revise work after feedback

- **WHEN** the agent commits a revision that follows feedback
- **THEN** the body states why the revision is needed
- **AND** it contains no phrase such as "as requested", "per feedback", or "the user asked"

#### Scenario: Inspect the tool before a call

- **WHEN** an agent reads the `personal_commit` `body` field description
- **THEN** it states that the body gives the reason, not who asked
- **AND** it states where the body is required

#### Scenario: Add an affiliation

- **WHEN** the agent commits an added affiliation
- **THEN** no text describes the author's role, employer or other work

### Requirement: Work named instead of task numbers

The commit policy SHALL have a commit message name the work it does, not its task number in a plan, because task numbers repeat across changes and plans get renumbered.

#### Scenario: Commit work that finishes a planned task

- **WHEN** the agent commits work that completes task 2.3 of an OpenSpec change
- **THEN** the message describes the work
- **AND** it does not cite "task 2.3"

### Requirement: Origin-based subject style

For all actions, `personal_commit` SHALL enforce `type[(scope)]: summary` only when `origin` is absent or points to a GitHub repository owned by `glockyco`. It SHALL reject `!` in that grammar and tell the caller to explain breaking changes in the body. Other repositories SHALL retain all input, repository and hook checks except that grammar.

#### Scenario: Personal or local repository

- **WHEN** the verified work tree has no `origin` or its `origin` points to the `glockyco` owner on GitHub over HTTPS or SSH
- **THEN** the personal subject grammar applies
- **AND** a breaking-change marker is rejected with guidance to use the body

#### Scenario: Other origins

- **WHEN** `origin` points to another GitHub owner or a different host
- **THEN** the tool accepts a valid structured message without requiring a Conventional Commits prefix
- **AND** commit and amend remain subject to repository hooks

### Requirement: Foreign repository message guidance

The commit policy SHALL have agents use a foreign project's CONTRIBUTING, AGENTS.md, pull request template and recent history for commit subjects, bodies, language and pull request titles and bodies. Where that history has subject-only commits, agents SHALL write subject-only commits. Explicit push authorization still applies. Atomic checkpoints apply where the project lets agents commit without a request.

#### Scenario: Prepare a contribution to another project

- **WHEN** a foreign project uses a non-Conventional subject and a pull request template
- **THEN** the agent follows its documented subject, title and body conventions instead of imposing the personal grammar
- **AND** the agent prepares an atomic commit where the project allows it and does not push without a request

#### Scenario: Shared paper with subject-only history

- **WHEN** an Overleaf project's recent commits have subjects and no bodies
- **THEN** the agent's commits there have subjects and no bodies

### Requirement: Checks after a push

The personal policy SHALL have agents wait for the checks of a push and fix or report a failure when checks exist. A push to the private notes backup with no checks SHALL NOT require waiting for a check that does not exist.

#### Scenario: A pushed branch fails its checks

- **WHEN** an agent has pushed and a check fails
- **THEN** the personal policy directs it to fix the failure or report it

#### Scenario: The notes backup runs no checks

- **WHEN** the private notes backup receives a push and has no checks
- **THEN** the agent does not wait for a check

### Requirement: Always-applied commit guards

The personal policy SHALL state the checkpoint, task-owned staging and explicit push guards and point to the commit policy for structured transport and causal bodies. It SHALL identify the private notes vault backup after every vault change as the only exception to both staging and push guards.

#### Scenario: Load the checkpoint guard

- **WHEN** OMP loads the personal policy
- **THEN** it requires a commit after each coherent, verified unit of multi-step work
- **AND** it points to the commit policy for structured transport and causal bodies

#### Scenario: Back up a private vault edit

- **WHEN** work changes the private notes vault
- **THEN** the personal policy directs a backup after the change under the notes skill's staging and push conditions
- **AND** the policy permits no other exception to task-owned staging or asking before a push

### Requirement: External repository authorization

The commit policy SHALL direct agents to follow an external repository's own rule for when to commit, open pull requests or release, because the repository may reserve those actions. Where that rule requires a request, agents SHALL prepare and verify the change without committing.

#### Scenario: Upstream requires a commit request

- **WHEN** an agent changes a repository whose AGENTS.md requires an explicit request before committing
- **THEN** the agent leaves the verified change uncommitted until asked

### Requirement: Body requirement by origin

`personal_commit` SHALL require a nonempty body when `origin` is absent or points to a GitHub repository owned by `glockyco`. For other origins the body SHALL be optional, and an omitted or blank body SHALL produce a subject-only message.

#### Scenario: Personal repository without a body

- **WHEN** the tool receives an omitted or blank body in a repository without `origin` or with a `glockyco` GitHub `origin`
- **THEN** it rejects the input and says the body is required

#### Scenario: Foreign repository without a body

- **WHEN** the tool receives an omitted or blank body in a repository with another `origin`
- **THEN** the formatted message is the subject followed by a single newline
