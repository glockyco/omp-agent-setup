# Structured commit delta

## MODIFIED Requirements

### Requirement: Structured commit input

The `personal_commit` tool SHALL accept `commit`, `amend` and `preview` with separate subject and body fields. An explicit `repo` SHALL be absolute for every action. If omitted, the target SHALL be the session working directory. Every action SHALL require a single-line subject of at most 72 characters and a nonempty causal body and SHALL reject literal `\n` in either field. The subject schema and generated help SHALL state the length limit.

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

## ADDED Requirements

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

The commit policy SHALL have agents use a foreign project's CONTRIBUTING, AGENTS.md, pull request template and recent history for commit subjects and pull request titles and bodies. Atomic checkpoints, causal commit bodies and explicit push authorization still apply.

#### Scenario: Prepare a contribution to another project

- **WHEN** a foreign project uses a non-Conventional subject and a pull request template
- **THEN** the agent follows its documented subject, title and body conventions instead of imposing the personal grammar
- **AND** the agent still prepares an atomic commit with a causal body and does not push without a request
