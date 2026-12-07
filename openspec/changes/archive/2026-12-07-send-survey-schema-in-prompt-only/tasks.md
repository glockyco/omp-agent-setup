# Tasks

## 1. Gateway requests

- [x] 1.1 Make the test gateway answer a request that carries `response_format` with status 400 and the real gateway's message, and verify that `test_command_surveys_through_the_gateway_and_prints_each_step` then fails with that message
- [x] 1.2 Stop sending `response_format` in the survey's gateway calls and verify that `python -m unittest tests.test_survey` passes
- [x] 1.3 Run the changed `survey.py run` against the real gateway without `RESEARCH_EVIDENCE_GATEWAY` and verify that it prints `Round 0: screening`

## 2. Release

- [x] 2.1 Raise the version to 0.22.3 in the catalog entry, the payload manifest and the root manifest, and verify that `bun run check:release` passes
- [x] 2.2 Verify that `bun run check:local` passes

## Workflow follow-up

- Archive the change and include the archive and the accepted spec in the pull request.
- Merge the pull request once its required checks pass, and tag the published commit `v0.22.3`.
- Upgrade the installed plugin on Korolev and delete `gateway_without_response_format.py` from the synced folder `Documents/Coding_agent_datasets`.
