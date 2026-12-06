# LearnOpen Knowledge Engine (v0.1)

Independent, private ingestion worker. Source of truth for product decisions remains the native LearnOpen product document space; this README is a technical runbook only.

## What runs today

- An operator registers an official HTTPS announcement page or a direct PDF candidate. Static PDF anchors on approved publisher hosts are discovered automatically; unknown rights are indexed, never downloaded automatically. The source category/year is a provisional hint until the operator checks the original.
- An operator verifies the actual booklet/key, exam metadata, access/reuse rights and (separately) permission to send page text to an external model. Record that basis with `authorize`. Official availability is NOT permission to republish.
- Persistent SQLite queue, one worker at a time (Linux/WSL), bounded reads, robots.txt checks, request delay, no redirects, three attempts with backoff, manual retry. Registered announcement pages are revisited every 24 hours after successful discovery.
- Content-addressed local object store (SHA-256), text extraction per PDF page, explicit OCR/review queue for empty, too short or long pages. Key PDFs are archived/extracted as evidence, not automatically joined to questions.
- Optional OpenAI Agents SDK structured extraction on one page at a time, with no tool access, tracing disabled, evidence checks for question numbers/stems/options, repeated-text fingerprints, and no inferred correct answer. All candidates require review; repeated question occurrences retain provenance rather than deleting exam history. The `fingerprint_occurrences` field flags repeats in draft export.
- JSONL manifest and private draft export, no writes to the main database and no automatic publication. A worker restart retains progress when the state directory persists.

## Setup and execution (Linux / WSL, Python 3.13)

From the service directory:

```sh
python -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
python -m unittest -v
python engine.py report
```

Register a verified announcement page (replace `OFFICIAL_ANNOUNCEMENT_URL` with the actual HTTPS URL):

```sh
python engine.py source "$OFFICIAL_ANNOUNCEMENT_URL" --category konkur --year 1405
python engine.py run --limit 20
python engine.py manifest
```

Useful starting leads, **not verified working endpoints in the development environment**: `https://www.sanjesh.org/fa-IR/sanjesh/4936/news/view/14591/13759/Staging` (1405 national entrance announcement reported by Nournews); `https://medu.ir/fa/news/item/1597216/` (1405 SAMPAD keys reported by Karaj Rasa). Check them in a permitted network, and add each actual PDF separately when links are dynamic. Official roots: sanjesh.org, sanjeshp.ir, medu.ir/medu.gov.ir, and approved SAMPAD hosts. Do not circumvent blocks, login, CAPTCHA, robots.txt or rights restrictions.

Category identifiers: `konkur`, `masters`, `phd`, `associate`, `noncontinuous-bachelor`, `teacher`, `medical`, `sampad-7`, `sampad-10`, `sampad-other`. For shared pages choose a provisional category then correct the individual document at authorization. Other metadata (field, session, booklet code, original question number and page) needs review; store booklet/session details in the verified label for now.

If a PDF is not discoverable from static anchors, register a verified direct link:

```sh
python engine.py add "$OFFICIAL_PDF_URL" --source-page "$OFFICIAL_ANNOUNCEMENT_URL" --category sampad-7 --year 1405 --label "$BOOKLET_LABEL"
```

Only after establishing the applicable permission:

```sh
python engine.py authorize "$OFFICIAL_PDF_URL" --kind questions --rights-note "$DOCUMENTED_RIGHTS_BASIS" --label "$VERIFIED_BOOKLET_LABEL"
python engine.py run --limit 20
python engine.py report
python engine.py errors
```

Use `--kind key` for official keys. Optional `--category` and `--year` on `authorize` correct discovery hints. `--rights-note` is an operator attestation, not a legal determination. Never enter placeholder or fabricated rights notes. No bulk approval.

For permitted external model processing, install `requirements-ai.txt`, set `OPENAI_API_KEY` securely in the environment, and include `--allow-model` when authorizing each question PDF. Set `MODEL_ID` to a supported structured-output model available to the account:

```sh
pip install -r requirements-ai.txt
python engine.py run --model "$MODEL_ID" --limit 5
python engine.py export .data/knowledge-engine/drafts.jsonl
```

The `--limit` caps jobs per invocation, not total token cost or API charges. Keep a project-level API budget and use an explicit model. Without `--model`, the worker never invokes the SDK. No API credentials, PDFs, or extracted question content belong in Git. For corrections to previously authorized records, keep the old state and create a reviewed revision workflow before production; v0.1 does not implement revocation or same-URL revisions.

`python engine.py run --watch --limit 20` runs a single long-lived worker with a 60-second pause between batches. Keep `.data/knowledge-engine` on a persistent private disk, or set `KNOWLEDGE_ENGINE_ROOT`. Inspect `errors`; `retry` resets terminal failed jobs only after reviewing the cause. The process does not start automatically on a server just by committing this repository.

## Docker (optional)

```sh
docker build -t unipedia-knowledge-engine .
docker volume create unipedia-engine-state
docker run --rm -v unipedia-engine-state:/state unipedia-knowledge-engine --root /state report
# register sources and authorize in one-off containers using the same volume
# start worker only when a permitted network and sources are ready
docker run --rm --name unipedia-engine --memory=768m -v unipedia-engine-state:/state unipedia-knowledge-engine --root /state run --watch
```

The base image includes the deterministic PDF pipeline, not the optional model SDK. For AI build with `--build-arg ENABLE_AI=1`; provide API secrets through a secure runtime secret/env mechanism, not the image or command history. Restrict egress to reviewed publisher and configured API destinations in deployment. Do not run multiple workers against this SQLite state. Use encrypted storage and backups in a real environment.

## Integration with LearnOpen

The existing `/fa/question-import` workflow accepts UTF-8 CSV/TSV, at most 20 rows per batch and requires a solution, field/course/topic, choices, correct answer, source URL/number/year and rights declaration for official material. Reviewers must check the original PDF (including figures, formulas, RTL, order and wording), match the final official key, confirm taxonomic fit and write/review a solution before using that path. Current supported tracks are general/university/konkur/masters; SAMPAD-specific taxonomy and automated import are not yet implemented. The draft JSONL is **not** an import-ready CSV. No change to existing published content or its permissions is made by this service.

## Validation and known limits

Seven offline regression tests cover URL allowlisting, PDF-link discovery and rights gate, content hash deduplication, scanned-page handling, terminal retry state, evidence checks, explicit model opt-in and draft export, and metadata correction. They use synthetic inputs and a mocked model/network. Live API, real Iranian-site crawl, Docker build, deployed runtime, OCR, cross-page questions, diagram extraction, key matching, historical coverage denominator, official revisions, full dependency lock and database integration remain unverified/unimplemented. Direct dependencies are pinned; create a fully resolved lock for the deployment platform and review transitive dependencies before production. Run `python -m unittest -v` against the pinned dependencies after installation. No question has been collected or published as part of the development tests.

SDK docs: https://openai.github.io/openai-agents-python/quickstart/ and https://openai.github.io/openai-agents-python/results/. The optional SDK version is pinned to 0.26.2; pypdf is pinned to 7.2.0. Local offline tests were run with the available Python 3.13.5/pypdf 5.9.0, not these pinned versions.

## Production release gate (not passed)

The queue is single-worker SQLite; two partial indexes now optimize ready-job selection and the official `www8.sanjesh.org` host is allowed. Eight offline tests passed against Python 3.13.5/pypdf 5.9.0. On 100,000 synthetic queue rows (90,000 completed; 9,999 queued model jobs; one archive job), median non-model job selection over 100 warm runs was 0.0033 ms indexed versus 5.0477 ms without indexes, SQLite 3.46.1. This is a local microbenchmark, not a distributed throughput or SLA result.

Before publication: validate pinned dependencies; test permitted live sources; separate document identities, physical objects and logical booklets; use a durable multi-worker queue with atomic leases, retry/idempotency and dead-letter handling; move objects to private object storage; match versioned official keys including removed and multiple-accepted-answer items; verify rights, scientific review, staging project/permissions, taxonomy (including SAMPAD), and load-test at 100k then 1M synthetic records. Do not publish any candidate directly. Existing review, revision and rollback workflow is mandatory. No production data was imported or published.
