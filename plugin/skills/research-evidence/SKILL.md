---
name: research-evidence
description: Find and verify evidence in computer science and adjacent technical literature. Use for topic surveys, prior art, citation graphs, acquiring and reading papers to check claims, or verifying DOI and bibliography metadata.
---

# Research and evidence

For a paper search, evidence claim, or paper characterization, use this workflow:

```text
search -> screen -> acquire -> read -> verify metadata -> register
```

For metadata-only DOI verification or bibliography maintenance, verify authoritative metadata and update the registration. Do not search for, acquire, or read full text unless that work is necessary to resolve the metadata.

Never fabricate metadata. Never characterize a paper without reading the relevant full text.

For topic coverage, including state of the art, prior art, novelty and publication volume, read `skill://research-evidence/references/survey.md` and run the survey before reading or reporting on the results. For individual works, use the evidence workflow below without loading the survey reference.

When a required prerequisite is missing, stop the affected step and ask for the specific fix if it needs the person. Continue independent work and use only alternatives that meet the same evidence standard or were agreed in advance. Do not silently drop a required channel or substitute a weaker source. For survey channels, follow the survey reference.

## Run a bundled helper

Resolve the helper's installed path and invoke it with the host's Python 3 executable. Python is a host prerequisite for running helpers, not for discovering the skill. Quote both paths. In native Windows PowerShell, use the installed `python.exe` rather than an app execution alias and put `&` before the quoted executable path.

## 1. Search

Optimize the default search for computer science and adjacent technical literature. Use another domain-specific index only when the task or repository requires it.

For a single work, look it up directly:

```text
https://api.openalex.org/works/https://doi.org/<doi>
https://dblp.org/search/publ/api?q=<title words>&format=json
https://api.crossref.org/works/<doi>/transform/application/x-bibtex
```

Run keyword searches, semantic searches and citation lists through `skill://research-evidence/scripts/search_index.py`. It paces requests and logs them without the key, so several agents do not throttle the shared network address. Run it with `--help` for the available searches.

A wrong DOI corrupts acquisition and citation traversal. Confirm that the resolved title and authors match before use.

### Index keys

OpenAlex bills searches and lists against a daily budget. Semantic Scholar refuses almost every request without a key. Single-record lookups by DOI or OpenAlex ID cost nothing and need no key.

Find the OpenAlex or Semantic Scholar entry in the private vault and use `vault` to deliver the key as a raw file. Give the search helper that path with `--key-file`. The helper reads the file and sends the key in a request header.

Never put a key into a URL, a tool argument, a child process argument or a log. The first delivery of an entry needs the person's approval in an interactive session. If the vault holds no OpenAlex entry or refuses the delivery, stop and ask the person to add or approve the entry, and to allow it always when runs without a person need it.

### Hosts that refuse scripted requests

Do not request these hosts with `read`, `curl` or a script. They answer with an error or an empty page, and each attempt is wasted.

- ACM Digital Library (`dl.acm.org`), ScienceDirect (`sciencedirect.com`) and IEEE Xplore (`ieeexplore.ieee.org`): take title, venue and abstract from the OpenAlex record of the DOI, and get the full text through the acquisition order in step 3.
- ResearchGate and Google Scholar: use OpenAlex, DBLP or Crossref for the same work.
- OpenReview (`openreview.net`): pages and PDFs load only in a browser. Use the browser relay.
- Semantic Scholar's website: use its API through the helper with the key from the vault, or OpenAlex for the same work.

### Browser relay

Use the browser relay to reach the institution's subscriptions in the person's signed-in browser when no scripted route reaches the published version. Close any tab you opened for acquisition after reading the article or downloading its PDF.

Use the relay when a work is reachable only on a refusing host, or when the helper reports `MANUSCRIPT` or exits with status 1 for a work with a published version. If the relay is not connected or the page still shows a paywall, ask the person for the file.

## 2. Screen

1. Screen on title and abstract as keep, reject, or uncertain. Never reject on the title alone. Record one factual reason.
2. For uncertain papers, read the introduction and method.
3. Expand forward or backward citations only while results remain relevant.

## 3. Acquire

For DOI acquisition, use Unpaywall metadata to discover an official publisher-hosted open-access PDF. If the metadata provides none, continue to the next source.

Use this order:

1. publisher-hosted open-access published version;
2. Sci-Hub published version;
3. repository or green-open-access manuscript;
4. arXiv;
5. manual author or institutional copy.

The published version precedes a repository manuscript. arXiv is a source for genuine preprints or a last resort.

Invoke `skill://research-evidence/scripts/fetch_pdf.py` as described under [Run a bundled helper](#run-a-bundled-helper):

```bash
"/path to Python/python" "/installed cache/personal/skills/research-evidence/scripts/fetch_pdf.py" <key> --doi <doi> [--arxiv <id>] --out <path>
```

For DOI acquisition, take `UNPAYWALL_EMAIL` from the host environment only. If missing, stop that acquisition and ask for the host configuration. Do not set it in the command. For a genuine arXiv-only preprint, pass `--arxiv <id>` without `--doi`. This path needs no Unpaywall email. Do not omit a known DOI to bypass its lookup.

The helper prints one of four results:

- `OK` with exit status 0: the file is saved and is the published version or a genuine preprint.
- `MANUSCRIPT` with exit status 3: the file is saved, but the DOI names a published work and only a repository or arXiv copy was found. Record which version you read and ask the person before citing from it. Continue work that does not depend on citing that copy.
- `FAIL` with exit status 1: no source had the file. The message names the sources tried.
- `FAIL` with exit status 2: the Unpaywall identity is missing or the lookup failed. It tried no PDF source. Resolve the cause before retrying instead of falling back to another source.

If the helper exits with status 1, report the attempted source classes. If the relay does not provide the published version or does not apply, obtain an authorized author or institutional copy manually. Do not disguise HTML as a PDF.

## 4. Read

Read the text that supports each intended claim. For mechanism, method, limitation, or result claims, read the relevant body section. An abstract is enough only for abstract-level claims.

Full text that an open host serves as HTML, such as an arXiv HTML page, counts as read text. Record the section, figure, table or quotation in place of a page, and name the version you read, such as `arXiv v2`. For a work that has a published version, the same rule as for a manuscript file applies: ask before citing from the preprint.

When a paper supports a claim, record:

- the supported claim;
- whether you read the full text;
- the supporting page, section, figure, table, or quotation;
- the relevant method or data;
- the relevant result;
- material limitations.

Omit fields that do not apply. Do not add empty placeholders.

## 5. Verify metadata

Take title, authors, venue, year, pages, and DOI from OpenAlex, Crossref, DBLP, the publisher, or the paper. Resolve conflicts against the published paper. Do not infer fields from memory, snippets, or filenames.

Before you register a preprint, look for its published version: the DBLP entry of the title, the locations of its OpenAlex record, and the journal reference and DOI of its arXiv record. Register the published version when one exists, and the preprint only when none does.

## 6. Register

Follow the repository's bibliography location, key, field, formatting, and ordering rules. These rules take precedence over the defaults below.

When the repository defines no applicable convention, use these BibTeX defaults:

- key: `author_year_keyword`;
- brace-protect acronyms, tool names, and proper nouns in titles;
- use full journal and conference names;
- remove `timestamp`, `biburl`, and `bibsource`;
- lowercase DOI values;
- use `--` for page ranges;
- drop a URL that only repeats the DOI;
- keep a URL when no DOI exists.

If a key changes, update every citation callsite in the same operation. Search again after the edit to prove that the old key is absent.
