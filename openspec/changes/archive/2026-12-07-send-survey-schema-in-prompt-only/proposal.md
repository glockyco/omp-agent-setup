# Proposal

## Why

Every survey fails at its first model call. The survey asks the gateway for structured output, and `omp auth-gateway` 19.4.8 answers status 400 for each of the default, small and slow roles as configured on Korolev on 2026-12-07 (Anthropic messages and OpenAI Codex responses providers). The run ends as `Failed` before any search.

## What Changes

- The survey's gateway requests no longer ask for structured output. They keep stating the answer's JSON schema in the prompt, and the program keeps reading the first JSON object of the answer.
- The test gateway refuses a request for structured output the way the real gateway does, so the command tests fail if the field comes back.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `literature-survey`: Adds that survey requests state the answer schema in the prompt and do not ask the gateway for structured output.

## Impact

`plugin/skills/research-evidence/scripts/survey.py`, its test gateway and the plugin version. No change to plans, screening decisions or report files. A model that supported structured output loses that guarantee and is read like every other model.
