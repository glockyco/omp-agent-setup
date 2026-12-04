# Survey a topic

The survey searches OpenAlex by meaning and keyword and searches for recent arXiv works. Exhaustive searches also use Semantic Scholar's full-text snippet search when its key is available. A small model screens records against criteria derived from the question. The program expands core works through references, citing works, related works and semantic search. It writes the corpus, the decisions, `kept.md` and `coverage.md` to the survey directory.

## Choose a depth

- `overview` maps what was found, with one expansion round and a smaller screening budget. Use it for a first look or to identify the main lines of work. It supports no claim about what is missing.
- `exhaustive` stops at saturation, four expansion rounds or 2,500 screened records, whichever comes first. An expansion round saturates when it adds fewer than two core works and the screening budget has not been spent. Search the exact claim as its own question. If the run does not saturate, it supports no claim that a work does not exist or an idea is new. A state-of-the-art claim also needs a search that saturated.

Use the same survey directory to extend an overview when the question turns into one about what is missing. The program keeps the plan, harvest and screening decisions.

## Prepare and run

Keep the survey with the vault item it serves: in its repository's research folder, or in a dated subfolder of the item's folder in synced documents, never at the top level of synced documents. When no item clearly matches, ask which item the survey serves before starting, because its folder follows from the item. Do not use a temporary directory. Look for earlier surveys in that folder before starting. They contain `plan.json`. Read that file, `kept.md` and `coverage.md` to decide whether to continue an earlier survey of the same question.

Get the required OpenAlex key file. For an exhaustive search, Semantic Scholar snippet search is optional unless the requested or agreed scope requires it. Confirm the channel set before running a search intended to support a gap, novelty or state-of-the-art claim. If a required key is missing or refused, stop and ask for it. If an optional key is unavailable, continue with the other channels and report that snippet search did not run. Follow the [index key instructions](../SKILL.md#index-keys) and pass file paths, not the keys.

Resolve `skill://research-evidence/scripts/survey.py` to its installed filesystem path and use the resolved host Python 3 executable. On native Windows, use the installed `python.exe`, not an app execution alias. Quote both paths and use the following fields in the `bash` tool. The disabled deadline lets the job run past the tool's default timeout. Milestone notifications wake you as it runs.

```text
command: "/path to Python/python" "/installed path/survey.py" run "<the question as asked>" --dir "<survey directory>" --openalex-key-file "<OpenAlex key file>" --depth overview
async: true
timeout: 0
notify: ^(Round \d+: \d+ new core|Done|Blocked|Stopped|Failed)
```

Use `--depth exhaustive` for that depth and add `--s2-key-file "<Semantic Scholar key file>"` when the channel is included. Pass works the person already knows with `--known doi:<doi> arxiv:<id>` so the coverage report shows whether the search found them on its own.

The program makes model calls through `omp auth-gateway stdio`. It prints search and screening steps, keeps `status.json` current and appends the steps to `progress.jsonl`. Tern's Research surveys widget shows the survey and lets the person stop it. Rerun the same command to continue a stopped or interrupted survey.

## Review and report

When the first round reports new core works, tell the person the most relevant ones so that they can redirect the search early. When the run ends in Tern, which sets `TERN_PANE`, open `kept.md` beside the chat with `tern open --preview "<survey directory>/kept.md"`.

A configured channel that fails is not an omitted optional channel. The program stops with a reason and the state `blocked`. Fix the cause or ask the person. Never report coverage from a run with a failed channel.

1. Read `plan.json` and check that the criteria match the question. If they do not, start over in a new directory with a more precise question.
2. Search the web for works the indexes may lack, such as recent preprints and grey literature. Add the finds with `"/path to Python/python" "/installed path/survey.py" add "<survey directory>" doi:<doi> arxiv:<id> --openalex-key-file "<OpenAlex key file>"`.
3. Read the core works in `kept.md` using steps 3 to 6 of the [evidence workflow](../SKILL.md). Drop off-topic works because the screening model favours recall.
4. Quote `coverage.md` in the report: how the search was done, what each channel found and where it stopped. Name any omitted optional channel. Report a gap only after a saturated exhaustive search across the agreed channels and phrase it as not found by those channels. Say how much of each cited work was read and by whom.
