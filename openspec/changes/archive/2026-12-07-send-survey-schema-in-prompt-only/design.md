# Design

## Context

The gateway call already appends the JSON schema to the prompt and parses the first JSON object of the answer. It also sets `response_format`, which the gateway rejects with "put the schema in the prompt or force a tool call instead".

Observed on 2026-12-07 with `omp auth-gateway` 19.4.8, one request per role and variant:

| Request | `@default` | `@smol` | `@slow` |
|---|---|---|---|
| `response_format` | 400 | 400 | 400 |
| Schema in the prompt only | 200, JSON in the content | 200, JSON in the content | 200, JSON in the content |
| Forced tool call | 200, JSON in the tool call | 200, JSON in the tool call | 200, JSON in the tool call |

Two overview surveys then ran with the field removed in transit. They screened 1,516 records with abstracts. Every record that stayed undecided did so for "no abstract", none for an unreadable answer.

## Goals / Non-Goals

**Goals:**

- A survey runs with the model roles the gateway offers today.

**Non-Goals:**

- A stricter guarantee on the shape of an answer than the survey has had in practice.

## Decisions

Remove `response_format` and keep the one existing path: schema in the prompt, first JSON object out.

- Forcing a tool call also works on all three roles and constrains the answer more. It needs a second way to read an answer, and the measured failure rate of the prompt-only path it would improve is zero in 1,516 records.
- Retrying without the field after a 400 keeps structured output where a provider supports it. No role accepts it today, so every request would be sent twice.

## Risks / Trade-offs

- A model that answers with malformed JSON fails the plan step or leaves a screening chunk without verdicts, as before. The plan step reports it, and the coverage report counts undecided records.
