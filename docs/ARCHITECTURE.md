# Architecture and operating limits

## Request and data flow

Next.js Pages Router serves both localized HTML and same-origin HTTP handlers. The browser submits account and editorial forms to the API. Only the Node server opens SQLite. A session is resolved from its cookie on every protected read and write. The database, upload bytes and signed-in page responses are never static public assets.

| Source | Responsibility |
| --- | --- |
| `pages/[[...route]].tsx`, `components/`, `styles/` | Server-rendered page data, Persian/English navigation, RTL/LTR typography, editor, public reading, profiles and review screens |
| `pages/api/[[...action]].ts` | HTTP methods, origin checks, request limits, identity and response handling |
| `server/auth.mjs` | Salted scrypt password hashes, random session tokens, database-backed expiry and throttling |
| `server/queries.mjs` | Public catalog, normalized Persian search, navigation hierarchy, private revisions and queue reads |
| `server/workflow.mjs` | Validation, role gates, write transactions, publication, revision conflicts and review events |
| `server/uploads.mjs`, `server/pdf-worker.mjs` | Bounded request bodies, file validation, image re-encoding and PDF page copying |
| `server/render.mjs` | markdown-it with raw HTML and remote images disabled, KaTeX with trusted commands disabled and bounded expansion |
| `server/db.mjs`, `migrations/` | Foreign keys, SQLite WAL, busy timeout, ordered transactional migrations |
| `server/seed.mjs` | Original sample course material and an attributed non-login demo author |

## Records and permissions

An entry has a stable ID and a pointer to its currently published revision. Every proposal names its base revision, author, field, course, topic, language, body, references and attachment. Questions also require a solution and have a difficulty level. Approval changes the revision status and published pointer within one write transaction. Older approved snapshots and their attachments remain readable. A stale base produces HTTP 409. A reviewer can return that proposal with feedback and its author can reconcile it against the current published version.

Pending, returned and rejected revisions are readable by their author and the review team. The file download endpoint takes a revision ID and applies the same check. A returned proposal can be amended in place until publication. Review events preserve the decisions and feedback across resubmissions. The private event trail is available to the author and review team. A submitted review decision cannot be replayed after the proposal leaves the pending state.

| Action | Guest | Student | Contributor | Reviewer | Admin |
| --- | --- | --- | --- | --- | --- |
| Read/search published entries, history and profiles | ✓ | ✓ | ✓ | ✓ | ✓ |
| Submit solved questions, suggest edits, edit own profile | | ✓ | ✓ | ✓ | ✓ |
| Create articles | | | ✓ | ✓ | ✓ |
| Inspect queue, decide on other authors' work | | | | ✓ | ✓ |
| Manage roles | | | | | ✓ |

The bootstrap command requires local access to the database. Signup always creates a student, and the server protects the last administrator against demotion. Profile pages expose display name, bio, role and published contributions. Email addresses are available to administrators in the user-management view.

## Sessions, uploads and search

- Password hashing uses Node's scrypt with an independent 128-bit salt per password. Sessions carry a 256-bit random token, stored as a SHA-256 digest on the server. Cookies are HttpOnly, SameSite=Lax, scoped to the site, and expire after 14 days. Logout revokes the active token. HTTPS origins enable Secure. Mutation handlers require a same-origin custom request header and check a supplied Origin. The service supplies no cross-origin write permission.
- Uploads are restricted to one PDF/JPEG/PNG per proposal, 5 MiB before and after processing. Extension, declared media type and actual decoder must agree. Sharp decodes and re-encodes a single image, strips metadata and limits input to 16 million pixels. PDF parsing runs in a child process with a timeout, bounded output, a V8 heap budget and limited concurrency. The validator rejects encrypted, malformed, oversized, annotated, scripted and embedded-file PDFs, then writes a new document from the allowed pages. Some ordinary annotated lecture PDFs will consequently be refused.
- The server generates download filenames, returns `attachment`, `nosniff` and a restrictive file response CSP, and keeps bytes inside the transactional database. These checks cover supported formats. Malware scanning and a dedicated OS-level document sandbox are outside this MVP.
- Search normalizes Arabic/Persian forms of yeh and kaf, combining marks, spacing and half-spaces. Published article and question text, course, topic and solution are searchable. Facets are exact matches for field, course, topic and content language. The first release uses indexed joins followed by substring matching and paginates results.
- The accessible interface includes semantic landmarks, skip navigation, labeled forms, keyboard focus indicators, a focus-contained mobile menu, MathML alongside visual formulas, and explicit direction for mixed text. UI language and content language are independent. Changing the interface language preserves the selected page and filters. Content remains in its author's language.

## Operating assumptions and limits

Local development uses SQLite. On Vercel the server uses the Supabase transaction pooler and the private unipedia schema. Files are stored in the private unipedia-attachments bucket. The database role and Storage identity are dedicated to this application. For official product and architecture documentation, see the [native learnopen documentation space](https://learnopen-eight.vercel.app/fa/profile/1?tab=documents&project=learnopen-software&space=product&doc=architecture).

Email/password identity is local. Email ownership verification, password recovery, MFA, notifications and identity-provider login are unimplemented. Course and topic names can be entered by authors under four predefined fields and are reviewed with the submission. Translation is manual. Search has no stemming or relevance ranking. This implementation supplies neither a merge editor nor character-level diffs. The comparison view shows both full versions. An administrator provisions contributor and reviewer privileges.

SQLite backup should use its online backup facility, or copy the database after shutting down all writers and checkpointing WAL. Configure HTTPS, monitoring, restore testing, abuse controls and a malware scanning policy appropriate to the institution before public use. The local browser and HTTP tests do not establish hosted behavior or screen-reader conformance.

