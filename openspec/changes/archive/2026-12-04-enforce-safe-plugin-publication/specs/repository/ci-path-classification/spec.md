## MODIFIED Requirements

### Requirement: Conservative native selection

CI SHALL skip both native gates only for pull requests whose complete diff changes exclusively paths under `openspec/` or files ending in `.md` or `.markdown` outside `plugin/`. Every changed path under `plugin/` and every other path or non-PR event SHALL run both native gates. Classification SHALL include deletions and both sides of renames.

#### Scenario: Documentation and contracts only

- **WHEN** a PR changes only Markdown outside the payload and OpenSpec artifacts
- **THEN** both native gates are skipped and shared OpenSpec validation still runs

#### Scenario: Only shipped Markdown changes

- **WHEN** a PR changes only a shipped skill, rule or reference document
- **THEN** both complete native gates run

#### Scenario: Runtime removed or renamed

- **WHEN** a PR deletes a runtime file or renames one to a repository-only Markdown path
- **THEN** both native gates run

#### Scenario: Unknown input or main push

- **WHEN** a PR changes an unrecognized path or CI runs for a non-PR event
- **THEN** both complete native gates run without reduced tests or coverage
