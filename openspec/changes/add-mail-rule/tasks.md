# Tasks

## 1. Rule

- [x] 1.1 Add `plugin/rules/mail.md` with `alwaysApply: true`, a description and the text from design.md, and raise the version to the next minor release in `.omp-plugin/marketplace.json`, `plugin/package.json` and `package.json` in the same commit. Add the rule to the expected list in `tests/plugin-load.unit.test.ts`. Verify that the plugin-load test finds it in the payload and that the release-version check passes.
- [x] 1.2 Add the rule to `RULES` in `scripts/release.ts` and to the rule headings in `tests/release_gate.py`. Verify that `tests/release-tree.unit.test.ts` passes.
- [x] 1.3 Name mail among the topics the rules cover in the README's "Use the skills and workflows" section. Verify that the README states no other change.

## 2. Integration

- [x] 2.1 Run `bun run check:local` and `openspec validate add-mail-rule --strict`, and obtain the native CI contexts and the OpenSpec context on the pull request.
- [ ] 2.2 With explicit authorization, merge, tag the release and upgrade Korolev. Verify in a fresh OMP session that the system prompt carries the mail rule.

## Workflow follow-up

- Upgrade the Mac.
- Archive the change after both hosts run the release.
