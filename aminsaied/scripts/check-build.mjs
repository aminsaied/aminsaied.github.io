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
  const introductoryMilestones = thesis.match(
    /<p>This post will focus on the first question - the formalization effort\.<\/p>\s*<p>Here are some of the key results formalized[\s\S]*?depend on\.\s+The mathematical theme is rooted in[\s\S]*?<\/p>\s*(<ul>[\s\S]*?<\/ul>)\s*<p>Formalizing these results and the background/,
  )?.[1];
  assert.ok(
    introductoryMilestones,
    'The milestone list must follow the combined results-and-stability paragraph and precede the lessons learned',
  );
  assert.equal(
    (introductoryMilestones.match(/<li\b/g) ?? []).length,
    4,
    'The introduction must retain the Whitney/PD milestone and add the new group-cohomology work',
  );
  assert.match(introductoryMilestones, /positive-rank extended Whitney homology/);
  assert.match(introductoryMilestones, /geometric identification\s+remains to be formalized/);
  assert.doesNotMatch(
    introductoryMilestones,
    /Schur-functor|standard-tableau/,
    'Detailed constructions belong in the theorem overview rather than the introduction',
  );
  for (const [id, references] of [
    ['whitney-literature', [
      'https://arxiv.org/html/1505.04196v3',
      'https://doi.org/10.1016/0097-3165(82)90017-6',
    ]],
    ['fi-literature', ['https://arxiv.org/html/1204.4533v4']],
  ]) {
    assert.match(
      introductoryMilestones,
      new RegExp(`href="#[^"]*${id}[^"]*"[^>]*data-footnote-ref`),
      `The introduction must link to its ${id} footnote`,
    );
    const citation = thesis.match(
      new RegExp(`<li\\b[^>]*\\bid="[^"]*${id}[^"]*"[^>]*>[\\s\\S]*?<\\/li>`),
    )?.[0];
    assert.ok(citation, `The ${id} footnote is missing`);
    for (const href of references) {
      assert.ok(citation.includes(`href="${href}"`), `A footnote citation is missing: ${href}`);
    }
    assert.doesNotMatch(citation, /katex-error/, 'Math in citation footnotes must parse successfully');
  }
  const formalizedResults = thesis.match(
    /<h2\b[^>]*\bid="what-has-been-formalized"[\s\S]*?(?=<h2\b|$)/,
  )?.[0];
  assert.ok(formalizedResults, 'The thesis draft needs its formalized-results section');
  assert.match(
    formalizedResults,
    /Here(?:'|&#x27;)s a quick overview of some of the main results that have been formalized\s+as part of the work so far\./,
  );
  assert.equal(
    (formalizedResults.match(/class="katex-display"/g) ?? []).length,
    12,
    'The updated theorem overview must retain its twelve displayed formulas',
  );
  assert.doesNotMatch(formalizedResults, /katex-error/, 'The theorem formulas must parse successfully');
  assert.doesNotMatch(
    formalizedResults,
    /<h3\b|Throughout this section|This overview includes accepted|normalized natural-rank form|Explicitly,|Theorem \d/,
    'The overview must use paragraph labels and omit the removed setup and expanded FI statement',
  );
  for (const label of [
    'PD-modules and representation stability.',
    'FI-modules: finite generation and stability.',
    'Spectral sequences and their invariants.',
    'Specht modules, branching and Pieri.',
    'Whitney homology and the free-Lie correspondence.',
    'Free-group cohomology and algebraic marked groups.',
  ]) {
    assert.ok(formalizedResults.includes(`<strong>${label}</strong>`), `A bold paragraph label is missing: ${label}`);
  }
  assert.match(
    formalizedResults,
    /href="#[^"]*theorem-notation[^"]*"[^>]*data-footnote-ref/,
    'The theorem overview must link to its notation footnote',
  );
  const theoremNotation = thesis.match(
    /<li\b[^>]*\bid="[^"]*theorem-notation[^"]*"[^>]*>[\s\S]*?<\/li>/,
  )?.[0];
  assert.ok(theoremNotation, 'The theorem notation footnote is missing');
  assert.match(theoremNotation, /Throughout this section[\s\S]*field of characteristic/);
  assert.match(theoremNotation, /negative ranks[\s\S]*signed-rank components/);
  assert.match(theoremNotation, /positive-rank Whitney[\s\S]*rank zero[\s\S]*augmentation/);
  assert.match(theoremNotation, /class="katex-display"/, 'Padded-label notation must render in the footnote');
  assert.doesNotMatch(theoremNotation, /katex-error/, 'Footnote formulas must parse successfully');
  assert.doesNotMatch(
    formalizedResults,
    /negative ranks|augmented homology model/,
    'The signed-rank and augmentation qualifications belong in the notation footnote',
  );
  assert.match(formalizedResults, /labelwise stability/, 'PD stability must keep its labelwise scope explicit');
  assert.match(
    formalizedResults,
    /horizontal-strip case of the Littlewood-Richardson rule/,
    'Littlewood-Richardson coverage must stay scoped to the formalized Pieri case',
  );
  for (const result of [
    'an explicit FI stability range',
    'eventual polynomial dimension',
    'eventual induced structure',
    'rational Hilbert series',
    'detecting eventual exactness',
    'the algebraic outer extension',
    'free-group degree-one cohomology as an FI-module',
    'finite generation through spectral sequences',
    'characteristic-polynomial conservation',
    'sign-conjugation isomorphism',
    'even-block sign correction',
    'graded Whitney Schur decomposition',
  ]) {
    assert.ok(formalizedResults.includes(result), `A newly recorded mathematical result is missing: ${result}`);
  }
  assert.match(formalizedResults, /finite exhaustive\s+filtration/);
  assert.match(formalizedResults, /finite-dimensional and supported in/);
  assert.match(formalizedResults, /raw rank-zero convention/);
  assert.match(formalizedResults, /sign-twisted multilinear Lie factors/);
  const spectralScope = thesis.match(
    /<li\b[^>]*\bid="[^"]*spectral-scope[^"]*"[^>]*>[\s\S]*?<\/li>/,
  )?.[0];
  assert.ok(spectralScope, 'The spectral results need their supplied-data scope footnote');
  assert.match(spectralScope, /now integrated and explained/);
  assert.match(spectralScope, /supplied data/);
  assert.match(formalizedResults, /When at least one marking is retained/);
  assert.match(formalizedResults, /no natural choice/);
  for (const href of [
    'https://arxiv.org/html/1204.4533v4',
    'https://arxiv.org/html/1505.04294v1',
    'https://doi.org/10.1007/bfb0067708',
    'https://doi.org/10.1007/978-1-4612-0979-9',
    'https://arxiv.org/html/1505.04196v3',
    'https://doi.org/10.1016/0097-3165(82)90017-6',
  ]) {
    assert.ok(formalizedResults.includes(`href="${href}"`), `A theorem reference is missing: ${href}`);
  }
  assert.doesNotMatch(
    thesis,
    /knowyourmeme\.com|mordor|Uniform bounds and the remaining conditions/,
    'The meme link and superseded FI status must remain absent',
  );
  assert.deepEqual(
    [...thesis.matchAll(/data-thesis-figure="([^"]+)"/g)].map(([, kind]) => kind),
    ['blueprint', 'textbook', 'project-board', 'metrics'],
    'The thesis figures must appear in narrative order',
  );
  for (const [kind, label] of [['blueprint', 'blueprint'], ['textbook', 'reader'], ['project-board', 'board'], ['metrics', 'metrics']]) {
    const figure = thesis.match(new RegExp(`<figure\\b[^>]*data-thesis-figure="${kind}"[\\s\\S]*?<\\/figure>`))?.[0];
    assert.ok(figure, `The ${kind} figure must render on the server`);
    assert.match(figure, /data-figure-expanded="false"/, `The ${kind} figure must initially use the article column`);
    const toggle = figure.match(new RegExp(
      `<button\\b(?=[^>]*type="button")(?=[^>]*aria-label="Expand ${label}")(?=[^>]*title="Expand ${label}")(?=[^>]*aria-expanded="false")(?=[^>]*aria-controls="([^"]+)")[^>]*><svg\\b[^>]*aria-hidden="true"[\\s\\S]*?<\\/svg><\\/button>`,
    ));
    assert.ok(toggle, `The ${kind} figure needs an accessible width toggle`);
    assert.ok(figure.includes(`id="${toggle[1]}"`), `The ${kind} width toggle must control an existing element`);
    const expandIcon = kind !== 'metrics'
      ? 'M15 3h6v6M21 3l-7 7M9 21H3v-6M3 21l7-7'
      : 'M8 5 1 12l7 7M1 12h22M16 5l7 7-7 7';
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
  assert.ok(projectBoard, 'The real project snapshot must render on the server');
  for (const role of ['🧮 Mathematical developers', '🔍 Mathematical reviewers', '✍️ Expositors and editors', '🗂️ Project managers']) {
    assert.ok(thesis.includes(`<strong>${role}</strong>`), `The ${role} persona must be clearly labeled`);
  }
  assert.match(thesis, /<h2\b[^>]*\bid="too-many-agents-spoil-the-broth"/);
  const coordinationSummary = thesis.match(
    /<figure\b[^>]*\bid="project-board-snapshot"[\s\S]*?<\/figure>\s*([\s\S]*?)(?=<h2\b[^>]*\bid="project-metrics")/,
  )?.[1];
  assert.ok(coordinationSummary, 'The coordination summary must follow the board and precede project metrics');
  assert.ok(
    [1, 2].includes((coordinationSummary.match(/<p>/g) ?? []).length),
    'The coordination summary must stay within one or two paragraphs',
  );
  assert.doesNotMatch(
    thesis,
    /id="(?:issues-as-handoffs|one-board-several-queues|following-a-release)"|story of the release below/,
    'The lengthy coordination subsections and the dangling release reference must remain absent',
  );
  assert.match(projectBoard, /Curated real project/);
  assert.match(projectBoard, /Read-only snapshot/);
  assert.match(projectBoard, /data-project-snapshot="2026-11-04T21:16:46Z"/);
  assert.match(projectBoard, /Twenty-four real issues selected from the 70-item board/);
  assert.doesNotMatch(projectBoard, /projectSummary_|Snapshot:/);
  assert.doesNotMatch(projectBoard, /fictional|mock project|acceptance checks recorded/i);
  assert.match(projectBoard, /data-project-view="all"/);
  assert.match(projectBoard, /data-project-layout="board"/);
  assert.deepEqual(
    [...projectBoard.matchAll(/data-project-column="([^"]+)"/g)].map(([, column]) => column),
    ['todo', 'in-progress', 'done'],
  );
  assert.deepEqual(
    [...projectBoard.matchAll(/data-project-issue="(\d+)"/g)].map(([, number]) => Number(number)).sort((a, b) => a - b),
    [21, 23, 24, 26, 28, 36, 38, 40, 52, 54, 56, 60, 63, 65, 69, 114, 115, 116, 117, 118, 122, 128, 130, 132],
    'All 24 real issue cards must be readable before hydration',
  );
  assert.equal((projectBoard.match(/data-project-tab="/g) ?? []).length, 8, 'The snapshot needs its saved views');
  assert.doesNotMatch(projectBoard, /type="search"|Search selected real issues/);
  for (const label of ['Reset view', 'Board', 'Table']) {
    assert.match(
      projectBoard,
      new RegExp(`<button\\b(?=[^>]*aria-label="${label}")(?=[^>]*title="${label}")[^>]*><svg\\b[^>]*aria-hidden="true"[\\s\\S]*?<\\/svg><\\/button>`),
      `${label} must use a labeled icon control`,
    );
  }
  assert.match(projectBoard, /data-label="status:review"/);
  assert.match(projectBoard, /data-label="status:blocked"/);
  assert.match(projectBoard, /aria-label="Project layout"/);
  assert.match(projectBoard, /<dialog\b[^>]*aria-labelledby=/);
  assert.match(projectBoard, /aria-haspopup="dialog"/);
  assert.match(projectBoard, /aria-live="polite"/);
  assert.match(projectBoard, /<noscript>/);
  assert.match(projectBoard, /private\s+repository/, 'The original-source access boundary must be explained');
  const metrics = thesis.match(/<figure\b[^>]*data-thesis-figure="metrics"[\s\S]*?<\/figure>/)?.[0];
  assert.ok(metrics, 'Project metrics must be readable before hydration');
  assert.match(thesis, /id="project-metrics"/);
  assert.doesNotMatch(thesis, /id="how-much-code-has-it-taken"/);
  assert.match(metrics, /data-metrics-snapshot="2026-11-17T23:08:11Z"/);
  for (const [key, count] of [['commits', 219], ['issues', 70], ['pulls', 87], ['comments', 3167], ['labels', 34]]) {
    assert.match(metrics, new RegExp(`data-metric="${key}" data-metric-value="${count}"`));
  }
  assert.deepEqual(
    [...metrics.matchAll(/data-metrics-series="([^"]+)"/g)].map(([, key]) => key),
    ['commits', 'pulls', 'issues'],
  );
  assert.match(metrics, /<input\b(?=[^>]*type="range")(?=[^>]*aria-valuetext=)/);
  assert.match(metrics, /Exact weekly counts/);
  assert.match(metrics, /<caption>Cumulative counts through each displayed date \(UTC\)<\/caption>/);
  for (const [marker, count] of [['definition', 56], ['proof', 9], ['statement', 149], ['mathlib', 6], ['unmarked', 42]]) {
    assert.equal((metrics.match(new RegExp(`data-blueprint-marker="${marker}"`, 'g')) ?? []).length, count);
  }
  assert.equal((metrics.match(/data-blueprint-kind="definition"/g) ?? []).length, 81);
  assert.equal((metrics.match(/data-blueprint-kind="result"/g) ?? []).length, 181);
  assert.match(metrics, /156,106/);
  assert.match(metrics, /172,814/);
  assert.match(metrics, /107db17/);
  assert.match(metrics, /revision /);
  assert.match(metrics, /Groups &amp; cohomology/);
  assert.doesNotMatch(metrics, /Includes uncommitted work|working source; base commit/);
  assert.match(metrics, /Label creation dates are unavailable/);
  assert.match(metrics, /the interactive\s+board above shows 24 selected issues/);
  assert.doesNotMatch(
    thesis,
    /a-four-element-example|A four-element example|data-interval-|what-i-am-formalizing|path-to-formalize/,
    'The removed sections and their table-of-contents entries must stay absent',
  );
  const blueprintOpening = thesis.match(
    /<h2\b[^>]*\bid="blueprints-and-textbooks"[^>]*>[\s\S]*?<\/h2>\s*<p>([\s\S]*?)<\/p>/,
  )?.[1];
  assert.ok(blueprintOpening, 'Blueprints and textbooks needs an opening paragraph');
  assert.match(blueprintOpening, /156,000[\s\S]*491 modules/, 'The updated code summary must open the blueprint section');
  assert.match(blueprintOpening, /Much of\s+this is prerequisite work/);
  const remainingWork = thesis.match(
    /<h2\b[^>]*\bid="what-remains"[\s\S]*?(?=<h2\b|$)/,
  )?.[0];
  assert.ok(remainingWork, 'The article must explain the remaining formalization work');
  assert.match(remainingWork, /cohomology of groups of homotopy equivalences of\s+graphs/);
  assert.match(remainingWork, /content#page=66"/, 'The graph-group application must link to its thesis chapter');
  assert.doesNotMatch(remainingWork, /Gamma application/);
  assert.match(remainingWork, /graded Schur decomposition is now available/);
  assert.match(remainingWork, /proving convergence/);
  assert.match(remainingWork, /algebraic marked groups with graph-homotopy classes/);
  assert.match(thesis, /href="https:\/\/aminsaied\.github\.io\/thesis-lean\/publication\.json"/);
  const resources = thesis.match(
    /<h2\b[^>]*\bid="resources"[\s\S]*?(?=<section\b|$)/,
  )?.[0];
  assert.ok(resources, 'The article needs a Resources section');
  for (const href of [
    '/blog/lean-formal-proofs',
    'https://ecommons.cornell.edu/server/api/core/bitstreams/c749bfe3-9841-4770-988b-96aff34fa987/content',
    'https://aminsaied.github.io/thesis-lean/',
    'https://aminsaied.github.io/thesis-lean/blueprint/dep_graph_document.html',
  ]) {
    assert.ok(resources.includes(`href="${href}"`), `A resource link is missing: ${href}`);
  }
  assert.match(
    thesis,
    /data-footnote-ref/,
    'The project snapshot footnote must remain available',
  );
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
