# Tasks

## 1. Tool and policy

- [x] 1.1 Require the `personal_commit` body only for personal origins, write a subject-only message elsewhere when it is omitted or blank, and describe the field accordingly.
- [x] 1.2 Test both cases in the origin tests.
- [x] 1.3 Rewrite the message guidance in `plugin/skills/commit-policy/SKILL.md`: foreign history decides bodies and language, and the three patterns to leave out, with the affiliation example.

## 2. Release

- [x] 2.1 Raise the minor version in `.omp-plugin/marketplace.json`, `plugin/package.json` and `package.json`. Verify `bun run check:local` and `openspec validate optional-commit-bodies --strict`.
