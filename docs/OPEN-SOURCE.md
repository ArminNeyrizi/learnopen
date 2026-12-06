# Open-source research and attribution

## Choosing the wiki foundation

learnopen uses an independent review workflow with an existing wiki rendering component. A proposed correction needs to identify the published revision it edits. A question needs a solution, course, topic, and reviewable attachments. Keeping those records in a single local relational database lets the server publish an approved submission and its revision together. The TypeScript interface can present those records as a Persian study collection.

| Candidate | What the upstream implementation offers | Implication for learnopen |
| --- | --- | --- |
| MediaWiki | Each edit creates a revision associated with a page and actor. The core is PHP under GPL-2.0-or-later. [Revision schema](https://www.mediawiki.org/wiki/Manual:Revision_table) · [Package manifest](https://github.com/wikimedia/mediawiki/blob/master/composer.json) · [License](https://github.com/wikimedia/mediawiki/blob/master/COPYING) | Its history model informed the distinction between a page and a revision. Integrating a course-aware question bank would also require maintaining a PHP extension or a second application. |
| Wiki.js | The Markdown renderer in release 2.5.308 calls the independently packaged markdown-it parser. The wiki application uses AGPLv3. [Tagged renderer](https://github.com/requarks/wiki/blob/v2.5.308/server/modules/rendering/markdown-core/renderer.js) · [Wiki.js license](https://github.com/requarks/wiki/blob/scarlett/LICENSE) | learnopen uses the upstream parser directly. A custom review queue can therefore share the same authorization layer as questions, solutions, and attachments. |
| BookStack | Shelves group books, books contain chapters and pages, and its API exposes page revisions and role management. The application uses MIT. [Content structure](https://www.bookstackapp.com/docs/user/organising-content/) · [API routes](https://github.com/BookStackApp/BookStack/blob/development/routes/api.php) · [License](https://github.com/BookStackApp/BookStack/blob/development/LICENSE) | The hierarchy is a useful reference for browsing a syllabus. The independent schema gives articles and questions equal standing under a topic and avoids a second PHP application. |

These three applications were examined as design and implementation references. learnopen imports code from the component packages credited below. Each package’s distributed license governs its files.

## Component credits

| Component | Purpose | Attribution and terms |
| --- | --- | --- |
| markdown-it | Parses Markdown in learning materials. This is the same parser used in the tagged Wiki.js renderer. | Vitaly Puzrin and Alex Kocharin, 2014. MIT. [Source](https://github.com/markdown-it/markdown-it) · [License](https://github.com/markdown-it/markdown-it/blob/master/LICENSE) |
| KaTeX | Typesets LaTeX formulas and provides math presentation resources. | Khan Academy and other contributors, 2013–2020. The renderer and upstream font project publish MIT notices. [Source](https://github.com/KaTeX/KaTeX) · [Renderer license](https://github.com/KaTeX/KaTeX/blob/main/LICENSE) · [Font project license](https://github.com/KaTeX/katex-fonts/blob/master/LICENSE) |
| Lucide | Interface icons. | Lucide Icons and Contributors, ISC. The upstream notice also credits Cole Bemis under MIT for specified Feather-derived icons. Preserve the complete notice with distributed icon assets. [Source](https://github.com/lucide-icons/lucide) · [Combined licenses](https://github.com/lucide-icons/lucide/blob/main/LICENSE) |
| Vazirmatn | Persian and mixed-script typography. | The Vazirmatn Project Authors, 2015. The SIL Open Font License 1.1 permits embedding and redistribution with its copyright and license notice. [Source](https://github.com/rastikerdar/vazirmatn) · [Font license](https://github.com/rastikerdar/vazirmatn/blob/master/OFL.txt) |

For redistribution, carry each shipped dependency's original copyright and permission notices with its code, fonts, or icons. The links above document upstream provenance. They also allow maintainers to compare notices when updating a dependency. Citations in demo course content identify reading sources independently of software licenses.
