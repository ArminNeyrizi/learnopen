# learnopen product development guide

Read the current official product documents before product changes:
https://learnopen-eight.vercel.app/fa/profile/1?tab=documents&project=learnopen-software&space=product
Relevant pages: mission, knowledge, recommendations, ux-first, learning-journey, assessment-strategy, assessment-workspace, assessment-competitors, roadmap, content-source-of-truth. This native product document space is the single source of truth for product strategy, design decisions and roadmap. Do not maintain a parallel Fumadocs or MDX documentation site. Preserve technical repository notes and license notices where needed. Product documentation is managed by its owner in learnopen; do not overwrite existing published revisions.

## Product principles
- Official tagline: Learning for everyone (یادگیری برای همه). Unified Knowledge, Personalized Learning. Learn from Everyone.
- UX First: optimize the learner's real task, clarity of the next action, accessibility, RTL/LTR, mobile, feedback, and recoverable empty/error states. Do not equate adding features with user value.
- Keep knowledge and its revisions canonical; learning goals, exam preparation and recommendations are contextual views of that knowledge.
- Prioritize approved source-aware questions, worked solutions, exam workflows and mistake review. Do not claim national ranks, calibrated scores, exam likelihood, or mastery without evidence.
- Recommendations explain their evidence; keep the full library and non-personalized order available. Never expose private class grades or another learner's attempts.
- Keep authoring and review separate from study. Use actual stored data and test scoring/permission boundaries; avoid placeholder features.

## Mandatory content architecture
- The official Database-first content decision at https://learnopen-eight.vercel.app/fa/profile/1?tab=documents&project=learnopen-software&space=product&doc=content-source-of-truth is binding.
- Articles, lessons, examples, questions, answers, explanations, paths and interactive specifications belong in canonical database records and revisions, not production JS/TSX/JSON files or content migrations. Keep only trusted generic engines, validation, UI labels, schemas and isolated synthetic test fixtures in Git. Do not bypass revision and review controls.
- An interactive block is authored in the database-backed article body; use the versioned allowlist, not topic/title/ID-specific rendering or arbitrary executable code. Preserve RTL/LTR, validated scientific calculations and existing question-bank integration.

## Brand and compatibility
- The official brand is `learnopen` (لرن‌اوپن). Public documentation uses `project=learnopen-software`. Keep the old URL and `unipedia-software` stored slug as compatibility aliases; do not rename the live database schema, Storage bucket, environment keys, session cookie, request header or authored Markdown format without a separately verified migration.

## Delivery
Preserve backward compatibility, existing records and approved content. Add regression tests for new behavior. Verify build, review Git changes, and use the connected GitHub-to-Vercel release workflow when authorized. Verify the deployed production commit and key routes; explicitly report limits of visual/interactive QA. Record meaningful decisions and remaining gaps in documentation. Never include credentials or personal fixture data in changes.
