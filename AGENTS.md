# Unipedia product development guide

Read the current official product documents before product changes:
https://unipedia-eight.vercel.app/fa/profile/1?tab=documents&project=unipedia-software&space=product
Relevant pages: mission, knowledge, recommendations, ux-first, learning-journey, assessment-strategy, assessment-workspace, assessment-competitors, roadmap. This native product document space is the single source of truth for product strategy, design decisions and roadmap. Do not maintain a parallel Fumadocs or MDX documentation site. Preserve technical repository notes and license notices where needed. Product documentation is managed by its owner in Unipedia; do not overwrite existing published revisions.

## Product principles
- Learn Everything. Unified Knowledge, Personalized Learning. Learn from Everyone.
- UX First: optimize the learner's real task, clarity of the next action, accessibility, RTL/LTR, mobile, feedback, and recoverable empty/error states. Do not equate adding features with user value.
- Keep knowledge and its revisions canonical; learning goals, exam preparation and recommendations are contextual views of that knowledge.
- Prioritize approved source-aware questions, worked solutions, exam workflows and mistake review. Do not claim national ranks, calibrated scores, exam likelihood, or mastery without evidence.
- Recommendations explain their evidence; keep the full library and non-personalized order available. Never expose private class grades or another learner's attempts.
- Keep authoring and review separate from study. Use actual stored data and test scoring/permission boundaries; avoid placeholder features.

## Delivery
Preserve backward compatibility, existing records and approved content. Add regression tests for new behavior. Verify build, review Git changes, and use the connected GitHub-to-Vercel release workflow when authorized. Verify the deployed production commit and key routes; explicitly report limits of visual/interactive QA. Record meaningful decisions and remaining gaps in documentation. Never include credentials or personal fixture data in changes.
