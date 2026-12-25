export const projectSnapshot = {
  repository: 'aminsaied/thesis-lean',
  capturedAt: '2026-11-04T21:16:46Z',
  totalItems: 70,
};

export const workflowStates = {
  ready: {label: 'Ready'},
  blocked: {label: 'Blocked'},
  'in-progress': {label: 'In progress'},
  review: {label: 'In review'},
  done: {label: 'Completed'},
};

export const boardColumns = [
  {id: 'todo', label: 'Todo', description: 'Recorded project Status: Todo'},
  {id: 'in-progress', label: 'In Progress', description: 'Recorded project Status: In Progress'},
  {id: 'done', label: 'Done', description: 'Recorded project Status: Done'},
];

// Metadata is copied from GitHub. Scope, criteria, and handoffs are edited summaries.
// relatedTo records thread references, not native GitHub dependency edges.
export const projectIssues = [
  {
    id: 21,
    title: '[Coordination] Launch and supervise the issue-driven thesis agent team',
    url: 'https://github.com/aminsaied/thesis-lean/issues/21',
    state: 'OPEN', stateReason: null, projectStatus: 'In Progress',
    updatedAt: '2026-11-04T20:23:56Z',
    labels: ['status:in-progress', 'area:operations', 'agent:pm', 'topic:project', 'type:coordination'],
    summary: 'The shared coordination thread connects mathematical development, exposition, independent review, integration, and publication decisions.',
    handoff: 'Reviewed FI source passed to a separate root-integration review.',
    scope: 'Dispatch bounded work, record ownership and evidence, and keep the next handoff explicit.',
    criteria: [
      'Give each worker a source boundary and a concrete delivery or blocker checkpoint.',
      'Tie review and integration decisions to an exact source version.',
      'Keep mathematical acceptance, integration, and publication permissions separately recorded.',
    ],
    relatedTo: [26, 28, 52, 56, 122],
    history: [
      {
        date: '2026-09-07T21:08:59Z', heading: 'First coordinated wave',
        text: 'The supervisor recorded a common recovered baseline and separate mathematical, editorial, and reporting assignments. Worker changes targeted the shared operating-plan branch.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/21#issuecomment-5575652236',
      },
      {
        date: '2026-11-04T19:53:47Z', heading: 'Source review hands over to integration',
        text: 'Independent review accepted the named FI source packet. Root integration became a separate next step, while a second author received another bounded mathematical assignment.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/21#issuecomment-6640586308',
      },
      {
        date: '2026-11-04T20:23:56Z', heading: 'Integration has its own gate',
        text: 'A three-import root change was frozen for independent review, with root and direct textbook-consumer evidence. Full rendering and publication remained outside that acceptance. This later handoff is newer than the article\'s November 3 mathematical snapshot.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/21#issuecomment-6641225374',
      },
    ],
  },
  {
    id: 23,
    title: '[Workflow] Add agent profiles, local isolation and issue/reporting guides',
    url: 'https://github.com/aminsaied/thesis-lean/issues/23',
    state: 'OPEN', stateReason: null, projectStatus: 'In Progress',
    updatedAt: '2026-09-07T22:10:39Z',
    labels: ['status:review', 'area:operations', 'agent:pm', 'topic:project', 'type:tooling'],
    summary: 'Role profiles, issue templates, reporting conventions, and ownership rules give the agents a shared way to work.',
    handoff: 'Workflow tools delivered; worker startup remained distinct from completed work.',
    scope: 'Agent profiles, operating guides, templates, and local isolation helpers, with inherited mathematical and textbook repairs tracked separately.',
    criteria: [
      'Define the development, editorial, project-management, and supervision roles.',
      'Document source ownership, dependencies, reporting, and human approval boundaries.',
      'Exercise the isolation helpers and preserve failures from shared build commands.',
    ],
    relatedTo: [21, 26],
    history: [
      {
        date: '2026-09-07T21:09:00Z', heading: 'Shared operating tools delivered',
        text: 'The workflow draft delivered four role profiles, issue and PR templates, a reporting schema, and environment helpers. The inherited PD chapter failure stayed with its own repair task.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/23#issuecomment-5575652361',
      },
      {
        date: '2026-09-07T21:11:06Z', heading: 'Startup is recorded separately',
        text: 'The next handoff recorded the first workers and supervisor starting, with a bounded checkpoint schedule. It explicitly left their completion and mathematical results unclaimed.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/23#issuecomment-5575667297',
      },
    ],
  },
  {
    id: 24,
    title: '[Math] Validate and integrate the fixed-rank contraction formula',
    url: 'https://github.com/aminsaied/thesis-lean/issues/24',
    state: 'CLOSED', stateReason: 'COMPLETED', projectStatus: 'Done',
    updatedAt: '2026-10-07T23:33:28Z',
    labels: ['area:formalization', 'agent:phd', 'topic:pd', 'type:review'],
    summary: 'Review the recovered fixed-rank contraction construction, its quotient, and its action conventions against the original PD argument.',
    handoff: 'Accepted contraction deliverable integrated; bounded task closed.',
    scope: 'The contraction module and its existing root import, with textbook edits and numerical representation-stability inputs outside the assignment.',
    criteria: [
      'Check the contraction isomorphism and exact kernel over commutative rings.',
      'Make the inverse/right-action convention and zero-rank cases explicit.',
      'Build the actual module and root, then hand the accepted result to editorial and planning work.',
    ],
    relatedTo: [21, 23],
    history: [
      {
        date: '2026-09-07T21:12:02Z', heading: 'A precise mathematical review claim',
        text: 'The developer claimed the contraction module and its root import, naming the quotient, inverse-action convention, and zero-boundary checks. The first checkpoint was a direct build and inspection of the recovered draft.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/24#issuecomment-5575673889',
      },
      {
        date: '2026-10-07T23:31:46Z', heading: 'Accepted result integrated',
        text: 'The accepted deliverable was recorded as integrated on main through PR 143. The issue closed for that bounded result, with broader work tracked separately.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/24#issuecomment-6048964073',
      },
    ],
  },
  {
    id: 26,
    title: '[Textbook] Repair PD chapter boundary and teach fixed-rank reduction with an example',
    url: 'https://github.com/aminsaied/thesis-lean/issues/26',
    state: 'OPEN', stateReason: null, projectStatus: 'In Progress',
    updatedAt: '2026-09-09T22:36:38Z',
    labels: ['status:review', 'area:textbook', 'agent:editor', 'topic:pd', 'type:editorial'],
    summary: 'The PD chapter needed its own import boundary repaired and a worked explanation of fixed-rank reduction.',
    handoff: 'Editorial review moved to small, source-faithful reading units.',
    scope: 'The PD textbook chapter and explicitly agreed chapter-specific assets; mathematical source changes require their own handoff.',
    criteria: [
      'Repair the chapter-local import mismatch while preserving the checked contraction mathematics.',
      'Teach complements and rank preservation through a small worked example.',
      'Compare with thesis Chapter 5 and inspect the actual rendered reading experience.',
    ],
    relatedTo: [21, 122],
    history: [
      {
        date: '2026-09-07T21:11:56Z', heading: 'Editor claims a bounded chapter repair',
        text: 'The editor recorded the PD chapter as its writing scope. The separate mathematical review and shared files remained outside that claim.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/26#issuecomment-5575673169',
      },
      {
        date: '2026-09-09T22:01:55Z', heading: 'A stronger editorial contract',
        text: 'The next review was required to preserve the original thesis wording, content, and flow, and inspect rendered formulas, figures, links, and page lengths. Independent acceptance was tracked in issue 122.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/26#issuecomment-5609347579',
      },
      {
        date: '2026-09-09T22:36:38Z', heading: 'Smaller releases, the same review standard',
        text: 'The author requested more frequent releases of coherent reading units. Each review would return a precise acceptance or revision list; the old chapter-writing claim stayed released.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/26#issuecomment-5609679198',
      },
    ],
  },
  {
    id: 28,
    title: '[Dependency] Supply concrete representation-theoretic inputs for numerical PD stability',
    url: 'https://github.com/aminsaied/thesis-lean/issues/28',
    state: 'OPEN', stateReason: null, projectStatus: 'Todo',
    updatedAt: '2026-11-02T01:20:26Z',
    labels: ['status:blocked', 'area:formalization', 'agent:pm', 'topic:fi', 'topic:pd', 'topic:representation-theory', 'type:planning'],
    summary: 'A broad prerequisite milestone tracks the representation-theoretic inputs needed to turn abstract PD comparisons into numerical stability statements.',
    handoff: 'Natural-rank PD integrated; the broader planning gate stayed open.',
    scope: 'Track concrete prerequisites and their accepted boundaries across the FI, PD, and representation-theory work.',
    criteria: [
      'Identify which representation-theoretic inputs have concrete, independently accepted implementations.',
      'Distinguish natural-rank results from extensions requiring additional signed-diagonal hypotheses.',
      'Record the remaining FI structure and uniform-bound questions without closing the broader milestone early.',
    ],
    relatedTo: [21],
    history: [
      {
        date: '2026-09-07T22:50:45Z', heading: 'A milestone with a planning owner',
        text: 'The technical lead retained this issue as the blocked classical-prerequisite milestone. Individual developer assignments would carry their own narrower deliverables.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/28#issuecomment-5576376614',
      },
      {
        date: '2026-11-02T01:08:20Z', heading: 'A concrete input is accepted',
        text: 'The thread recorded independent source acceptance of the PD irreducible-decomposition interpretation, following the accepted Hom and contraction comparisons.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/28#issuecomment-6566658029',
      },
      {
        date: '2026-11-02T01:20:26Z', heading: 'Progress inside an open milestone',
        text: 'The natural-rank decomposition and multiplicity result was integrated with its textbook and blueprint. The note explicitly retained blocked/Todo for the broader gate and recorded the remaining integer-rank and FI boundaries at that date.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/28#issuecomment-6566808705',
      },
    ],
  },
  {
    id: 36,
    title: '[Tech lead] Own the global mathematical plan and next ready task queue',
    url: 'https://github.com/aminsaied/thesis-lean/issues/36',
    state: 'OPEN', stateReason: null, projectStatus: 'In Progress',
    updatedAt: '2026-10-30T21:07:18Z',
    labels: ['status:review', 'area:formalization', 'agent:pm', 'topic:project', 'type:planning'],
    summary: 'A mathematical planning thread maps the thesis goals to available APIs, missing dependencies, and a queue of bounded assignments.',
    handoff: 'A polynomial-support task entered the queue with its dependency boundary explicit.',
    scope: 'The global mathematical plan and task selection, with source editing and execution ownership assigned separately.',
    criteria: [
      'Cover FI, PD, Gamma, Schur, and Whitney goals using the thesis and blueprint.',
      'Distinguish recovered, reviewed, integrated, and still-missing evidence.',
      'Give each next task a mathematical rationale, prerequisites, and a concrete checkpoint.',
    ],
    relatedTo: [21],
    history: [
      {
        date: '2026-09-07T22:37:49Z', heading: 'Planning gets a bounded owner',
        text: 'The initial lead owned the technical plan and mathematical decisions. Developers would report blockers and handoffs there, while the supervisor retained execution and source-ownership decisions.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/36#issuecomment-5576281097',
      },
      {
        date: '2026-10-30T21:07:18Z', heading: 'A ready supporting task is selected',
        text: 'The next assignment covered symmetric-power assembly invariance, weighted homogeneity, and off-degree vanishing using available polynomial inputs. The note kept the complete Schur/puzzle theorem outside that supporting task.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/36#issuecomment-6533475296',
      },
    ],
  },
  {
    id: 38,
    title: '[Math] Characterize bounded FI finite generation using H0 and finite low values',
    url: 'https://github.com/aminsaied/thesis-lean/issues/38',
    state: 'CLOSED', stateReason: 'COMPLETED', projectStatus: 'Done',
    updatedAt: '2026-10-07T23:33:34Z',
    labels: ['area:formalization', 'agent:phd', 'topic:fi', 'type:formalization'],
    summary: 'A bounded FI-generation criterion connects finite low-degree values with vanishing of the zeroth-homology functor above the generation degree.',
    handoff: 'Accepted generator criterion integrated; broader stability work remains separate.',
    scope: 'One new FI proof module. Root exposure and the full representation-stability equivalence have separate boundaries.',
    criteria: [
      'Prove both directions over arbitrary rings using the existing FI constructions.',
      'Retain the finite low-value hypothesis required by a finite free cover.',
      'Supply exact declarations and a source handoff before separate root integration.',
    ],
    relatedTo: [21, 36],
    history: [
      {
        date: '2026-09-07T23:10:19Z', heading: 'A single-file assignment',
        text: 'The supervisor authorized one new proof module and required the developer to record a fresh claim before editing. Mathematical questions went to the lead; root imports remained a separate integration step.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/38#issuecomment-5576525669',
      },
      {
        date: '2026-10-07T23:31:57Z', heading: 'Bounded theorem completed',
        text: 'The accepted deliverable was integrated on main through PR 145 and the issue closed. Its completion did not close the broader FI stability program.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/38#issuecomment-6048966269',
      },
    ],
  },
  {
    id: 40,
    title: '[Math] Prove inner-conjugation invariance of cohomology with trivial coefficients',
    url: 'https://github.com/aminsaied/thesis-lean/issues/40',
    state: 'CLOSED', stateReason: 'COMPLETED', projectStatus: 'Done',
    updatedAt: '2026-10-07T23:33:32Z',
    labels: ['area:formalization', 'agent:phd', 'topic:gamma', 'type:formalization'],
    summary: 'Inner-conjugation invariance supplies a choice-independence lemma for the eventual Gamma marking construction.',
    handoff: 'The accepted cohomology lemma is integrated; concrete Gamma geometry remains separate.',
    scope: 'Actual group-cohomology pullbacks with trivial coefficients, in all degrees, without claiming the concrete graph model or Gamma finite generation.',
    criteria: [
      'Prove invariance using the actual cochain maps and an explicit homotopy or resolution comparison.',
      'Keep the trivial-coefficient identification and pullback variance explicit.',
      'Deduce equality for conjugate homomorphisms and check degree zero.',
    ],
    relatedTo: [21, 36],
    history: [
      {
        date: '2026-09-08T00:34:08Z', heading: 'An independent mathematical task',
        text: 'The lead selected the existing cohomology problem to address Gamma choice independence. The note separated mathematical selection from the later source claim and kept geometric and spectral-sequence work outside this task.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/40#issuecomment-5577252275',
      },
      {
        date: '2026-10-07T23:31:53Z', heading: 'Accepted lemma integrated',
        text: 'The accepted deliverable was integrated on main through PR 144. The bounded issue closed while the broader application remained separately tracked.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/40#issuecomment-6048965452',
      },
    ],
  },
  {
    id: 52,
    title: '[Rep] Prove the same-shape column antisymmetrizer line-image theorem',
    url: 'https://github.com/aminsaied/thesis-lean/issues/52',
    state: 'CLOSED', stateReason: 'COMPLETED', projectStatus: 'Done',
    updatedAt: '2026-10-07T23:33:43Z',
    labels: ['area:formalization', 'agent:phd', 'topic:representation-theory', 'type:formalization'],
    summary: 'Construct the same-shape column antisymmetrizer and prove that its image lies in the distinguished polytabloid line.',
    handoff: 'Independently reviewed source integrated; bounded issue closed.',
    scope: 'Two new proof modules. Shared root imports were reserved for the separate integration task.',
    criteria: [
      'Prove the stated line-image result with the coefficient and characteristic hypotheses explicit.',
      'Check the delivered declarations, axiom dependencies, and relevant edge cases.',
      'Release source ownership and obtain independent review of the exact delivery.',
    ],
    relatedTo: [63, 21],
    history: [
      {
        date: '2026-09-08T02:43:38Z', heading: 'Exclusive source claim',
        text: 'The developer claimed exactly two new proof files and left the shared root read-only. This made the later integration boundary explicit before authoring began.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/52#issuecomment-5578310282',
      },
      {
        date: '2026-09-08T03:12:07Z', heading: 'Delivery and release',
        text: 'PR 58 delivered 566 added lines at a named revision, with theorem boundaries, compilation, axiom checks, and edge-case evidence. The author explicitly released the files for review.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/52#issuecomment-5578531540',
      },
      {
        date: '2026-09-08T03:42:57Z', heading: 'Independent mathematical review',
        text: 'A separate full-source review accepted that exact revision. Public-root exposure then proceeded through issue 63, preserving the reviewed proof contents.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/52#issuecomment-5578799415',
      },
      {
        date: '2026-10-07T23:32:17Z', heading: 'Bounded task closed',
        text: 'The closure records the accepted deliverable as integrated on main through PR 149. Broader representation-theory follow-ups remained separately tracked.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/52#issuecomment-6048970109',
      },
    ],
  },
  {
    id: 54,
    title: '[Agents] Activate independent Lean code-quality and integration gate',
    url: 'https://github.com/aminsaied/thesis-lean/issues/54',
    state: 'CLOSED', stateReason: 'COMPLETED', projectStatus: 'Done',
    updatedAt: '2026-11-01T17:19:38Z',
    labels: ['area:operations', 'agent:pm', 'topic:project', 'type:tooling'],
    summary: 'An independent code-quality gate reviews reuse, API compatibility, conventions, and integration alongside mathematical acceptance.',
    handoff: 'The activated gate and its reviewed contribution reached main with passing CI.',
    scope: 'Review policy, role configuration, and the explicitly assigned accumulated contribution; publication remains its own checkpoint.',
    criteria: [
      'Keep independent source review separate from implementation ownership.',
      'Record findings, their dispositions, exact source versions, and validation limits.',
      'Renew acceptance after material changes and distinguish local builds from hosted CI.',
    ],
    relatedTo: [21, 36, 69],
    history: [
      {
        date: '2026-09-08T01:55:28Z', heading: 'An advisory role starts in standby',
        text: 'The first configuration draft introduced the quality-review profile and routing guides. It explicitly remained in standby, with no active reviewer or mandatory sign-off implied by the setup.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/54#issuecomment-5577918908',
      },
      {
        date: '2026-11-01T17:19:37Z', heading: 'The activated gate is integrated',
        text: 'The later closure recorded independently accepted configuration and reviewed source on remote main, resolved findings, a successful local build, and passing hosted CI. Website publication remained a separate checkpoint.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/54#issuecomment-6561274819',
      },
    ],
  },
  {
    id: 56,
    title: '[Publication] Ship the next reviewed public textbook update as early as possible',
    url: 'https://github.com/aminsaied/thesis-lean/issues/56',
    state: 'CLOSED', stateReason: 'COMPLETED', projectStatus: 'Done',
    updatedAt: '2026-09-09T11:23:18Z',
    labels: ['area:textbook', 'area:operations', 'agent:pm', 'topic:project', 'type:coordination'],
    summary: 'A release thread brings together reviewed textbook material, a figure correction, explicit publication permission, and verification of the deployed pages.',
    handoff: 'Published after figure correction and a deployment-disk repair.',
    scope: 'A reviewed textbook release candidate and its deployment; publication required separate author approval.',
    criteria: [
      'Assemble a reviewed candidate with its accepted source and remaining release gates recorded.',
      'Resolve the puzzle-figure discrepancy against the original thesis.',
      'Obtain publication permission and compare the actual live pages with the accepted candidate.',
    ],
    relatedTo: [65, 21],
    history: [
      {
        date: '2026-09-08T07:52:05Z', heading: 'Review finds a degree mismatch',
        text: 'The candidate combined PD material and restored thesis prose. Review found that the puzzle diagram gave degree 9 for a degree-10 target, opening the focused correction in issue 65.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/56#issuecomment-5581337587',
      },
      {
        date: '2026-09-08T08:41:55Z', heading: 'Corrected candidate',
        text: 'The original thesis matching was restored in the figure and its provenance note. Accepted prose and mathematical proofs were preserved.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/56#issuecomment-5581969675',
      },
      {
        date: '2026-09-09T04:42:36Z', heading: 'Author approves publication',
        text: 'The thread recorded the author\'s separate publication approval and the release execution steps for the reviewed candidate.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/56#issuecomment-5595923879',
      },
      {
        date: '2026-09-09T08:05:24Z', heading: 'Deployment fails',
        text: 'The hosted runner exhausted its disk while generating the Lean API. The public site still served the old version; the failed deployment remained an explicit release blocker.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/56#issuecomment-5598420389',
      },
      {
        date: '2026-09-09T08:15:22Z', heading: 'Workflow-only recovery',
        text: 'PR 96 repaired the build workflow after the normal build checks passed, and a replacement Pages build started. The accepted textbook source stayed unchanged.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/56#issuecomment-5598602727',
      },
      {
        date: '2026-09-09T11:23:10Z', heading: 'Live publication verified',
        text: 'Deployment succeeded. The live pages, corrected puzzle figure, and links were compared with the accepted candidate before the release issue closed.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/56#issuecomment-5601024015',
      },
    ],
  },
  {
    id: 60,
    title: '[Editorial] Restore the introduction from the author’s original thesis wording',
    url: 'https://github.com/aminsaied/thesis-lean/issues/60',
    state: 'CLOSED', stateReason: 'COMPLETED', projectStatus: 'Done',
    updatedAt: '2026-09-09T11:23:20Z',
    labels: ['area:textbook', 'agent:editor', 'topic:project', 'type:editorial'],
    summary: 'An editorial task restores the original thesis introduction and its scholarly voice in the public textbook.',
    handoff: 'Source-faithful introduction published with the reviewed textbook release.',
    scope: 'The landing-page opening and introduction chapter, preserving unrelated chapters and mathematical proofs.',
    criteria: [
      'Read the original thesis and preserve its wording, structure, and mathematical exposition.',
      'Record necessary corrections or departures for author review.',
      'Inspect the rendered introduction and hand off a precise publication candidate.',
    ],
    relatedTo: [56],
    history: [
      {
        date: '2026-09-08T04:52:07Z', heading: 'Author feedback becomes a scoped task',
        text: 'The author requested restoration of the actual thesis introduction. The editor received a separate two-file assignment, with source comparison and a rendered review before the publication handoff.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/60#issuecomment-5579440708',
      },
      {
        date: '2026-09-09T11:23:14Z', heading: 'The restored introduction is live',
        text: 'The successful release verified the live introduction and PD text against the approved candidate. A deployment-only repair had cleared the earlier disk-space failure without changing the accepted prose or proofs.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/60#issuecomment-5601024789',
      },
    ],
  },
  {
    id: 63,
    title: '[Integration] Root-expose the reviewed column antisymmetrizer from PR #58',
    url: 'https://github.com/aminsaied/thesis-lean/issues/63',
    state: 'CLOSED', stateReason: 'COMPLETED', projectStatus: 'Done',
    updatedAt: '2026-10-07T23:33:45Z',
    labels: ['area:formalization', 'agent:phd', 'topic:representation-theory', 'type:integration'],
    summary: 'Expose the independently reviewed column-antisymmetrizer result through the library root while preserving its accepted proof source.',
    handoff: 'Root/API integration recorded; bounded issue closed.',
    scope: 'Two imports in the shared library root. The accepted proof modules stayed unchanged.',
    criteria: [
      'Consume the accepted source from issue 52 without reopening its proof ownership.',
      'Verify root compilation and public API reachability.',
      'Report inherited CI failures separately from the evidence for the root change.',
    ],
    relatedTo: [52, 21],
    history: [
      {
        date: '2026-09-08T06:40:16Z', heading: 'Root-only claim',
        text: 'The integrator claimed a separate root-only change after the proof delivery and review. The source delta was limited to two imports.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/63#issuecomment-5580473193',
      },
      {
        date: '2026-09-08T07:39:56Z', heading: 'Evidence with an explicit limitation',
        text: 'Root compilation and API reachability passed. Full CI still failed at an inherited textbook boundary, which the handoff recorded explicitly before releasing ownership.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/63#issuecomment-5581190896',
      },
      {
        date: '2026-09-15T09:21:07Z', heading: 'Main integration',
        text: 'PR 149 landed the source-equivalent reviewed delivery and its root exposure on main, with the integration and source handoff recorded together.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/63#issuecomment-5677800019',
      },
      {
        date: '2026-10-07T23:32:19Z', heading: 'Integration task closed',
        text: 'The issue was closed as completed after recording the accepted deliverable on main. Broader follow-up work retained its own issues.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/63#issuecomment-6048970664',
      },
    ],
  },
  {
    id: 65,
    title: 'Restore the original puzzle-figure matching and fix its degree mismatch',
    url: 'https://github.com/aminsaied/thesis-lean/issues/65',
    state: 'CLOSED', stateReason: 'COMPLETED', projectStatus: 'Done',
    updatedAt: '2026-09-09T11:23:20Z',
    labels: ['area:textbook', 'agent:editor', 'topic:schur', 'type:bug'],
    summary: 'A diagram correction restores the crossed matching from the original thesis, bringing the displayed total degree back to 10.',
    handoff: 'Corrected figure included in the verified textbook release.',
    scope: 'The puzzle SVG and its provenance note; accepted prose and proof files were preserved.',
    criteria: [
      'Match the original thesis figure and check the resulting total degree.',
      'Keep the repair confined to the two agreed assets.',
      'Pass the corrected candidate to the publication thread for release verification.',
    ],
    relatedTo: [56],
    history: [
      {
        date: '2026-09-08T08:03:51Z', heading: 'Two-asset claim',
        text: 'The repair was scoped to the puzzle figure and its source note. It preserved the accepted prose and proofs while following the original thesis matching.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/65#issuecomment-5581482709',
      },
      {
        date: '2026-09-08T08:41:19Z', heading: 'Private corrected candidate',
        text: 'A named source revision and draft PR 67 recorded the corrected figure. Publication remained with the separate release process in issue 56.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/65#issuecomment-5581962207',
      },
      {
        date: '2026-09-09T11:23:16Z', heading: 'Published correction',
        text: 'The successful release included the restored matching. Verification of the live textbook completed the figure-repair handoff.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/65#issuecomment-5601025168',
      },
    ],
  },
  {
    id: 69,
    title: 'Keep supervision advancing the thesis across completed batches and publication gates',
    url: 'https://github.com/aminsaied/thesis-lean/issues/69',
    state: 'OPEN', stateReason: null, projectStatus: 'In Progress',
    updatedAt: '2026-11-01T20:53:18Z',
    labels: ['status:in-progress', 'area:operations', 'agent:pm', 'topic:project', 'type:coordination'],
    summary: 'A continuing supervision thread carries the overall thesis objective across individual proof batches, reviews, and releases.',
    handoff: 'One release verified live; newer accepted work and the full thesis remain active.',
    scope: 'Successive bounded assignments and handoffs under the current author mandate, preserving existing ownership and mathematical boundaries.',
    criteria: [
      'Keep completed batches distinct from completion of the full thesis.',
      'Reconcile existing work and ownership before assigning the next task.',
      'Report reviewed, integrated, and published results with their actual remaining gates.',
    ],
    relatedTo: [21],
    history: [
      {
        date: '2026-09-08T23:34:34Z', heading: 'Continuation rules get their own scope',
        text: 'A workflow-only claim clarified when an individual assignment ends and when project supervision should continue. Existing mathematical ownership and human approval boundaries were preserved.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/69#issuecomment-5593375076',
      },
      {
        date: '2026-11-01T20:53:18Z', heading: 'A publication milestone inside ongoing work',
        text: 'A live textbook release was verified against the accepted render, including its pages, links, and figures. Newer accepted mathematics was still queued, and the full thesis objective remained active.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/69#issuecomment-6563735741',
      },
    ],
  },
  {
    id: 114,
    title: '[Textbook] Deliver source-faithful chapters with supervised readiness and editorial review',
    url: 'https://github.com/aminsaied/thesis-lean/issues/114',
    state: 'OPEN', stateReason: null, projectStatus: 'In Progress',
    updatedAt: '2026-10-30T21:59:44Z',
    labels: ['status:in-progress', 'area:textbook', 'area:operations', 'agent:pm', 'topic:project', 'type:coordination'],
    summary: 'The textbook program coordinates chapter readiness, source-faithful writing, book engineering, and independent editorial review.',
    handoff: 'A bounded Schur reading slice is review-ready; whole-book acceptance stays open.',
    scope: 'Chapter and named-slice readiness decisions, with one writer per chapter and explicit ownership of shared presentation files.',
    criteria: [
      'Map each chapter or slice to its source, supporting Lean APIs, and remaining gaps.',
      'Preserve the original exposition and inspect the rendered reading experience.',
      'Track partial acceptance and live publication independently of whole-chapter completion.',
    ],
    relatedTo: [21, 118, 122],
    history: [
      {
        date: '2026-09-09T22:01:55Z', heading: 'Policy hands over to chapter planning',
        text: 'The role and policy handoff was complete. The supervisor still needed to make actual chapter-readiness and dispatch decisions; the setup alone did not establish active work or readiness.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/114#issuecomment-5609347390',
      },
      {
        date: '2026-10-30T21:59:44Z', heading: 'A small reading unit reaches review',
        text: 'A Schur foundations and assembly slice became locally review-ready with mathematical and source/readability acceptances. Its workers released ownership; whole-chapter acceptance and publication remained unclaimed.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/114#issuecomment-6534397572',
      },
    ],
  },
  {
    id: 115,
    title: '[Exposition] Source-faithful FI and FB foundations',
    url: 'https://github.com/aminsaied/thesis-lean/issues/115',
    state: 'OPEN', stateReason: null, projectStatus: 'Todo',
    updatedAt: '2026-09-15T02:25:06Z',
    labels: ['status:blocked', 'area:textbook', 'agent:editor', 'topic:fi', 'type:editorial'],
    summary: 'The FI/FB chapter follows the thesis\'s definitions, free modules, and induction arguments. Individual reading units can be accepted while the broader chapter stays open.',
    handoff: 'Induction subsection landed; whole-chapter acceptance stayed open.',
    scope: 'Source-faithful exposition of thesis Chapter 2 in the FI textbook chapter.',
    criteria: [
      'Map the original thesis passages to the chapter, including any omissions and deliberate departures.',
      'Keep checked declarations, informal arguments, and added examples clearly identified.',
      'Obtain independent source-fidelity and rendered-reader acceptance for each named delivery.',
    ],
    relatedTo: [122, 116],
    history: [
      {
        date: '2026-09-11T09:56:07Z', heading: 'Named subsection delivered',
        text: 'The expositor delivered the bounded induction refinement in PR 138 and released its source and validation ownership.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/115#issuecomment-5632741847',
      },
      {
        date: '2026-09-11T10:21:48Z', heading: 'Independent reader accepts the subsection',
        text: 'Review accepted the FI-only addition, including the original Proposition 2.3.15 display and proof, source fidelity, and new rendered-reader evidence. The broader chapter issue remained open.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/115#issuecomment-5633020485',
      },
      {
        date: '2026-09-15T02:25:06Z', heading: 'Landed work inside a blocked chapter',
        text: 'The accepted subsection landed and passed post-integration verification. At this checkpoint, the remaining chapter scope was held for a later readiness and ownership grant, so the issue returned to blocked/Todo. The accepted subsection stayed accepted.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/115#issuecomment-5673730201',
      },
    ],
  },
  {
    id: 116,
    title: '[Exposition] Source-faithful Representation stability and finite generation',
    url: 'https://github.com/aminsaied/thesis-lean/issues/116',
    state: 'OPEN', stateReason: null, projectStatus: 'Todo',
    updatedAt: '2026-09-15T02:49:13Z',
    labels: ['status:blocked', 'area:textbook', 'agent:editor', 'topic:fi', 'topic:representation-theory', 'type:editorial'],
    summary: 'This chapter-level issue covers finite generation, stability type, weight, and representation stability, with a separately delivered weight-closure reading unit.',
    handoff: 'Weight-closure unit landed; remaining chapter scope stayed held.',
    scope: 'The representation-stability textbook chapter, using the original Chapter 2 argument and voice.',
    criteria: [
      'Preserve the source argument and explicitly document changes and deferred passages.',
      'Explain weight closure with a readable mathematical argument and an honest formalization boundary.',
      'Review actual rendered pages and keep subsection acceptance separate from chapter completion.',
    ],
    relatedTo: [115, 122],
    history: [
      {
        date: '2026-09-11T11:53:07Z', heading: 'Weight-closure unit delivered',
        text: 'The author delivered a source-faithful unit in PR 139, then released its writing and validation scope to review.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/116#issuecomment-5634025417',
      },
      {
        date: '2026-09-11T12:11:33Z', heading: 'Independent editorial acceptance',
        text: 'Review accepted the original-source fidelity, augmentation-kernel explanation, informal/formal boundary, and two affected rendered pages. An earlier failed build receipt was retained alongside the later evidence.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/116#issuecomment-5634252136',
      },
      {
        date: '2026-09-15T02:49:12Z', heading: 'Subsection integration, broader hold',
        text: 'The accepted unit landed with Lean, documentation, and blueprint checks passing. The wider chapter contract still required separate coverage and reader acceptance, and the checkpoint retained blocked/Todo for that remaining scope.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/116#issuecomment-5673916933',
      },
    ],
  },
  {
    id: 117,
    title: '[Exposition] Source-faithful Gamma cohomology',
    url: 'https://github.com/aminsaied/thesis-lean/issues/117',
    state: 'OPEN', stateReason: null, projectStatus: 'In Progress',
    updatedAt: '2026-11-01T19:32:47Z',
    labels: ['status:in-progress', 'area:textbook', 'agent:editor', 'topic:fi', 'topic:gamma', 'type:editorial'],
    summary: 'The Gamma chapter connects the original geometric explanation with checked marking-functoriality and cohomology-descent constructions.',
    handoff: 'A reviewed reading slice is integrated; geometry and whole-chapter completion remain open.',
    scope: 'A named Chapter 3 reading slice, with separately recorded integration paths and explicit remaining geometric boundaries.',
    criteria: [
      'Preserve the source argument and record the precise thesis pages being adapted.',
      'Explain the actual cohomology construction and its checked examples.',
      'Keep concrete graph groups, spectral-sequence work, and the main theorem visibly separate from partial acceptance.',
    ],
    relatedTo: [114],
    history: [
      {
        date: '2026-11-01T18:52:11Z', heading: 'A named reading slice is released',
        text: 'The supervisor released marking functoriality and cohomology descent for a narrow update. The original geometric motivation stayed in place, with explicit boundaries for the unproved graph model and main theorem.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/117#issuecomment-6562352775',
      },
      {
        date: '2026-11-01T19:32:47Z', heading: 'Partial acceptance, broader issue still open',
        text: 'Independent mathematical/API and source-editorial reviews accepted the slice, which reached remote main. Publication verification was still pending at this handoff, and the broader chapter remained open and in progress.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/117#issuecomment-6562819352',
      },
    ],
  },
  {
    id: 118,
    title: '[Exposition] Source-faithful Schur functors and decomposition puzzles',
    url: 'https://github.com/aminsaied/thesis-lean/issues/118',
    state: 'OPEN', stateReason: null, projectStatus: 'In Progress',
    updatedAt: '2026-10-30T21:59:36Z',
    labels: ['status:review', 'area:textbook', 'agent:editor', 'topic:representation-theory', 'topic:schur', 'type:editorial'],
    summary: 'A source-faithful Schur chapter update connects newly checked polynomial foundations to the existing exposition, preserving the limits of the formal result.',
    handoff: 'Polynomial bridge delivered to mathematical and editorial readers.',
    scope: 'A named Schur reading unit and matching status/blueprint boundaries; broader chapter coverage remains separate.',
    criteria: [
      'Follow the original Chapter 4 argument and preserve accepted figures and corrections.',
      'Explain the polynomial bridge without overstating general assembly or puzzle correctness.',
      'Deliver a source-to-section map, rendered pages, and explicit release to independent readers.',
    ],
    relatedTo: [122, 21],
    history: [
      {
        date: '2026-10-30T21:07:22Z', heading: 'A named reading unit is released',
        text: 'The supervisor approved a limited update around the finite-variable polynomial bridge, with exact original-thesis references. Broader chapter coverage and publication remained separate gates.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/118#issuecomment-6533476461',
      },
      {
        date: '2026-10-30T21:28:22Z', heading: 'Expositor claims three paths',
        text: 'The author claimed the Schur chapter, formalization-status chapter, and corresponding blueprint chapter. The assignment preserved the existing narrative and the distinction between the polynomial model and the general Schur assembly theorem.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/118#issuecomment-6533835908',
      },
      {
        date: '2026-10-30T21:40:42Z', heading: 'Delivery goes to independent readers',
        text: 'The author delivered the bridge and a checked coefficient-vanishing example, with compilation, rendered pages, and source references. Narrow-screen code clipping was corrected during author inspection. Ownership was released to the independent reviews in issue 122.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/118#issuecomment-6534048021',
      },
    ],
  },
  {
    id: 122,
    title: '[Editorial] Review thesis fidelity, chapter completeness and rendered readability',
    url: 'https://github.com/aminsaied/thesis-lean/issues/122',
    state: 'OPEN', stateReason: null, projectStatus: 'In Progress',
    updatedAt: '2026-10-30T21:59:39Z',
    labels: ['status:review', 'area:textbook', 'agent:editor', 'topic:project', 'type:review'],
    summary: 'Independent readers compare named deliveries with the original thesis and the actual rendered book. Each acceptance applies to a particular packet.',
    handoff: 'Schur reading unit accepted; publication-link verification retained.',
    scope: 'Read-only review of the named source and rendered pages. Corrections return to an explicitly assigned author.',
    criteria: [
      'Compare the actual thesis, including mathematical content, narrative order, notation, and scholarly voice.',
      'Inspect every affected rendered page, including narrow layouts, formulas, figures, and links.',
      'Record findings and acceptance against an exact version, with publication and wider chapter acceptance kept separate.',
    ],
    relatedTo: [118, 115, 116, 26],
    history: [
      {
        date: '2026-10-30T21:48:45Z', heading: 'Mathematical reader accepts the packet',
        text: 'An independent mathematical reader accepted the bounded polynomial and exposition delivery after fresh compilation, type/axiom inspection, and comparison with the thesis. General Schur assembly and puzzle correctness remained outside its scope.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/122#issuecomment-6534199387',
      },
      {
        date: '2026-10-30T21:48:49Z', heading: 'A second, read-only review',
        text: 'The source-and-reader proofreader claimed a separate review of the thesis passages and every affected rendered page, including ordinary and narrow layouts. No source-writing ownership was granted.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/122#issuecomment-6534200880',
      },
      {
        date: '2026-10-30T21:59:34Z', heading: 'Reader acceptance with a release finding',
        text: 'The reader accepted the local exposition after inspecting four manual pages and the blueprint. At that review, three new public API destinations returned 404; publication required matching API artifacts and link verification. The issue stayed review/In Progress.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/122#issuecomment-6534395191',
      },
    ],
  },
  {
    id: 128,
    title: '[Math] Actual multilinear free Lie modules, Dynkin projection and Specht multiplicities',
    url: 'https://github.com/aminsaied/thesis-lean/issues/128',
    state: 'CLOSED', stateReason: 'COMPLETED', projectStatus: 'Done',
    updatedAt: '2026-10-07T23:34:01Z',
    labels: ['area:formalization', 'agent:phd', 'topic:representation-theory', 'topic:schur', 'type:formalization'],
    summary: 'Construct actual multilinear free Lie modules and connect their Dynkin projection with representation-theoretic multiplicities.',
    handoff: 'The accepted free-Lie deliverable is integrated on main.',
    scope: 'The complete agreed multilinear free-Lie construction and multiplicity contract, with later Schur and Whitney identifications outside the task.',
    criteria: [
      'Supply concrete normal forms, the Dynkin construction, and representation-level multiplicity maps.',
      'Keep coefficient and invertibility hypotheses explicit.',
      'Preserve the reviewed input boundary and obtain independent review of the complete delivery.',
    ],
    relatedTo: [21, 28, 36, 69],
    history: [
      {
        date: '2026-09-10T01:31:44Z', heading: 'A complete contract with disjoint ownership',
        text: 'The supervisor authorized the full free-Lie assignment on a fixed reviewed input. Another mathematical task retained its own paths, and an actual pre-write claim was required before this work began.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/128#issuecomment-5611307851',
      },
      {
        date: '2026-10-07T23:33:09Z', heading: 'Accepted construction integrated',
        text: 'The accepted deliverable was recorded as integrated on main through PR 157. The issue closed for that bounded construction, leaving broader follow-ups separate.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/128#issuecomment-6048980103',
      },
    ],
  },
  {
    id: 130,
    title: '[Math] Full horizontal-strip Pieri: actual induction and tail-coinvariant decompositions',
    url: 'https://github.com/aminsaied/thesis-lean/issues/130',
    state: 'CLOSED', stateReason: 'COMPLETED', projectStatus: 'Done',
    updatedAt: '2026-10-07T23:34:03Z',
    labels: ['area:formalization', 'agent:phd', 'topic:representation-theory', 'topic:schur', 'type:formalization'],
    summary: 'A full horizontal-strip Pieri task constructs both induction and tail-coinvariant decompositions as actual representation isomorphisms.',
    handoff: 'The accepted Pieri deliverable is integrated; later applications remain separate.',
    scope: 'Both agreed Pieri constructions, with broader FI stability and Schur applications tracked outside this assignment.',
    criteria: [
      'Construct both representation isomorphisms with explicit maps and inverses.',
      'Record normalization, naturality, choice-independence, and multiplicity statements.',
      'Use the fixed reviewed dependencies and release the full delivery for independent review.',
    ],
    relatedTo: [28, 36],
    history: [
      {
        date: '2026-09-10T05:09:16Z', heading: 'Independent work can proceed in parallel',
        text: 'The Pieri assignment used an already reviewed input while separate Whitney review and free-Lie development continued. Its scope excluded those other workers\' files and required its own pre-write claim.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/130#issuecomment-5613501693',
      },
      {
        date: '2026-10-07T23:33:12Z', heading: 'Both-part deliverable integrated',
        text: 'The accepted deliverable was integrated on main through PR 157. Closing this issue left the broader applications and follow-up work separately tracked.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/130#issuecomment-6048980712',
      },
    ],
  },
  {
    id: 132,
    title: '[Math] Integral Whitney shuffle and actual stabilizer-equivariant tensor decomposition',
    url: 'https://github.com/aminsaied/thesis-lean/issues/132',
    state: 'OPEN', stateReason: null, projectStatus: 'In Progress',
    updatedAt: '2026-09-14T18:10:02Z',
    labels: ['status:review', 'area:formalization', 'agent:phd', 'topic:representation-theory', 'topic:whitney', 'type:formalization'],
    summary: 'A mathematical delivery for the Whitney shuffle and stabilizer-equivariant tensor comparison carries a detailed source and evidence contract into independent review.',
    handoff: 'Frozen proof packet released; independent reviewer claimed the work.',
    scope: 'The named Whitney proof packet, with source, coefficient, coherence, and provenance obligations fixed for review.',
    criteria: [
      'Review the complete agreed mathematical contract and its exact source version.',
      'Check closed-fibre geometry, generic constructions, finite coherence, and stabilizer/coefficient obligations.',
      'Record the independent verdict separately from delivery and reviewer startup.',
    ],
    relatedTo: [21],
    history: [
      {
        date: '2026-09-10T17:06:01Z', heading: 'Author accepts the full contract',
        text: 'The developer recorded an actual pre-write claim against the full source and validation contract, giving the later reviewer an explicit boundary.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/132#issuecomment-5622471767',
      },
      {
        date: '2026-09-14T11:32:05Z', heading: 'Frozen delivery released',
        text: 'The author recorded an effective release of the immutable proof packet in draft PR 142, with its source and evidence preserved for independent review.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/132#issuecomment-5663251634',
      },
      {
        date: '2026-09-14T18:10:02Z', heading: 'Independent reviewer starts',
        text: 'The reviewer personally claimed the exact frozen version after reading the contract and handoff. The next checkpoint was a source/declaration/evidence matrix. This recorded startup left mathematical acceptance pending in that thread.',
        source: 'https://github.com/aminsaied/thesis-lean/issues/132#issuecomment-5668507809',
      },
    ],
  },
];

export function issueLabels(issue) {
  return issue.labels;
}

export function issueWorkflow(issue) {
  const label = issue.labels.find((item) => item.startsWith('status:'));
  if (label && workflowStates[label.slice(7)]) return label.slice(7);
  if (!label && issue.state === 'CLOSED' && issue.stateReason === 'COMPLETED') return 'done';
  throw new Error(`Unknown workflow for project issue: ${issue.id}`);
}

const open = (issue) => issue.state === 'OPEN';
const has = (issue, label) => issue.labels.includes(label);

export const projectViews = [
  {id: 'all', label: 'All Items', description: 'All selected issues, including closed work. Counts refer to this selection.', matches: () => true},
  {id: 'active', label: 'Active Work', description: 'Open issues labelled ready or in-progress in the captured metadata.', matches: (issue) => open(issue) && (has(issue, 'status:ready') || has(issue, 'status:in-progress'))},
  {id: 'review', label: 'Review Queue', description: 'Open issues labelled review. Read the dated handoff for the accepted scope and remaining gate.', matches: (issue) => open(issue) && has(issue, 'status:review')},
  {id: 'blocked', label: 'Blocked', description: 'Open issues labelled blocked. Some contain accepted subsections within a larger unfinished scope.', matches: (issue) => open(issue) && has(issue, 'status:blocked')},
  {id: 'math', label: 'Math Development', description: 'Open issues carrying the mathematical-development role label.', matches: (issue) => open(issue) && has(issue, 'agent:phd')},
  {id: 'editorial', label: 'Editorial', description: 'Open textbook and reader-review work across topics and workflow states.', matches: (issue) => open(issue) && has(issue, 'agent:editor')},
  {id: 'planning', label: 'Planning & PM', description: 'Open issues labelled for PM or technical-lead coordination.', matches: (issue) => open(issue) && (has(issue, 'agent:pm') || has(issue, 'agent:tech-lead'))},
  {id: 'fi-pd', label: 'FI & PD', description: 'Open FI or PD issues across mathematical, editorial, and planning roles.', matches: (issue) => open(issue) && (has(issue, 'topic:fi') || has(issue, 'topic:pd'))},
];

export function filterProjectIssues({view = 'all', query = '', labels = []} = {}) {
  const selectedView = projectViews.find((item) => item.id === view);
  if (!selectedView) throw new Error(`Unknown project view: ${view}`);
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return projectIssues.filter((issue) => {
    const text = [
      `#${issue.id}`, issue.title, issue.summary, issue.handoff,
      issue.projectStatus, workflowStates[issueWorkflow(issue)].label, ...issue.labels,
    ].join(' ').toLowerCase();
    return selectedView.matches(issue)
      && labels.every((label) => has(issue, label))
      && terms.every((term) => text.includes(term));
  });
}

export function getProjectIssue(id) {
  const issue = projectIssues.find((item) => item.id === id);
  if (!issue) throw new Error(`Unknown project issue: ${id}`);
  return issue;
}
