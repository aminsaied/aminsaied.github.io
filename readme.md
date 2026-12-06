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

`yarn start` enables **preview mode**, without a visible banner. The blog lists
the public Lean and composition-factors articles. The unlisted layout sample
at `/blog/preview/verifiable-rewards` is available by direct URL in preview
mode, but never appears in production pages or feeds.
Preview builds have `noindex` metadata. The start command uses Docusaurus's
`SIMULATE_PRODUCTION_VISIBILITY=true` setting so unlisted posts also stay out
of the development server's listings.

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

## Editing content

| Content | Location |
| --- | --- |
| Introduction and homepage layout | `aminsaied/src/pages/index.js` |
| Work highlights, most recent first | `aminsaied/src/data/work.js` |
| CV page and timeline styles | `aminsaied/src/pages/experience.js`, `aminsaied/src/pages/experience.module.css` |
| Selected publications | `aminsaied/src/pages/publications.mdx` |
| Blog posts | `aminsaied/blog/` |
| Lean proof walkthrough and constraint diagram | `aminsaied/src/components/LeanArticle/` |
| Preview-only drafts and sample articles | `aminsaied/blog/preview/` |
| Composition-factor figures and generated data | `aminsaied/src/components/CompositionFactors/` |
| Standalone Whitney homology playground | `aminsaied/src/pages/explorations/whitney-homology.js`, `aminsaied/src/components/WhitneyLab/` |
| Partition Quest game and exact rules | `aminsaied/src/pages/play/partition-quest.js`, `aminsaied/src/components/PartitionQuest/` |
| FI visual/proof adventure (simulated Lean backend) | `aminsaied/src/pages/play/fi-atlas.js`, `aminsaied/src/components/FIAtlas/` |
| Compact typed-entry lattice prototype | `aminsaied/src/pages/play/partition-builder.js`, `aminsaied/src/components/PartitionBuilder/` |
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
not article bodies or interactive figures. Unlisted posts and drafts are
excluded. Content under `blog/preview/` is excluded from production.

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

### Symmetry lab

The standalone experience at `/explorations/whitney-homology` is not a blog post.
It contains three linked experiments: the signed action on four-point pairings,
the symmetric and antisymmetric block-swap sectors, and ordinary rank-two
stability through degree 14. It is available in both build modes; the existing
articles and navigation are unchanged.

Controls are manual and keyboard-accessible. The URL records the selected
experiment, permutation, application state, block swap, sector, pairing,
degree, core, alignment, and interval visibility. Copy link preserves that
view, while Reset restores the initial settings. Download exports the compact
fixture, current selection, and source provenance. Without JavaScript, the
three initial views, explanations, and exact-value table remain readable.

The four-point action is computed from the actual two-vertex open intervals,
not inferred from dimensions. The 13 KB fixture is extracted from the published
`composition_factors` payload at commit
`9b07038363146872a8d8430fe09ff5f3d10655b6`, included in merge `20b00af`.
It contains the two type-(2,2) sectors, 24 independently checked action traces,
and ordinary rank-two totals and type contributions at degrees 3 through 14.
No Sage service or full degree-14 JSONL is loaded in the browser.

To regenerate from an actual Git LFS checkout of the source payload:

```sh
python3 aminsaied/scripts/generate-whitney-lab.py /path/to/composition_factors/data/whitney-degree14/decompositions.jsonl
```

The exporter verifies the pinned SHA-256, complete coefficient coverage before
omitting zeros, exact dimensions, sums over block types, stable padded tables,
and all 24 four-point characters against the interval action. It reuses the
existing exporter's symmetric-group character calculation. Invalid padded
labels and unavailable block types are distinct from multiplicity zero.
The known ordinary stability bound is not asserted for the extended matrix.

Both build-check commands include `scripts/check-whitney-build.mjs`.
The isolated model and URL cases are in `scripts/whitney-lab.test.mjs`;
run them only when requested with
`node --test aminsaied/scripts/whitney-lab.test.mjs`.

### The FI Atlas prototype

`/play/fi-atlas` is a separate, noindex proof-game mock, linked from the
partition world map. Its **25 challenges (17 proof challenges and eight visual
constructions)** cover six chapters: finite bijections (FB), finite injections
(FI), the inclusion FB to FI, FI-modules, restriction to FB, and principal free
FI-modules. The final chapter reaches generation, extension, and uniqueness
using the supplied free-module/Yoneda equivalence. It does not construct that
equivalence from scratch. Induction from general FB-modules, presentations,
PD-modules and Whitney homology are future content. The thesis checkout and
its session are not modified.

The native text editor, diagrams, hints, theorem inventory and small keyboard
overworld explore the intended design. Click the landscape and use Left/Right
or A/D to move, Space/Up/W to jump, and Enter near a portal to enter it.
Chapter buttons and the level list provide equivalent access; keyboard
movement never captures input in the proof editor. `Ctrl/Cmd+Enter` runs
the proof recognizer. Entering a level folds the map away to make room for
the challenge; the World map button reopens it. All six portals have matching
chapter buttons. The trail has collapsible chapters, with an explicit
prerequisite graph controlling which discoveries are available.

Each level has two separate stops in the journey trail: a book-marked
**Lesson**, followed by its **Challenge**. Proofs have numbered circles;
visual challenges have a small wiring icon. These are 50 navigable stops,
not 50 earned discoveries. There are no
separate lesson/challenge tabs in the main panel. Finishing a challenge leads
to the next lesson; lessons share their challenge's prerequisites but do not
add completion requirements or discoveries. Switching between a lesson and
its challenge preserves the draft, hints, diagram and proof state, and the
selected stop is saved across reloads. `lessons.mjs` supplies
the conceptual explanations, notation walkthroughs, selected worked examples,
and unscored prediction questions with feedback for each choice. The pacing
alternates introductions, transfer of earlier techniques and synthesis;
worked examples do not reproduce the entire current challenge. Predictions
are optional and do not award theorems or gate progress.

The toolkit separates facts available **For this level** from **Earned**
results. Each fact gives its name, input types, statement and meaning, marked
as a definition, a provided fact, or a result from an earlier level. The inverse
lesson explains `Equiv`, both inverse laws, dotted theorem application and
`exact`, using the opposite round trip as its worked example. Tactic buttons
open a guide before an explicit template-insertion action. On narrow screens,
the challenge's fact-lookup button reaches the toolkit, and a return button
brings focus back to the proof without editing it.

`VisualChallenge.js` supports mouse and touch dragging, or choosing source and
target with clicks, taps, or native keyboard buttons. Wires can be changed or
removed without a penalty. Diagram-selection puzzles use native checkboxes.
The eight constructions build a bijection and its inverse, embed three points
into five, compose injections, transport a coordinate vector, retain the
arrows seen by restriction (including the empty identity), choose injection
basis labels, and postcompose those labels. The last puzzle asks for three
specified source basis images, not an entire linear map's basis table.
`visualPuzzles.mjs` checks the finite mathematical conditions directly:
alternative valid bijections/injections work, inverse and composite wires
must match the given maps, and selections must contain exactly the eligible
diagrams. A construction earns a visual discovery, not a general theorem.
Clearing or editing a completed construction does not remove its reward.

`expansion.mjs` and `expansionLessons.mjs` contain the new curriculum. The
module chapters introduce the actual `SkeletalFI`, `FIModule`, `restrictToFB`,
`principalFree`, `principalGenerator`, and `principalFreeYonedaEquiv` API from
the thesis. `Atlas.*` names are game-local exercise results. Lessons explain
the transition to categorical notation, linear maps versus injective point
maps, ordered injections versus subsets, naturality, and the meaning of
generation across degrees. The rational coordinate example is later recognized
as the principal free module in degree one.

There is **no Lean server and no real Lean proof checking**. `content.mjs` contains
the goals and sample proof paths; `mockServer.mjs` asynchronously returns
scripted intermediate goals for those paths. The interface uses player-facing
labels such as "Run proof" and "Level complete", without mock/prototype badges.
An expandable **About proof checking** note in the footer distinguishes the
simulated proof backend from direct finite-construction checks and is also
associated with the editor for accessibility. `attempts.mjs` dispatches to
the appropriate checker.
These presentation labels do not imply Lean verification. The original paths remain
supported, preserving existing saved completions. Map-equality levels also
accept their explicit stepwise rewrite paths and `rfl` after supported
pointwise prefixes; the inverse exercise accepts the fully qualified theorem
name as well as dotted notation. This is a finite collection of scripted
alternatives, not general rewrite or tactic evaluation. Unsupported input is
reported as unsupported, not mathematically invalid. The mock accepts
whitespace, line comments and semicolon-separated sample steps, but is not a
Lean parser. Hints and the explicit sample-proof control make every level
explorable without pretending to support arbitrary Lean. `FB.inverse_apply`
and `FI.composite_injective` are also game-local exercise names; the original
foundational names follow the thesis's finite-set API. Sample proofs have not been
compiled against the thesis in this UI-only prototype.

Browser-local saves retain `fi-atlas-prototype-v1` and version 1. Completed
attempts are stored separately from editable drafts and revalidated on load.
Proof values remain strings; construction values are strings containing
`{"version":1,"choices":[...]}`, with nullable destination indices for wiring
or booleans for diagram selection. Shape, bounds, mathematical validity, and
prerequisites are checked before restoring completions. Editing or revisiting
a completed level does not erase its reward.
The optional `activeStage` field records the selected lesson or challenge.
Older saves without it resume the challenge when a nonempty draft exists,
or the lesson otherwise, retaining their proofs and discoveries.
The original nine proof IDs keep their original prerequisite chain, so old
saves retain their earned results and available proof levels even though new
visual stops are interleaved. The new visual discoveries are never silently
awarded. They form their own prerequisite chain and are required, together
with the original bridge chapter, before entering the module chapters.
Continue finds an available unfinished challenge, including returning to a
missing construction in an older save.
Invalid or inaccessible saves produce an explicit error and are not replaced
without confirmation. Restart affects only this prototype, not other games.
The standard production and preview checks include
`scripts/check-fi-atlas-build.mjs`. Model regression cases are in
`scripts/fi-atlas.test.mjs`; run them only when explicitly requested with
`node --test aminsaied/scripts/fi-atlas.test.mjs`.

### Partition Quest

The world map at `/play/partition-worlds` organizes the compact games without
replacing the earlier campaign. World 0, **Piecework**, has four independently
selectable levels: a five-piece three-point lattice, five missing pieces on
four points, a merging route collecting at least three stars, and a splitting
route collecting exactly three. Levels use one diagram and nearby controls.
Drag pieces with a mouse or touch, or select a piece and activate a gap with
tap/keyboard. Connections, not arbitrary horizontal order, determine whether
a tile fits; the three middle nodes of the three-point lattice are interchangeable.
On narrow screens, four-point nodes use floating inspection labels.

Route moves always traverse one cover edge. Merging joins two whole groups;
splitting lets the player select any nonempty proper subset of a group, not
just contiguous numbers in its printed label. Stars are recomputed from the
current route, so undo cannot accumulate extra points. Undo is free, restarts
require confirmation, earned clears survive replay, and every level stays
selectable. Level links use `?level=first-pieces`, `broken-branches`, `star-trail`,
or `break-trail`. World 0 saves each move history and earned clears separately
under `partition-worlds-v1`; reload validates moves by replaying them.
Invalid or inaccessible saves show an error and are not overwritten without
explicit recovery. World 1 links to the existing builder and leaves
`partition-builder-v1` untouched.

Worlds 2 through 4 add nine playable levels. World 2, **Orbit garden**, has a three-pairing orbit, a
four-cycle orbit of pair-plus-singletons, and a route-transport puzzle whose
final permutation fixes the partition but moves its chain. Relabeling animates every node of the four-point
lattice. Players select or deselect any nodes, then submit the complete orbit.
Checks do not automatically keep correct guesses or reveal individual answers;
selecting every node cannot win. Touch inspection labels stay beside the selected node.
World 3, **Two-sided machinery**, introduces numbered block docks, combined
point/dock deliveries, and programming two lanes with opposite switch orders.
Only the actual point and block-slot actions are used, not arbitrary
permutations of all the ordered copies.

World 4, **Echo chambers**, removes the global endpoints of the interval below
`12|34`, builds a nonzero balanced signal on its two isolated vertices, finds a
point permutation fixing the partition while reversing that signal, and tunes
the sum and difference of two ordered copies. These are actual reduced
degree-zero cycles; there are no edges or higher boundaries in this open
interval. A block-slot swap permutes copies without introducing an additional
internal-cycle sign. The example is the two-pair contribution, not the entire
Whitney module. Charge totals are displayed as totals, avoiding a choice of
augmentation-sign convention. The zero vector cannot clear either signal puzzle.

These nine levels have free undo, a replay button after clearing, restart confirmation
and progressive hints: the first click gives a conceptual clue, the second gives
an explicit solution. Move feedback explains unchanged routes, mismatched deliveries
and signal experiments without automatically disclosing the answer. A compact
**Thesis thread** dialog links the companion chapter. The examples follow
original thesis Chapter 6, Section 6.1 and Definition 6.2.6, with the
block-invariant comparison in Lemma 6.2.15. The set-level commuting actions
become a bimodule only after linearization; the signal world supplies actual
homology copies. The companion sources are:
`https://aminsaied.github.io/thesis-lean/Extended-Whitney-homology/The-partition-lattice/`
and `https://aminsaied.github.io/thesis-lean/Extended-Whitney-homology/Ordered-partitions-and-bimodules/`.
World 5, **Shifting mazes**, adds five levels, bringing the map to **six worlds,
18 levels plus three builder boards**. `first-breach` introduces a three-point
walk-shift-walk escape; `wrong-turn` offers a four-point maze needing both symbol
switches; `eight-steps` requires an eight-move detour, including walking back up.
`other-side` introduces two ordered copies of the closed interval below `12|34`;
`two-keys` requires both the symbol and block-slot actions in four moves.
Walls and exits stay fixed while the nodes, edges and player animate to their
permutation images. Walking uses an unblocked cover edge in either direction.
Each successful walk or useful switch costs one move; a switch fixing the
player is explained and costs nothing. Exhausted budgets still allow free undo
and confirmed restart. Hints first offer a concept, then a shortest next step
from the current position, warning when the remaining budget cannot suffice.
On narrow four-point boards, hover, focus or tap nodes for floating labels.

The ordered rooms are actual interval copies, not a global block permutation
across ranks of the ordinary lattice. The symbol switch exchanges 1 with 3 and
2 with 4; the block switch exchanges the ordered endpoint's slots. The actions
commute, and both are necessary in the final maze. Walls are game obstacles,
not extra homology relations. The **Rules** dialog explains this connection.
Production output checks verify each maze's minimum distance, gate necessity,
and preservation of cover edges. Regression cases are in
`scripts/partition-maze.test.mjs`; run them only when explicitly requested.

Save schema 4 keeps the `partition-worlds-v1` key and migrates schemas 1 through 3,
initializing the five maze histories without changing earlier worlds.
Original histories and earned clears are preserved. Previously solved orbit
selections from schema 2 receive a successful check action so they remain solved; partial
selections remain partial. Loading replays all action histories.
New mathematical regression cases are in `scripts/partition-symmetry-worlds.test.mjs`;
run them only when explicitly requested.

The production/preview output checks include the world map and reciprocal
builder link. Model regression cases live in `scripts/partition-worlds.test.mjs`;
run them only when requested with
`node --test aminsaied/scripts/partition-worlds.test.mjs`.

The compact prototype at `/play/partition-builder` is a separate, single-screen
lattice-building game. Type a partition such as `1|23` and press Enter: its node
appears in the figure, together with single-merge edges to already discovered
nodes. Start with three points (five partitions, six edges), then switch to
four (15 partitions, 31 edges) or five (52 partitions, 160 edges).
The five-point board starts with 49 partitions already placed, leaving one
random gap in each of the two-, three- and four-group rows. Gaps are never
adjacent, so every immediate neighbor is already filled. Hovering, tapping or
focusing a gap highlights its incident edges and floats each neighboring value
beside its node, with a thin leader line when a label needs to move to avoid
overlap. There is no popup panel, and the missing answer stays hidden.
Clicking pins the clues while typing; placing a partition, clicking the graph
background or pressing Escape dismisses them. Missing neighbors on older saves
or the smaller boards stay hidden as `?`. Filled five-point dots still show
their own labels.
The denser ranks wrap within their group-count bands to keep the whole board on
screen. Equivalent reorderings count only once.
The diagram places singletons at the top and the one-block partition at the
bottom, so merging flows down the screen.

The prototype has no campaign, separate explanation panels, manual edge wiring,
or site footer. Input errors and duplicate entries get inline feedback; the
separator button supports mobile numeric keyboards. The die button fills
exactly one randomly chosen missing partition on any board, and is disabled
when the board is complete. It leaves any partially typed entry intact.
All three boards save locally under `partition-builder-v1`, independently of
the older game. Schema-1 saves migrate to schema 2 without changing existing
three/four-point progress. The five-point starting subset is picked only on
first opening that board, or after a confirmed restart; switching boards and
reloading preserve it. Restarting leaves the other boards alone, and five-point
restarts leave three random, nonadjacent gaps in different rows. Invalid saved progress is
preserved until an explicit fresh start.
Parser and save cases are in `scripts/partition-builder.test.mjs` (run only when
requested); the existing partition build checker covers its rendered entry.

`/play/partition-quest` is the beginner-facing game linked from the symmetry
lab. Eight levels are playable. Chapter one introduces a target grouping,
two different merge routes, and a complete chain of single-merge checkpoints.
Chapter two adds five harder missions:

1. Reconstruct the open interval below `abc | de` on five letters: discover
   all eight intermediate groupings and connect their nine inner cover edges.
2. Relabel the full four-letter lattice to transport a whole route, then find
   a stabilizer element that fixes a partition but changes its intermediate
   checkpoint.
3. Match both a prescribed letter permutation and an ordering of two blocks,
   using separate point and block-slot controls.
4. Predict and compare commuting point/slot actions with noncommuting point
   permutations, one operation at a time.
5. Build a nonzero reduced zero-cycle on two isolated interval vertices,
   find a point permutation reversing it, and identify the block-symmetric
   and block-antisymmetric signs.

The "Start chapter two" control bypasses the tutorial without claiming its
levels were completed. Later chapter-two levels unlock in order. The existing
lab remains a separate sandbox for decomposition and stability data.

The board supports clicking/tapping two groups, native mouse drag-and-drop,
keyboard activation, hints, retry, and undo. The map is the exact four-point
partition lattice: 15 vertices, with rank sizes 1, 6, 7, 1 and 31 cover edges.
Reaching the same grouping through a second route does not create another
vertex. Visited-grouping counts stay distinct from revealing the full map.
The map is a Hasse diagram, not automatically an order complex. The last
level explicitly uses the two-isolated-vertex order complex below a two-pair
partition; there are no edges or nonzero boundaries. It does not interpret
Hasse-diagram loops as homology.

`lattice.mjs` owns exact four/five-point partitions, refinement and covers.
`chapter.mjs` owns the later puzzles, permutation and ordered-copy actions,
cycle transport and checkpoint validation. `model.mjs` owns progression and
save validation. The left S4 action permutes letters; the right S2 action
reorders positions in the two-block layer, not ranks of the whole lattice.
The signed example isolates type (2,2), with three one-dimensional ordinary
summands and six dimensions when block orders are remembered.

Progress uses schema version 2 under the existing browser-local key
`partition-quest-v1`; original version-1 saves migrate without losing tutorial
progress. There is no account or server. Load/save failures are shown explicitly. Invalid saved progress
is preserved until the player chooses to start a new game; replaying a level
does not erase earned progress. No-JavaScript visitors get a static explanation
rather than a claim that the game is playable.

Production and preview checks include `scripts/check-partition-quest-build.mjs`.
The isolated rules and recovery cases are in `scripts/partition-quest.test.mjs`
and `scripts/partition-quest-chapter.test.mjs`; run only when requested with
`node --test aminsaied/scripts/partition-quest*.test.mjs`.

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
