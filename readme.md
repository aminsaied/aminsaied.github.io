# Amin Saied's website

A personal website built with Docusaurus 3, React, and Markdown/MDX. The site
has four sections: Home, Blog, Publications, and CV. Each starts with its
title. Only the homepage has an introduction, followed by up to three recent
blog posts. The CV keeps its `/experience` URL and lists roles by team or
institution, with job titles below. The website project is in `aminsaied/`.

The site starts in light mode regardless of the device setting. Visitors can
switch to dark mode in the navbar, and their choice is remembered.

## Local setup

Use Node 22 (see `.nvmrc`) and Yarn Classic 1.22.22. The package supports Node
20 or newer. Presentation PDFs use Git LFS; make sure your checkout contains
the actual PDFs, not LFS pointer files.

From the repository root:

```sh
yarn --cwd aminsaied install --frozen-lockfile
yarn --cwd aminsaied start
```

Open `http://127.0.0.1:3000`. Changes to content and styles reload automatically.
The development server binds only to the loopback interface.
It keeps generated routes in `.docusaurus-dev`, separate from the
`.docusaurus` directory used by builds. Production builds can therefore run
without removing preview-only routes from the running development server.

`yarn start` enables **preview mode**, without a visible banner. The blog lists
the public Lean and composition-factors articles, plus the thesis draft marked **Draft**. The unlisted layout sample
at `/blog/preview/verifiable-rewards` is available by direct URL in preview
mode, but never appears in production pages or feeds.
Preview builds have `noindex` metadata. The start command uses Docusaurus's
`SIMULATE_PRODUCTION_VISIBILITY=true` setting so unlisted posts also stay out
of the development server's listings.

The unpublished thesis article opens at `/blog/formalizing-my-thesis-in-lean`.
The thesis draft's editable source is
`aminsaied/blog/2026-11-03-formalizing-my-thesis-in-lean.md`.
Open that repository file in the Markdown editor to edit the same copy used
by the blog. Its source counts use the November 17, 2026 committed-source snapshot
(23:07 UTC), at `107db17`: 491 mathematical modules and 156,106 lines.
All 505 counted Lean files match that commit; held blueprint drafts are
outside this source count. The introduction and
"What has been formalized" theorem overview include accepted mathematical
source work reviewed through that date, with
coefficient, rank, and grading restrictions explicit. Refresh each dated
scope separately before publication; source acceptance and publication in
the textbook or blueprint are distinct.
The November 17 refresh adds eventual induced FI structure, rational Hilbert
series, homology-growth and exactness criteria, and explicit free-group
cohomology and algebraic marked groups. The page-to-abutment
characteristic-polynomial theorem is now integrated. Its supplied-filtration
hypotheses do not establish concrete graph-group convergence.
The public textbook was rebuilt from `107db17`; the blueprint and Lean API
retain `473b8dd`, as recorded in the live `publication.json`. Recent source
results still need fuller exposition. Status prose must not override newer,
verified source evidence.
It is already in the regular blog directory with `draft: true`.
Publishing requires removing that flag and confirming the post's date;
its stable slug is `formalizing-my-thesis-in-lean`.
The live blueprint is embedded from the published thesis site and can be newer
than the article's dated snapshot. Its direct link remains available if the
iframe is blocked. Captions and surrounding explanations stay in the
Markdown source.
The blueprint, textbook, project snapshot, and metrics dashboard each have independent
Expand/Collapse controls. They widen only the selected figure to the page
width with modest gutters, capped at 1,600 pixels and centered in larger
viewports; the article and other figures keep their current widths.
The shared `ThesisArticle/FigureExpansion.js` sizing logic adapts on
resize. Textbook navigation and proof states, and project filters and layout,
survive toggling. The expanded textbook uses portrait paper proportions
(height approximately 1.414 times its width), with a minimum responsive
height to preserve reading space on narrower screens. The expanded blueprint
and project board/table gain vertical room up to `clamp(36rem, 90vh, 60rem)`;
short filtered views keep their natural height. These three figures use
diagonal arrows to indicate expansion in both dimensions.
The blueprint reloads on expand/collapse because its renderer
fixes the drawing size at load time; the visible help text explains that this
resets graph pan and zoom.
Expansion, reset, layout, and external-link actions use icon controls with hover
titles, accessible names, and 44-pixel targets. Project saved-view tabs retain
their text labels. The board search and introductory summary are omitted;
provenance remains in the captions.
The textbook reader opens at the live Verso book's skeletal-finite-sets page.
It uses the book's own table of contents and page navigation, with no separate
page picker. Lean type tooltips and clickable proof states remain available.
Examples are checked during the textbook build; the reader displays the
resulting information. Reading pointers remain editable as Markdown inside
`TextbookFigure` in the article; its `caption` prop supplies the visible
provenance text. An info icon in the reader toolbar opens the pointers in a
small native dialog, dismissible with its close button, Escape, or a backdrop
click. Opening the guide preserves the book's navigation and proof states.
On wider screens the iframe renders at 85% scale with a proportionally larger
internal viewport, giving the text and navigation more room. Narrow readers
retain the book's natural size and mobile navigation. The enclosing page cannot
restyle the cross-origin book's header; its title/search overlap must be fixed
in the published textbook.
The reader has a direct-link alternative. The live book is updated independently
of the article's dated code counts and mathematical overview.
Keep the embedded URL aligned with the published book.
The project snapshot uses 24 curated real issues from
`ThesisArticle/projectBoardData.mjs`, with saved views, intersecting label
filters, board/table layouts, and keyboard-accessible issue
dialogs. Its November 4, 2026 metadata captures a selection from the 70-item
private `aminsaied/thesis-lean` project. Counts describe only that selection.
Titles, full label arrays, issue state, and project Status are copied separately;
columns use the recorded project Status. Dated handoffs and acceptance scopes
are edited summaries, with internal runtime details omitted. Connected-work
links follow thread references, rather than native GitHub dependency edges.
Original issue/comment links are marked private. The component makes no API
requests and persists no reader changes.
Changing saved views clears ad hoc filters; Reset view restores the initial
board without changing its width. Refresh source metadata, dated summaries,
provenance links, and the capture timestamp together. Preserve historical scope boundaries and distinguish
recorded labels from later theorem progress; the article's source counts
use the separate November 17 committed-source snapshot.

The metrics dashboard uses `ThesisArticle/metricsData.json`: repository-wide
counts, cumulative weekly activity, current custom-label usage, and a dated
blueprint annotation map. It makes no runtime API requests. Native SVG,
keyboard-operable timeline scrubbing, exact data tables, and theme-aware
styles keep the figure usable in the article and at full width.
GitHub/blueprint metrics and source-line counts were refreshed on November 17,
2026 (UTC). GitHub commits describe published main-branch history; source
counts match the verified main revision. The board's 24 selected issues remain
a historical November 4 selection, independent of the current repository totals.

Regenerate metrics with `python3 aminsaied/scripts/generate-thesis-metrics.py
--source-dir <private-artifact-directory> --captured-at <UTC-timestamp>
--output aminsaied/src/components/ThesisArticle/metricsData.json`.
Inputs are archived `metrics-{issues,pulls,labels,commits}-source.json`
metadata arrays, `metrics-blueprint-source.html`, and `metrics-code-source.json`;
keep raw inputs outside the repository. The code snapshot records its UTC
capture time, base revision, working-tree flag, file and line totals, source
areas, and the SHA-256 of a complete per-file source manifest. Count `.lean`
files under `ThesisLean/` as mathematical source and under `ThesisDocs/` as
book/helper source; the remaining root/build files include `ThesisDocsMain.lean`.
The mathematical chart groups `ThesisLean/Gamma/` and
`ThesisLean/GroupCohomology/` as "Groups & cohomology".
Set `workingTree` from the counted Lean files, rather than unrelated dirty
documentation; verify clean-count bytes against their recorded Git revision.
Exclude ignored dependencies, generated files, and external proof artifacts.
The generator records input hashes, validates unique records and source totals,
and rejects unfamiliar graph serialization/status markers.
Collect every REST page with `state=all` for issues/PRs; exclude PR records
from the issues endpoint. Commits are those reachable from `main`, including
merges, grouped by committer date. Timeline observations are cumulative at
the end of each UTC Monday-to-Sunday week, with a partial final week.
Comments sum issue-thread counts only. Label usage counts open and closed
issues carrying each current label; it overlaps across labels. The inventory
separates custom and default labels and supplies no label-creation history.
Blueprint squares are definitions; circles are theorem/lemma nodes. Filled
markers, statement-only borders, Mathlib imports, and absent markers remain
separate. Node counts are annotation inventories, not a thesis-completion
percentage. Refresh the archived code snapshot, dashboard data, and article's
source-count tables together. Source size includes comments and blanks;
mathematical acceptance and publication need separate evidence.

## Build and check

Run these commands from the repository root:

```sh
# Production build and output checks (excludes preview articles).
yarn --cwd aminsaied check:production

# Preview build and output checks (also builds the unlisted layout sample).
yarn --cwd aminsaied check:preview

# Serve the most recently built output.
yarn --cwd aminsaied serve --host 127.0.0.1 --port 3000 --no-open
```

Both build modes write to `aminsaied/build/`; the last build replaces the
previous output. To build without the additional output checks, use `build`
or `build:preview`.

The checks cover the main routes, work ordering, publication math, the current
blog selection, the six unlisted talk URLs and their real PDF assets, the public
Lean article and its diagrams, the composition-factors article and its exact data,
locally bundled KaTeX fonts, and exclusion of preview articles from production
pages and feeds. Docusaurus also rejects broken internal links during the build.
The project snapshot's isolated data/filter cases are in
`aminsaied/scripts/project-board.test.mjs`; run them separately when requested
with `node --test aminsaied/scripts/project-board.test.mjs`.

## Editing content

| Content | Location |
| --- | --- |
| Introduction and homepage layout | `aminsaied/src/pages/index.js` |
| Work highlights, most recent first | `aminsaied/src/data/work.js` |
| CV page and timeline styles | `aminsaied/src/pages/experience.js`, `aminsaied/src/pages/experience.module.css` |
| Selected publications | `aminsaied/src/pages/publications.mdx` |
| Blog posts | `aminsaied/blog/` |
| Lean proof walkthrough and constraint diagram | `aminsaied/src/components/LeanArticle/` |
| Thesis draft, blueprint, textbook reader, project board, and metrics | `aminsaied/blog/2026-11-03-formalizing-my-thesis-in-lean.md`, `aminsaied/src/components/ThesisArticle/` |
| Unlisted preview samples | `aminsaied/blog/preview/` |
| Composition-factor figures and generated data | `aminsaied/src/components/CompositionFactors/` |
| Blog index layout | `aminsaied/src/theme/BlogListPage/index.js` |
| Shared blog and recent-post summaries | `aminsaied/src/components/PostSummary/index.js` |
| Shared typography, colors, and article styles | `aminsaied/src/css/custom.css` |
| Homepage styles | `aminsaied/src/pages/index.module.css` |
| Navigation and plugins | `aminsaied/docusaurus.config.js` |

Publications have a `data-topic` of `math` or `ml`; the ML group also includes
experimentation work. The Math and ML filters start unselected, showing every
entry. Select a topic to filter, or select it again to return to all publications.
The filter behavior lives in `src/components/PublicationList/`.

The current portrait is reused from `static/img/logo.svg`.

### Technical writing

Add a dated Markdown or MDX file under `blog/`, with a title, description,
author, and tags in YAML front matter. Define new tags in `blog/tags.yml`.
Use an explicit `slug` when you want a stable URL independent of the filename.
Use `<!-- truncate -->` in Markdown or `{/* truncate */}` in MDX to end the
excerpt.

The homepage's Recent section automatically shows up to three posts, newest
first, using the blog metadata provided by Docusaurus. The `recent-blog-posts`
plugin in `docusaurus.config.js` sends only summary metadata to the homepage,
not article bodies or interactive figures. Unlisted posts are excluded;
drafts appear only in preview mode with a Draft label. Content under
`blog/preview/` is excluded from production.

Keep unpublished posts in `blog/` with `draft: true`. Production builds omit
their pages and bundles entirely. When `SITE_PREVIEW=true`, the Markdown
front-matter hook includes drafts at their normal URLs and in the preview
listings. It adds `previewDraft` metadata so blog and homepage summaries show
a Draft label. Preview builds remain non-indexable; production excludes
drafts entirely, including from feeds and the sitemap.
Do not combine `draft: true` with `unlisted: true` in the source; Docusaurus
rejects that combination.

Set `unlisted: true` in front matter to retain an article's direct URL without
including it in public listings, feeds, or the sitemap. The six old talks and
the layout sample use this setting; their source files and assets are retained.

Inline math uses `$...$`; display math uses a `$$` block. `remark-math` and
`rehype-katex` are enabled for both blog posts and standalone MDX pages.
KaTeX CSS and fonts are bundled locally, without a CDN dependency. The
preview article demonstrates inline equations, aligned equations, cases,
syntax-highlighted code, and tables.

The article at `/blog/lean-formal-proofs` retains its original December 2,
2025 date. Its public scope ends with the formal-versus-informal reasoning
takeaways: do not append the source's Roadmap or subsequent sections.
Keep only public citations and reviewed diagrams, and do not restore private
project or model identifiers when updating it.

Keep the seven tactic examples visible in a two-column table, with a tactic
label beside its explanation and code block. Rows stack on narrow screens;
the content stays in the article's Markdown, inside `TacticRow` components.
The proof walkthrough in `src/components/LeanArticle/` uses fixed
example states, not a running Lean compiler. Its line buttons and Previous/Next
controls follow all eight proof lines, including both cases, the smaller-divisor
subproof, the recursive call, and the final "No goals" state. After the nested
`simp_all` finishes, the display resumes the outer proof with `k` and `hk`.
The panels stack on narrow screens. The constraint figure is an
inline, theme-aware SVG with equal scales on both axes; the solid green square
is the actual boundary, while the dashed diagonals are only guides.

### Composition-factors article

Edit the narrative in
`aminsaied/blog/2018-09-01-composition-factors.mdx`. The figures in
`src/components/CompositionFactors/` use a degree-14 table: rows index
target partitions (lambda), columns source partitions (mu), with increasing
degree followed by reverse lexicographic order. A static degree-5 matrix
introduces the baseline before the efficiency discussion. The interactive
atlas follows, starting at degree 14, with a slider back to degree 5; it shares
the selected pair with the stability explorer. An optional degree-boundary
overlay separates blocks of fixed source and target degree without changing
the canvas pixels or cell selection. It is off by default and hidden while
zoomed into a single block, preserving the setting when returning to the full
matrix. All controls are manual; the
figures support keyboard input, dark mode, and narrow screens, and the stability
figure has an expandable table of exact values.

The static matrix renders on the server using only `degree-five.json`, a small
subset of the full table. Every row and column has a Young-diagram label,
with lambda and mu naming the axes and the coefficient symbol in the top-left
corner. On narrow screens the matrix scrolls horizontally to keep the labels
legible. It does not trigger the interactive bundle.
An unnumbered static cartoon follows the first explanation of decomposition
puzzles, using Example 3.18 of the paper. It lists the ten Lie pieces through
degree 5 and tracks the selected pieces by colour and index. The degree check
precedes the assembly, showing a compatible pairing and a rejected swap.
The cartoon and later shape-analysis figure share their Young-diagram renderer,
Lie-piece catalogue, and assembly data through `shared.js`. These static data
do not import the full coefficient table.
The interactive figures initially render lightweight placeholders and load
together with the full data in the `composition-figures` chunk when a figure or
download control comes within 600 pixels of the viewport. Browsers without
IntersectionObserver load the figures on mount instead. Loading failures show
a reload action, and the stability anchor exists before its figure loads.
Keep full-dataset imports in `Figures.js`, not in the lightweight `index.js` or
`shared.js`, so blog and tag-page excerpts do not load the table. Build checks
enforce that the dataset occurs only in the on-demand chunk.

Regenerate the data with Python 3.9+ (standard library only):

```sh
python3 aminsaied/scripts/generate-composition-data.py
```

This also regenerates `degree-five.json`. To extract just that subset from the
existing full table, add `--baseline-only`. Build checks require the subset and
the rendered static figure to agree with the full table.

The exporter computes degree-truncated power-sum plethysm with exact arithmetic.
It is a reconstruction from the mathematical definition, not a port or timing
run of the original Sage puzzle algorithm. It checks character orthogonality,
integer nonnegative results, the equal-degree identity, and examples from the
pinned original source, including its entire degree-4 matrix. The generated
JSON includes a matrix checksum and is downloadable from the article. Historical
timings in the text are attributed to the paper, not to this exporter.

The article is published at `/blog/composition-factors`, retaining its
September 1, 2018 date. Its figures and data are checked in both production
and preview builds.

## Staging and deployment

Changes can be developed on `staging/redesign`. Its CI workflow builds and
checks both modes but **does not deploy**. Local branch creation does not
publish it to GitHub.

Only a push to `main` triggers the deployment workflow. That workflow checks
out LFS assets, builds the production site without preview articles, and
publishes `aminsaied/build/` to the `gh-pages` branch. GitHub Pages serves
that branch at `https://aminsaied.github.io/`.

The old DS Ref source files remain in `aminsaied/docs/` for reference, but
the docs plugin is disabled: those pages are not built or linked. Their old
URLs return the site's not-found page. Old talk URLs and slides remain
available by direct link, but the talks are no longer included in public blog
listings or feeds.
