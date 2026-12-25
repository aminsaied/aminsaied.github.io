import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {basename, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const mode = process.argv[2];
assert.ok(['production', 'preview'].includes(mode), 'Pass production or preview');
const build = fileURLToPath(new URL('../build/', import.meta.url));

function readPage(route) {
  const file = route === '/' ? 'index.html' : `${route.slice(1)}.html`;
  return readFileSync(join(build, file), 'utf8');
}

function filesIn(directory) {
  return readdirSync(directory, {withFileTypes: true}).flatMap((entry) => {
    const file = join(directory, entry.name);
    return entry.isDirectory() ? filesIn(file) : [file];
  });
}

const home = readPage('/');
const experience = readPage('/experience');
const blog = readPage('/blog');
const publications = readPage('/publications');
const sampleRoute = '/blog/preview/verifiable-rewards';
const thesisDraftRoute = '/blog/formalizing-my-thesis-in-lean';
const retiredThesisRoute = '/blog/preview/formalizing-my-thesis-in-lean';
const previewRoutes = [sampleRoute, thesisDraftRoute];
const compositionRoute = '/blog/composition-factors';
const retiredCompositionRoute = '/blog/preview/composition-factors';
const leanRoute = '/blog/lean-formal-proofs';
const legacyPosts = [
  '/blog/2020/12/18/intro-to-huggingface',
  '/blog/2021/01/15/gpt1-gpt2',
  '/blog/2021/02/12/parallelism',
  '/blog/2021/05/07/pytorch-lightning',
  '/blog/2021/08/19/gnns',
  '/blog/2021/09/24/roberta-electra',
];
const unlistedPosts = [...legacyPosts, sampleRoute];
const noIndex = /<meta\b(?=[^>]*name="robots")(?=[^>]*content="[^"]*noindex)[^>]*>/;

const thesisDraftSource = readFileSync(
  new URL('../blog/2026-11-03-formalizing-my-thesis-in-lean.md', import.meta.url),
  'utf8',
);
const thesisFrontMatter = thesisDraftSource.match(/^---\n([\s\S]*?)\n---/)?.[1];
assert.ok(thesisFrontMatter, 'The thesis post needs front matter');
assert.match(thesisFrontMatter, /^draft: true$/m, 'The thesis post must remain an unpublished draft');
assert.match(thesisFrontMatter, /^date: 2026-11-17$/m, 'The post date must override the original source filename');
assert.ok(
  !existsSync(fileURLToPath(new URL('../blog/preview/2026-11-03-formalizing-my-thesis-in-lean.md', import.meta.url))),
  'The thesis post must have one canonical source in the regular blog directory',
);
assert.ok(
  !existsSync(join(build, `${retiredThesisRoute.slice(1)}.html`)),
  'The old thesis preview URL must not remain after moving the post',
);
if (mode === 'production') {
  assert.ok(
    !existsSync(join(build, `${thesisDraftRoute.slice(1)}.html`)),
    'The draft must not have a production page',
  );
  for (const file of filesIn(build).filter((file) => file.endsWith('.js'))) {
    const content = readFileSync(file, 'utf8');
    assert.ok(!content.includes(thesisDraftRoute), `The draft route leaked into ${file}`);
    assert.ok(!content.includes('data-thesis-figure'), `The draft widgets leaked into ${file}`);
    assert.ok(!content.includes('Plan the next proof and exposition handoffs'), `The draft board cards leaked into ${file}`);
  }
}

assert.equal(
  (blog.match(/class="post-summary"/g) ?? []).length,
  mode === 'preview' ? 3 : 2,
  'The blog must include the thesis draft only in preview mode',
);
for (const html of [home, blog]) {
  assert.equal(
    html.includes(`href="${thesisDraftRoute}"`),
    mode === 'preview',
    'The thesis draft must be discoverable only in preview listings',
  );
  assert.equal(
    (html.match(/class="post-draft-label"/g) ?? []).length,
    mode === 'preview' ? 1 : 0,
    'Preview listings must distinguish the unpublished draft',
  );
}
for (const route of unlistedPosts) {
  assert.ok(!blog.includes(route), `An unlisted post appeared in the blog: ${route}`);
  assert.ok(!home.includes(route), `An unlisted post appeared on the homepage: ${route}`);
}

const recent = home.match(/<section\b[^>]*aria-labelledby="recent-heading"[\s\S]*?<\/section>/)?.[0];
assert.ok(recent, 'The recent posts section is missing');
assert.match(recent, /href="\/blog"/, 'The all-posts link is missing');
const recentRoutes = [...recent.matchAll(/<h3\b[^>]*><a\b[^>]*href="([^"]+)"/g)]
  .map(([, route]) => route);
const blogRoutes = [...blog.matchAll(/<h2\b[^>]*><a\b[^>]*href="([^"]+)"/g)]
  .map(([, route]) => route);
if (mode === 'preview') {
  assert.equal(blogRoutes[0], thesisDraftRoute, 'The newly dated thesis draft must appear first in preview');
}
assert.deepEqual(
  recentRoutes,
  blogRoutes.slice(0, 3),
  'Recent posts must match the three newest visible blog posts in order',
);
assert.ok(recentRoutes.length > 0 && recentRoutes.length <= 3);
assert.doesNotMatch(recent, /Editorial draft/);

assert.doesNotMatch(home, /aria-label="Explore the site"/, 'The homepage must not repeat the site navigation');
assert.doesNotMatch(home, /id="work-heading"/, 'The timeline must not remain on the homepage');

const portraitCaption = home.match(/<figcaption>([\s\S]*?)<\/figcaption>/)?.[1];
assert.ok(portraitCaption, 'The portrait caption is missing');
assert.match(portraitCaption, /href="https:\/\/avatars\.githubusercontent\.com\/u\/13423197\?v=4"/);
assert.match(portraitCaption, />Click here for more background<\/a>/);
assert.doesNotMatch(home, /Currently at Microsoft AI|I work on reinforcement learning with verifiable rewards\./);
for (const html of [home, blog]) {
  assert.ok(
    html.includes('Notes from an introductory talk I gave to the Microsoft AI team on Lean'),
    'The Lean summary must mention the introductory Microsoft AI talk',
  );
}

assert.match(experience, /<h1\b[^>]*>CV<\/h1>/, 'The CV page must be titled CV');
const timeline = experience.match(/<ol\b[^>]*aria-labelledby="work-heading"[\s\S]*?<\/ol>/)?.[0];
assert.ok(timeline, 'The experience timeline is missing');
assert.deepEqual(
  [...timeline.matchAll(/<h2\b[^>]*>([^<]+)<\/h2>\s*<p\b[^>]*>([^<]+)<\/p>/g)]
    .map(([, team, role]) => [team, role]),
  [
    ['Microsoft AI, Post-training', 'Member of Technical Staff'],
    ['Azure&#x27;s AI Safety Team, Responsible AI', 'Science Lead'],
    ['Microsoft GenAI', 'Research Scientist'],
    ['Microsoft, ExP', 'Applied Scientist'],
    ['Cornell University', 'Mathematics PhD'],
  ],
  'All five work highlights must show team headings with job titles below, in reverse chronological order',
);
assert.ok(experience.includes('Microsoft AI, Post-training'), 'The current team is missing');
assert.ok(experience.includes('Microsoft, ExP'), 'The ExP team is missing');
assert.ok(experience.includes('2018 - 2021'), 'The ExP dates are missing');
assert.ok(experience.includes('Cornell University'), 'The PhD institution is missing');
assert.ok(experience.includes('2013 - 2018'), 'The PhD dates are missing');
assert.ok(experience.includes('MAI-Code'), 'The MAI-Code work is missing');
assert.ok(experience.includes('Led the science pillar within Azure'), 'The safety leadership scope is missing');

for (const html of [home, experience, blog, publications]) {
  assert.match(
    html,
    /<main\b[^>]*>\s*(?:<(?:div|section|header|article)\b[^>]*>\s*)*<h1\b/,
    'The main content must start with the page title',
  );
  const navbar = html.match(/<nav\b[^>]*class="[^"]*\bnavbar\b[^"]*"[\s\S]*?<\/nav>/)?.[0];
  assert.ok(navbar, 'The main navbar is missing');
  assert.deepEqual(
    [...navbar.matchAll(/<a\b[^>]*\bhref="([^"]+)"[^>]*>([^<]+)<\/a>/g)]
      .map(([, href, label]) => [label, href]),
    [['Home', '/'], ['Blog', '/blog'], ['Publications', '/publications'], ['CV', '/experience']],
    'The main navigation must link to Home, Blog, Publications, and CV in that order',
  );
  assert.doesNotMatch(html, /href="\/docs\//, 'Retired documentation is still linked');
  assert.doesNotMatch(
    html,
    /announcementBar_|preview-label|Editorial draft/,
    'Release pages must not show design-preview banners or draft labels',
  );
  if (mode === 'production') {
    assert.doesNotMatch(html, noIndex, 'Public pages must be indexable');
  }
}

for (const html of [blog, experience, publications]) {
  assert.match(
    html,
    /<\/h1>\s*(?:<\/header>\s*)*<(?:[ou]l\b|div\b[^>]*\brole="group")/,
    'Posts, roles, or publication filters must immediately follow the page title',
  );
}

for (const html of [home, publications]) {
  assert.ok(
    html.includes('href="https://scholar.google.com/citations?user=XuR_6iUAAAAJ"'),
    'The Google Scholar profile link is missing',
  );
}

const publicationFilters = publications.match(
  /<div\b[^>]*role="group"[^>]*aria-label="Filter publications by topic"[\s\S]*?<\/div>/,
)?.[0];
assert.ok(publicationFilters, 'The publication topic filters are missing');
assert.deepEqual(
  [...publicationFilters.matchAll(/<button\b[^>]*aria-pressed="false"[^>]*>([^<]+)<\/button>/g)]
    .map(([, label]) => label),
  ['Math', 'ML'],
  'Both publication topic filters must start unselected',
);
assert.deepEqual(
  [...publications.matchAll(/<section\b[^>]*class="publication"[^>]*data-topic="([^"]+)"/g)]
    .map(([, topic]) => topic),
  ['ml', 'ml', 'ml', 'ml', 'math', 'math', 'math'],
  'All publications must render initially, with topics assigned in chronological order',
);
assert.equal((publications.match(/class="publication"/g) ?? []).length, 7);
assert.equal((publications.match(/class="publication-summary"/g) ?? []).length, 7);
assert.match(publications, /href="https:\/\/arxiv\.org\/abs\/2404\.14219"/);
assert.match(publications, /href="https:\/\/aclanthology\.org\/2024\.findings-naacl\.149\/"/);
assert.match(publications, /href="https:\/\/arxiv\.org\/abs\/1912\.00913"/);
assert.ok(publications.includes('/articles/metric-computation-for-multiple-backends/'));
assert.ok(!publications.includes('>Metric Computation for Multiple Backends<'));
assert.equal((publications.match(/class="katex"/g) ?? []).length, 2);
assert.ok(!existsSync(join(build, 'docs')), 'Retired DS Ref routes were published');
assert.ok(!existsSync(join(build, 'markdown-page.html')), 'The starter page was published');

for (const route of legacyPosts) {
  const html = readPage(route);
  assert.match(html, noIndex, `An archived talk is indexable: ${route}`);
  const pdfLinks = [...html.matchAll(/href="(\/[^"]+\.pdf)"/g)];
  assert.ok(pdfLinks.length > 0, `The slides link is missing on ${route}`);
  for (const [, href] of pdfLinks) {
    assert.ok(href.startsWith('/assets/'), `Unexpected PDF location: ${href}`);
    const pdf = readFileSync(join(build, decodeURIComponent(href.slice(1))));
    assert.equal(pdf.subarray(0, 5).toString(), '%PDF-', `Missing LFS content: ${href}`);
  }
}

const leanPost = readPage(leanRoute);
assert.ok(blog.includes(`href="${leanRoute}"`), 'The Lean article is absent from the blog');
assert.deepEqual(
  [...leanPost.matchAll(/<h2\b[^>]*\bid="([^"]+)"/g)].map(([, id]) => id),
  [
    'what-is-lean',
    'proofs-in-lean',
    'whats-the-difference-between-formal-and-informal-reasoning-and-why-should-you-care',
  ],
  'The Lean article must contain only the three public sections, without a roadmap or later sections',
);
assert.equal((leanPost.match(/<details\b/g) ?? []).length, 3, 'Expandable proofs are missing');
const tactics = leanPost.match(/<h3\b[^>]*\bid="tactics"[\s\S]*?(?=<h3\b)/)?.[0];
assert.ok(tactics, 'The tactics section is missing');
assert.doesNotMatch(tactics, /<\/?details\b/, 'Tactic examples must not be collapsible');
assert.doesNotMatch(tactics, /<(?:ul|ol)\b/, 'Tactic examples must not be a bulleted or numbered list');
assert.match(tactics, /<table\b[^>]*data-lean-tactics=/, 'The tactic examples need a table');
assert.equal((tactics.match(/scope="col"/g) ?? []).length, 2, 'The tactics table needs two column headers');
assert.equal((tactics.match(/scope="row"/g) ?? []).length, 7, 'Each tactic needs a row header');
assert.doesNotMatch(tactics, /<h4\b/, 'Tactics should use table labels instead of subsection headings');
assert.equal((tactics.match(/<pre\b/g) ?? []).length, 7, 'Tactic examples are missing');
assert.ok((leanPost.match(/class="katex"/g) ?? []).length >= 20, 'Lean article math is missing');
assert.ok(leanPost.includes('formally verifiable solutions provide a remedy.'));
assert.doesNotMatch(
  leanPost,
  /src="[^"]*(?:lean-goal-state|amc12-constraint)[^"]*\.png"/,
  'The Lean article must use readable figures instead of the original screenshots',
);
const walkthrough = leanPost.match(/<figure\b[^>]*data-lean-figure="proof"[\s\S]*?<\/figure>/)?.[0];
assert.ok(walkthrough, 'The proof walkthrough must render on the server');
assert.deepEqual(
  [...walkthrough.matchAll(/data-proof-step="(\d)"/g)].map(([, step]) => Number(step)),
  [0, 1, 2, 3, 4, 5, 6, 7],
  'The proof walkthrough needs all eight selectable proof lines',
);
assert.equal((walkthrough.match(/aria-pressed="true"/g) ?? []).length, 1);
assert.match(walkthrough, /<button\b(?=[^>]*data-proof-step="0")(?=[^>]*aria-pressed="true")/);
assert.doesNotMatch(walkthrough, /<div\b(?=[^>]*data-goal-state="0")(?=[^>]*\bhidden)/);
for (const step of [1, 2, 3, 4, 5, 6, 7]) {
  assert.match(walkthrough, new RegExp(`<div\\b(?=[^>]*data-goal-state="${step}")(?=[^>]*\\bhidden)`));
}
const proofGoalStates = [...walkthrough.matchAll(
  /<div\b[^>]*data-goal-state="(\d)"[^>]*>[\s\S]*?<\/div>/g,
)];
assert.deepEqual(
  proofGoalStates.map(([, step]) => Number(step)),
  [0, 1, 2, 3, 4, 5, 6, 7],
);
assert.deepEqual(
  proofGoalStates.map(([html]) => (html.match(/data-lean-goal=/g) ?? []).length),
  [1, 1, 2, 1, 1, 1, 1, 0],
  'Proof states must include both cases, the divisor subproof, and no remaining goals at the end',
);
assert.match(walkthrough, /h_prime : IsPrime n/);
assert.match(walkthrough, /h_prime : ¬IsPrime n/);
assert.match(proofGoalStates[6][0], /hp : IsPrime p/);
assert.match(proofGoalStates[6][0], /hpk : p ∣ k/);
assert.match(proofGoalStates[7][0], /No goals/);
assert.match(proofGoalStates[7][0], /The theorem is proved/);
assert.match(walkthrough, /aria-live="polite"/);
assert.match(walkthrough, /fixed set of example proof states/);
const constraint = leanPost.match(/<figure\b[^>]*data-lean-figure="constraint"[\s\S]*?<\/figure>/)?.[0];
assert.ok(constraint, 'The constraint figure must render on the server');
assert.match(constraint, /<svg\b(?=[^>]*role="img")(?=[^>]*aria-labelledby=)/);
assert.match(constraint, /viewBox="0 0 600 440"/);
assert.match(constraint, /<rect\b(?=[^>]*data-constraint-boundary)(?=[^>]*width="160")(?=[^>]*height="160")/);
assert.deepEqual(
  [...constraint.matchAll(/data-vertex="([^"]+)"/g)].map(([, vertex]) => vertex),
  ['-1,1', '1,1', '1,-1', '-1,-1'],
);
assert.match(constraint, /<circle\b(?=[^>]*cx="490")(?=[^>]*cy="220")/);

const fonts = readdirSync(join(build, 'assets/fonts'));
assert.ok(fonts.some((font) => font.startsWith('KaTeX_') && font.endsWith('.woff2')));

for (const route of previewRoutes) {
  const previewExists = existsSync(join(build, `${route.slice(1)}.html`));
  assert.equal(previewExists, mode === 'preview', `Preview article isolation failed: ${route}`);
}
assert.ok(existsSync(join(build, `${compositionRoute.slice(1)}.html`)), 'The public composition article is missing');
assert.ok(!existsSync(join(build, `${retiredCompositionRoute.slice(1)}.html`)), 'The retired preview route was built');

const coefficients = JSON.parse(readFileSync(
  new URL('../src/components/CompositionFactors/coefficients.json', import.meta.url),
  'utf8',
));
assert.equal(coefficients.degree, 14);
assert.equal(coefficients.rows, 'lambda');
assert.equal(coefficients.columns, 'mu');
assert.equal(coefficients.partitions.length, 507);
assert.equal(coefficients.matrix.length, 507);
assert.ok(coefficients.matrix.every(
  (row) => row.length === 507 && row.every((value) => Number.isSafeInteger(value) && value >= 0),
), 'The coefficient matrix must contain 257,049 exact nonnegative integers');
assert.equal(
  createHash('sha256').update(JSON.stringify(coefficients.matrix)).digest('hex'),
  coefficients.matrixSha256,
  'The coefficient data changed without updating its provenance checksum',
);

const baseline = JSON.parse(readFileSync(
  new URL('../src/components/CompositionFactors/degree-five.json', import.meta.url),
  'utf8',
));
const baselinePartitions = coefficients.partitions.filter(
  (partition) => partition.reduce((sum, part) => sum + part, 0) <= 5,
);
assert.equal(baselinePartitions.length, 18);
assert.deepEqual(baseline, {
  partitions: baselinePartitions,
  matrix: coefficients.matrix.slice(0, 18).map((row) => row.slice(0, 18)),
}, 'The static degree-five data must be an exact subset of the full table');

const coefficientBundles = filesIn(join(build, 'assets/js')).filter((file) =>
  file.endsWith('.js') && readFileSync(file, 'utf8').includes(coefficients.matrixSha256),
);
assert.equal(
  coefficientBundles.length,
  1,
  'The coefficient data must occur exactly once in the built assets',
);
assert.match(
  basename(coefficientBundles[0]),
  /^composition-figures\.[^.]+\.js$/,
  'The dataset must live in the on-demand figure bundle, not an article or excerpt bundle',
);

for (const file of filesIn(build).filter((file) => /\.(html|xml|json)$/.test(file))) {
  const content = readFileSync(file, 'utf8');
  if (/(?:\/(?:atom|rss|sitemap)\.xml|\/feed\.json)$/.test(file)) {
    for (const route of unlistedPosts) {
      assert.ok(!content.includes(route), `An unlisted post appeared in ${file}: ${route}`);
    }
    if (mode === 'production') {
      assert.ok(content.includes(compositionRoute), `The public composition article is missing from ${file}`);
    }
  }
  assert.doesNotMatch(content, /class="katex-error"/, `Math rendering failed: ${file}`);
  assert.doesNotMatch(
    content,
    /(?:src|href)="[^"]*\/composition-figures\.[^"]+\.js"/,
    `The figure bundle must not be eagerly loaded or prefetched by ${file}`,
  );
  if (mode === 'production') {
    for (const route of previewRoutes) {
      assert.ok(!content.includes(route), `Preview content leaked into ${file}: ${route}`);
    }
  }
  assert.ok(!content.includes(retiredCompositionRoute), `The retired composition preview route remains in ${file}`);
  assert.ok(!content.includes(retiredThesisRoute), `The retired thesis preview route remains in ${file}`);
  if (file.endsWith('.html')) {
    assert.doesNotMatch(content, /<footer\b[^>]*\btheme-layout-footer\b/, `Unexpected site footer: ${file}`);
    if (mode === 'preview') {
      assert.match(content, noIndex, `Preview is indexable: ${file}`);
    }
  }
}

if (mode === 'preview') {
  const sample = readPage(sampleRoute);
  assert.match(sample, noIndex, 'The unlisted layout sample is indexable');
  assert.match(sample, /Design preview, not a published article/);
  assert.ok((sample.match(/class="katex"/g) ?? []).length >= 10);
  assert.ok((sample.match(/class="katex-display"/g) ?? []).length >= 3);
  assert.match(sample, /application\/x-tex/, 'Accessible math output is missing');

  const thesis = readPage(thesisDraftRoute);
  assert.match(thesis, noIndex, 'The thesis draft must remain non-indexable');
  assert.match(
    thesis,
    /<time\b[^>]*datetime="2026-11-17[^"]*"[^>]*>November 17, 2026<\/time>/,
    'The article must display the updated post date',
  );
  assert.deepEqual(
    [...thesis.matchAll(/data-thesis-figure="([^"]+)"/g)].map(([, kind]) => kind),
    ['blueprint', 'textbook', 'project-board'],
    'The thesis figures must appear in narrative order',
  );
  for (const [kind, label] of [['blueprint', 'blueprint'], ['textbook', 'reader']]) {
    const figure = thesis.match(new RegExp(`<figure\\b[^>]*data-thesis-figure="${kind}"[\\s\\S]*?<\\/figure>`))?.[0];
    assert.ok(figure, `The ${kind} figure must render on the server`);
    assert.match(figure, /data-figure-expanded="false"/, `The ${kind} figure must initially use the article column`);
    const toggle = figure.match(new RegExp(
      `<button\\b(?=[^>]*type="button")(?=[^>]*aria-label="Expand ${label}")(?=[^>]*title="Expand ${label}")(?=[^>]*aria-expanded="false")(?=[^>]*aria-controls="([^"]+)")[^>]*><svg\\b[^>]*aria-hidden="true"[\\s\\S]*?<\\/svg><\\/button>`,
    ));
    assert.ok(toggle, `The ${kind} figure needs an accessible width toggle`);
    assert.ok(figure.includes(`id="${toggle[1]}"`), `The ${kind} width toggle must control an existing element`);
    const expandIcon = 'M15 3h6v6M21 3l-7 7M9 21H3v-6M3 21l7-7';
    assert.ok(toggle[0].includes(`<path d="${expandIcon}"`), `The ${kind} expansion icon must match its resize directions`);
  }
  assert.match(
    thesis,
    /<iframe\b(?=[^>]*title="Interactive dependency graph for the thesis formalization")(?=[^>]*loading="lazy")(?=[^>]*src="https:\/\/aminsaied\.github\.io\/thesis-lean\/blueprint\/dep_graph_document\.html")/,
    'The blueprint must embed the real graph with an accessible title and lazy loading',
  );
  assert.match(thesis, /Open full blueprint/, 'The embedded graph needs a direct-link alternative');
  assert.match(thesis, /Expanding or collapsing reloads the graph to fit and resets its pan and zoom/);
  const textbook = thesis.match(/<figure\b[^>]*data-thesis-figure="textbook"[\s\S]*?<\/figure>/)?.[0];
  assert.ok(textbook, 'The textbook reader must render on the server');
  assert.match(textbook, /Live Verso textbook/);
  assert.doesNotMatch(textbook, /data-textbook-page|data-textbook-start|starting page|page picker|Open selected page/);
  assert.equal((textbook.match(/<button\b/g) ?? []).length, 3, 'The reader needs expansion, info, and dialog-close buttons');
  assert.equal((textbook.match(/<iframe\b/g) ?? []).length, 1, 'The textbook must use a single embedded reader');
  assert.match(
    textbook,
    /<iframe\b(?=[^>]*title="Live textbook for the thesis formalization")(?=[^>]*loading="lazy")(?=[^>]*src="https:\/\/aminsaied\.github\.io\/thesis-lean\/Finite-set-categories___-FB-and-FI\/Skeletal-finite-sets\/")/,
    'The reader must embed the real Verso book with an accessible title',
  );
  assert.match(
    textbook,
    /<a\b(?=[^>]*href="https:\/\/aminsaied\.github\.io\/thesis-lean\/Finite-set-categories___-FB-and-FI\/Skeletal-finite-sets\/")(?=[^>]*aria-label="Open textbook \(opens in a new tab\)")(?=[^>]*target="_blank")/,
    'The textbook reader needs a direct-link alternative',
  );
  assert.match(textbook, /aria-label="Live Verso textbook"/);
  assert.doesNotMatch(textbook, /readerGuide_|readerActivity_|Try it:/);
  assert.match(textbook, /<noscript>/);
  const readingGuide = textbook.match(/<dialog\b[^>]*[\s\S]*?<\/dialog>/)?.[0];
  assert.ok(readingGuide, 'Reading pointers belong in the textbook help dialog');
  assert.doesNotMatch(readingGuide, /^<dialog\b[^>]*\sopen(?:[=\s>])/);
  assert.match(readingGuide, /aria-labelledby=/);
  assert.match(readingGuide, /Using the textbook/);
  assert.match(readingGuide, /Use the table of contents/);
  assert.match(readingGuide, /recorded types and proof states/);
  assert.equal((readingGuide.match(/<li\b/g) ?? []).length, 3);
  assert.match(readingGuide, /aria-label="Close reading guide"/);
  const infoButton = textbook.match(/<button\b(?=[^>]*aria-label="Textbook reading guide")(?=[^>]*aria-haspopup="dialog")(?=[^>]*aria-controls="([^"]+)")[^>]*><svg\b[\s\S]*?<\/svg><\/button>/);
  assert.ok(infoButton, 'The reading guide needs an accessible toolbar icon');
  assert.ok(readingGuide.includes(`id="${infoButton[1]}"`));
  assert.match(infoButton[0], /<circle\b/);
  assert.doesNotMatch(
    thesis.replace(readingGuide, ''),
    /A few things to try|Use the table of contents|recorded types and proof states/,
    'The reading pointers must no longer be repeated outside the info box',
  );
  const projectBoard = thesis.match(/<figure\b[^>]*data-thesis-figure="project-board"[\s\S]*?<\/figure>/)?.[0];
  assert.ok(projectBoard, 'The example project must render on the server');
  assert.match(projectBoard, /Fictional tasks and progress/);
  assert.match(projectBoard, /data-project-view="all"/);
  assert.match(projectBoard, /data-project-layout="board"/);
  assert.deepEqual(
    [...projectBoard.matchAll(/data-project-column="([^"]+)"/g)].map(([, column]) => column),
    ['todo', 'in-progress', 'done'],
  );
  assert.equal((projectBoard.match(/data-example-issue="/g) ?? []).length, 12, 'All twelve example cards must be readable before hydration');
  assert.equal((projectBoard.match(/data-project-tab="/g) ?? []).length, 8, 'The example project needs its saved views');
  assert.match(projectBoard, /aria-label="Project layout"/);
  assert.match(projectBoard, /<dialog\b[^>]*aria-labelledby=/);
  assert.doesNotMatch(projectBoard, /https?:\/\//, 'The fictional project must not link to private data');
}

function checkCompositionArticle() {
  const composition = readPage(compositionRoute);
  assert.ok(blog.includes(`href="${compositionRoute}"`), 'The public composition article is absent from the blog');
  assert.ok(recent.includes(`href="${compositionRoute}"`), 'The public composition article is absent from Recent');
  assert.equal(noIndex.test(composition), mode === 'preview', 'The public composition article must be indexable');
  assert.doesNotMatch(composition, /announcementBar_|preview-label|Editorial draft/);
  assert.match(composition, /Member of Technical Staff, Microsoft AI/);
  assert.doesNotMatch(composition, /ML Engineer, Microsoft|Editorial draft for review/);
  assert.equal(
    composition.match(/<h2\b[^>]*\bid="([^"]+)"/)?.[1],
    'plethysms-afoot',
    'The first section must introduce plethysm after the narrative opening',
  );
  assert.match(composition, /In 2017, my advisor asked me/);
  assert.match(composition, /id="roll-up-your-sleeves"/);
  const introduction = composition.slice(
    composition.indexOf('In 2017, my advisor asked me'),
    composition.indexOf('id="plethysms-afoot"'),
  );
  assert.match(introduction, /Isolating that structure turned\s+out to be the key insight in my thesis!/);
  assert.match(introduction, /begin by defining the coefficients/);
  assert.match(introduction, /taking the\s+shortest path to do so in order to focus more on the algorithm itself/);
  assert.doesNotMatch(composition, /So, briefly, what are the coefficients/);
  assert.doesNotMatch(introduction, /data-footnote-ref/, 'The thesis motivation must remain in the introduction');
  assert.match(composition, /1711\.04326#page=6/, 'The major-index rule needs its reference');
  assert.doesNotMatch(composition, /\\(?:boxed|fbox|fcolorbox)\b/, 'Article equations must not be boxed');
  const footnotesIndex = composition.indexOf('data-footnotes');
  assert.ok(footnotesIndex >= 0, 'The article footnotes are missing');
  const articleBody = composition.slice(0, footnotesIndex);
  const footnotes = composition.slice(footnotesIndex);
  assert.ok(
    (footnotes.match(/class="katex-display"/g) ?? []).length >= 2,
    'The Lie-character and degree-bound footnote equations must render as math',
  );
  for (const detail of [
    /characteristic zero/,
    /universal Schur-functor multiplicities/,
    /The major index is/,
  ]) {
    assert.doesNotMatch(articleBody, detail, 'Supporting conventions must not interrupt the main exposition');
    assert.match(footnotes, detail, 'The technical detail must remain available in a footnote');
  }
  const motivationIndex = composition.indexOf('Johnson homomorphism');
  assert.ok(
    motivationIndex >= 0 && motivationIndex < composition.indexOf('id="plethysms-afoot"'),
    'The narrative introduction must precede the coefficient definition',
  );
  assert.deepEqual(
    [...composition.matchAll(/data-composition-figure="([^"]+)"/g)].map(([, name]) => name),
    ['baseline', 'cartoon', 'atlas', 'puzzle', 'stability'],
    'The static figures and three interactive placeholders must render in narrative order',
  );
  const baselineFigure = composition.match(
    /<figure\b[^>]*data-composition-figure="baseline"[\s\S]*?<\/figure>/,
  )?.[0];
  assert.ok(baselineFigure, 'The degree-five figure must render on the server');
  assert.doesNotMatch(baselineFigure, /<(?:canvas|button|input|select)\b/, 'The baseline must be static');
  assert.deepEqual(
    [...baselineFigure.matchAll(/<text\b[^>]*data-baseline-label="([^"]+)"[^>]*>([\s\S]*?)<\/text>/g)]
      .map(([, label, content]) => [label, content.replace(/<[^>]+>/g, '')]),
    [['coefficient', 'c\u03bb\u03bc'], ['source', '\u03bc'], ['target', '\u03bb']],
    'The matrix must show its coefficient symbol and label the source and target axes',
  );
  assert.equal(
    [...baselineFigure.matchAll(/<text\b/g)].length,
    3 + baseline.matrix.flat().filter(Boolean).length,
    'Only the coefficient symbol, axis names, and matrix entries should have text labels',
  );
  const baselineTicks = [...baselineFigure.matchAll(
    /<g\b[^>]*data-baseline-axis="([^"]+)" data-partition="([^"]+)"[^>]*>([\s\S]*?)<\/g>/g,
  )];
  for (const axis of ['source', 'target']) {
    assert.deepEqual(
      baselineTicks.filter(([, name]) => name === axis).map(([, , partition]) => partition),
      baseline.partitions.map((partition) => partition.join(',')),
      `The ${axis} axis must label every partition in matrix order`,
    );
  }
  for (const [, axis, partition, tick] of baselineTicks) {
    assert.equal(
      [...tick.matchAll(/<rect\b/g)].length,
      partition.split(',').reduce((sum, part) => sum + Number(part), 0),
      `The ${axis} tick for ${partition} must render its Young diagram`,
    );
  }
  assert.deepEqual(
    [...baselineFigure.matchAll(/data-coefficient="(\d+),(\d+),(\d+)"/g)]
      .map((match) => match.slice(1).map(Number)),
    baseline.matrix.flatMap((row, i) => row.flatMap((value, j) => value ? [[i, j, value]] : [])),
    'The static matrix must render every nonzero value at the correct row and column',
  );
  const efficiencyIndex = composition.indexOf('The key insight to improve');
  const cartoonIndex = composition.indexOf('data-composition-figure="cartoon"');
  const cartoon = composition.match(
    /<figure\b[^>]*data-composition-figure="cartoon"[\s\S]*?<\/figure>/,
  )?.[0];
  assert.ok(cartoon, 'The decomposition cartoon must render on the server');
  assert.doesNotMatch(cartoon, /<(?:canvas|button|input|select)\b|Figure 0/, 'The cartoon must be static and unnumbered');
  assert.doesNotMatch(cartoon, /&amp;ell;/, 'Lie-piece labels must render the script ell symbol');
  assert.deepEqual(
    [...cartoon.matchAll(/data-puzzle-step="([^"]+)"/g)].map(([, step]) => step),
    ['decompose', 'pair', 'degree', 'assemble'],
  );
  const lieCatalogue = baseline.partitions.flatMap((partition, i) =>
    Array.from({length: baseline.matrix[i][0]}, () => partition.join(',')),
  );
  assert.equal(lieCatalogue.length, 10);
  assert.deepEqual(
    [...cartoon.matchAll(/data-lie-catalogue-piece="([^"]+)"/g)].map(([, partition]) => partition),
    lieCatalogue,
    'The catalogue must show every Lie piece through degree five in paper order',
  );
  assert.equal((cartoon.match(/data-selected="true"/g) ?? []).length, 2);
  assert.deepEqual(
    [...cartoon.matchAll(/data-lie-piece="(\d+)" data-selected="true"/g)].map(([, id]) => Number(id)),
    [1, 2],
    'The paper example must select the first two Lie pieces from the catalogue',
  );
  assert.deepEqual(
    [...cartoon.matchAll(/data-puzzle-pair="([^"]+)"/g)].map(([, pair]) => pair),
    ['2|1,1', '1|1'],
  );
  assert.match(cartoon, /data-degree-total="5" data-degree-compatible="true"/);
  assert.match(cartoon, /data-degree-total="4" data-degree-compatible="false"/);
  assert.match(cartoon, /Reject for degree 5/);
  assert.deepEqual(
    [...cartoon.matchAll(/data-puzzle-output="([^"]+)"/g)].map(([, partition]) => partition),
    ['3,2', '2,2,1', '2,1,1,1', '1,1,1,1,1'],
  );
  assert.equal((cartoon.match(/data-puzzle-target="true"/g) ?? []).length, 1);
  assert.match(cartoon, /data-puzzle-output="3,2" data-puzzle-target="true"/);
  assert.match(cartoon, /contributes 1 to/);
  assert.match(cartoon, /1711\.04326#page=10/);
  assert.match(composition, /1711\.04326#page=13/);
  assert.ok(
    efficiencyIndex < cartoonIndex && cartoonIndex < composition.indexOf('At the level of'),
    'The cartoon must immediately follow the paragraph introducing decomposition puzzles',
  );
  assert.ok(
    composition.indexOf('data-composition-figure="baseline"') < efficiencyIndex &&
      efficiencyIndex < composition.indexOf('data-composition-loader="atlas"'),
    'The efficiency discussion must separate the static and interactive matrices',
  );
  assert.match(composition, /strictly below the diagonal/);
  assert.match(
    composition,
    /compared with the original 324\.<\/p>\s*<p>Visualizing these expanded coefficients/,
    'The block-stability paragraph must immediately follow the expanded computation',
  );
  const patternIndex = composition.indexOf('Visualizing these expanded coefficients');
  const guidesIndex = composition.indexOf('<strong>Show degree boundaries</strong>');
  assert.ok(
    patternIndex < guidesIndex && guidesIndex < composition.indexOf('data-composition-loader="atlas"'),
    'The pattern and degree-boundary guidance must introduce the interactive matrix',
  );
  assert.match(footnotes, /https:\/\/arxiv\.org\/abs\/1204\.4533/, 'The FI-modules connection needs its citation');
  assert.doesNotMatch(composition, /including\s+zeros/i);
  assert.deepEqual(
    [...composition.matchAll(/data-composition-loader="([^"]+)"/g)].map(([, name]) => name),
    ['atlas', 'puzzle', 'stability', 'download'],
    'Interactive content must load on demand',
  );
  assert.match(composition, /257,049/);
  assert.match(composition, /id="sources"/);
  assert.match(
    composition,
    /href="https:\/\/github\.com\/aminsaied\/composition_factors\/tree\/524d90f982ce447b3ddaec0f53409e31d9de5872"/,
    'The sources must reference the implementation repository',
  );
  assert.doesNotMatch(composition, /Data provenance|freshly reconstructed|Sources and reproducibility/);
  assert.match(composition, /Download the exact coefficient table/);
  assert.match(composition, /id="stability-lab"/, 'The stability anchor must exist before its figure loads');
  assert.match(
    composition,
    /<noscript>Enable JavaScript to use this interactive content\.<\/noscript>/,
    'Deferred figures need a no-JavaScript explanation',
  );
  const figureBundle = readFileSync(coefficientBundles[0], 'utf8');
  assert.doesNotMatch(figureBundle, /including\s+zeros/i);
  assert.match(figureBundle, /Each point comes from the exact coefficient table/);
  assert.match(figureBundle, /Maximum coefficient degree/);
  assert.match(figureBundle, /Show degree boundaries/);
  assert.match(figureBundle, /data-degree-start/, 'Degree boundaries must retain their degree labels');
  assert.match(figureBundle, /Boxes added to both first rows/);
  assert.ok((composition.match(/class="katex"/g) ?? []).length >= 25);
}

checkCompositionArticle();

console.log(
  `Passed ${mode} checks: navigation, role order, 7 publications, 2 public blog posts, 6 unlisted talks and PDFs, Lean diagrams, local math fonts, composition figures and exact data, and sample isolation.`,
);
