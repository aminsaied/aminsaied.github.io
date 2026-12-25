---
title: "Formalizing my thesis in Lean"
date: 2026-11-17
description: "Coordinating AI agents through GitHub issues and a project board to formalize a thesis in Lean, with a textbook and dependency graph alongside the library."
slug: formalizing-my-thesis-in-lean
authors:
  - aminsaied
tags:
  - lean
  - mathematics
draft: true
---

import {BlueprintFigure, TextbookFigure, ProjectBoardFigure, ProjectMetricsFigure} from '@site/src/components/ThesisArticle';

I've been working on formalizing my doctoral thesis in Lean. There were two
motivating questions I wanted to explore through this project.

The first is practical: what does it take to formalize a substantial research
project? How should the work be organized, which foundations need to be built,
and how can AI models help? The second looks further ahead: how might
mathematical research change when we can work with a fully formalized codebase?
What new ways of exploring, combining, or extending results would that make
possible? These questions are in line with [Terence Tao's vision of Math 2.0][tao-math-2]:
using AI in ways that support mathematical understanding and the work of
mathematicians. I see this project as a way to explore some of those ideas.

This post will focus on the first question - the formalization effort.

Here are some of the key results formalized from my thesis, together
with a substantial body of the mathematics they depend on.
The mathematical theme is rooted in the representation theory of symmetric
groups, and builds a theory of representations of certain categories that
capture stability phenomena arising in a variety of natural mathematical
objects of interest.

- **PD-modules and representation stability.** We develop the theory of
  PD-modules and the connection between finite generation and a stable
  representation theory ([Theorem 5.5.3 from my thesis][thesis-pd-stability]).
  We formalize applications to Whitney homology, partition lattices and
  free Lie algebras, including finite-generation and stability results for
  positive-rank extended Whitney homology. We use these to recover classical
  representation stability for ordinary Whitney homology, following Hersh
  and Reiner.[^whitney-literature] The coefficient calculations now also
  assemble across homological degrees.
- **The theory of FI-modules.** These arguments build on the theory of
  FI-modules introduced by Church, Ellenberg and Farb.[^fi-literature]
  We formalize the connection between finite generation and uniform
  representation stability over characteristic-zero fields, the Noetherian
  property, explicit stability ranges, and eventual polynomial dimensions.
  This now extends to eventual induced structure, rational Hilbert series,
  and tools for tracking growth and exactness through homology and spectral
  sequences.
- **Representation theory of symmetric groups.** We formalize classical
  results about Specht modules, including Young's branching rule, the Pieri
  rule, sign-twist and duality comparisons, and decompositions for products
  of symmetric groups.
- **Free-group cohomology and marked groups.** We compute degree-one
  cohomology as a free FI-module and construct algebraic marked-automorphism
  groups, their extensions, and forgetting maps. These supply ingredients
  for the thesis's graph-group application; the geometric identification
  remains to be formalized.

Formalizing these results and the background theory they require has been
a substantial effort. I've learned a lot along the way.

- Patrick Massot's [`leanblueprint`][leanblueprint] tool is a fantastic way to
  structure the formalization and support large-scale contribution.
- I decided to co-develop a [`Verso`][verso] textbook of my thesis, enriched
  with Lean formalizations of definitions and results as they were being
  built. I found this really helpful for understanding and guiding the
  formalization as it progressed.
- I also needed a way to organize AI agents to work effectively at scale and
  in parallel, while I - the human - could retain some semblance of control
  and sanity. I found GitHub Projects surprisingly powerful here, giving
  the agents a shared place to communicate and plan among themselves.

For a quick introduction to Lean, see my
[earlier post on formal proofs](/blog/lean-formal-proofs). Here's my
[original thesis][thesis-pdf] (math 1.0 style 😄), the
[formalized verso text][book] (actively being developed), and the
[lean blueprint][blueprint].

<!-- truncate -->

## Blueprints and textbooks

At the snapshot used for this post, the mathematical library had over
156,000 lines of Lean source across 491 modules, covering symmetric-group
representation theory, FI- and PD-modules, group cohomology, equivariant
homology, and spectral sequences. Much of this is prerequisite work for the
thesis itself, filling in the gaps between
[Mathlib][mathlib] and the specific topics I was studying.

It's fair to say that this formalization effort is non-trivial.
One cannot expect to just point an AI at it and say "go". To help organize
the project, I developed two complementary assets alongside the Lean library.

The first is a **Lean blueprint**, built with
[Patrick Massot's `leanblueprint` project][leanblueprint]. It records
mathematical dependencies and links them to Lean declarations.
This gives us a way to work backwards from a target theorem: what does it
depend on, which pieces are available, and what should we build next?
Terence Tao has a [good tour of the approach][tao-blueprint] from the
formalization of the polynomial Freiman-Ruzsa conjecture.

The second is a **textbook built with [Verso][verso]**, the Lean project's
documentation framework. Modelled on my original thesis, it gives me a
natural way to review the development as it happens. I can read an argument
in a familiar mathematical form, follow it into the formal code, and check
that the theorem being proved is the one I intended. It also makes the
developing library easier to approach without already knowing where every
definition lives.

Developing these together creates a useful feedback loop. Writing a book
section requires an explanation of what a formal construction means and why
its hypotheses are present. Working through the proof can expose a convention
or an intermediate identification that the explanation needs to make explicit.
The dependency graph helps determine which missing result is holding up the
next application.

A typical piece of work moves through the following sequence:

1. **Original thesis:** read the argument and specify the intended statement.
2. **Lean library:** construct the objects and prove the result.
3. **Mathematical review:** compare the statement, assumptions, and proof with the source.
4. **Verso textbook:** write the explanation and checked examples, then review the rendered pages.
5. **Blueprint and integration:** update the dependency map and bring the accepted work into the project.

There is plenty of movement back through this sequence. A difficult
explanation can reveal a problem with an interface. A reviewer can find that
the formal statement needs an extra hypothesis. Those discoveries belong in
both the code and the book.

## The blueprint

Here is the project's live dependency graph. Boxes represent definitions;
ellipses represent theorems and lemmas. Select a node to read its statement
and follow its links to the exposition or Lean code. You can drag the graph
and zoom to explore different parts of the development.

The legend distinguishes several kinds of progress. A green border marks
a formalized statement, while green shading marks a formalized proof.
Darker shading also accounts for the prerequisites. That distinction is
useful: we can often state a target well before all the mathematics needed
to prove it is available.

<BlueprintFigure>

This is the **live blueprint**, updated independently of this article's
dated code counts and mathematical overview. Its published annotations
currently lag the source. Open the full blueprint for more room, or if
the embedded view does not load.

</BlueprintFigure>

The graph's nodes range from imported foundations to supporting lemmas and main
theorem targets, so counting green nodes would give a misleading measure of
how much of the thesis is complete. The hypotheses in the linked statements
remain important.

## The textbook

You can read the published textbook below and follow its links without
leaving the article. Use the info button for a short guide to exploring the
book and its proofs.

<TextbookFigure
  id="textbook-reader"
  caption="The published Verso textbook, rebuilt from the November 17 source. Exposition of the latest library additions is still developing. Use the controls above to expand the reader or open the textbook in its own tab."
>

A few things to try:

- **Navigate the book.** Use the table of contents to move between chapters
  and sections. The book has its own navigation, including links to the
  previous and next pages.
- **Read the mathematics alongside Lean.** The LaTeX-rendered formulas and
  prose sit alongside Lean declarations and examples. You can follow the
  same definitions in the mathematical exposition and in code.
- **Explore a proof.** In the first example on the reader's opening page, hover over
  `FI.initialSegment` to see its type. Click `by`, then `decide`, to inspect
  the proof states. The examples are checked when the book is built; the
  reader displays the recorded types and proof states.

</TextbookFigure>

## Too many agents spoil the broth

A formalization of this size is too much to do myself. I also work on a team
that builds AI models, so I'm fortunate enough to have access to a large
number of AI agents. The challenge is how to organize these agents to work
together, in parallel, toward the shared goal of formalizing my thesis.
The blueprint gives us a way to break down the formalization. Now we need
to organize the work itself.

First, we define a few different roles or personas to work on the project:

**🧮 Mathematical developers** build definitions, proofs, and reusable Lean APIs.
They look for existing results, try constructions, compile them, and revise
them in response to Lean's diagnostics. The output is a piece of mathematics
that the rest of the project can use, with its assumptions and resulting
statements made explicit.

**🔍 Mathematical reviewers** examine whether those statements capture the intended
mathematics. Lean checks the supplied formal statement, so a proof can pass
while its assumptions are stronger than the ones we intended. Comparing
the result with the thesis is a separate job. Code review also looks at reuse,
the shape of the API, and whether the proof will be maintainable.

**✍️ Expositors and editors** work on the textbook. They develop explanations and
examples, compare them with the original source, and inspect the rendered
pages. That last step matters for mathematical writing: a broken reference,
an unreadable formula, or a diagram that fails on a narrow screen can make
an otherwise sound explanation difficult to use.

**🗂️ Project managers** plan milestones, assign work, identify dependencies
and blockers, and keep ownership clear. They track deliveries and review
findings, maintain the project board, and coordinate the next steps toward
integration and publication.

Once these roles are defined, we need a way for them to work together at
scale. Our solution is simple: GitHub!

## Coordinating through GitHub

I've been impressed by how well ordinary GitHub issues and a project board
support this collaboration. I can open an issue and follow a piece of
mathematics through development, review, and integration, including the
problems encountered along the way. The agents leave a record that the next
worker can pick up and that I can inspect myself.[^coordination]

Perhaps this shouldn't be surprising: these tools were designed to
coordinate large projects. They provide an intuitive way for humans (me!)
and an army of AI agents to work together in a way that is both scalable
and robust.

Here is a selection of real issues from the project. Switch views, click
labels to filter the work, or open an issue to see how the agents worked
together.

<ProjectBoardFigure id="project-board-snapshot">

Twenty-four real issues selected from the 70-item board, captured on November 4,
2026. Titles, labels, issue states, and project Status are preserved as
recorded. The dated handoffs are edited summaries of the original threads,
with internal runtime details omitted. Connections follow references in
those threads. The original source links require access to the private
repository; the snapshot is fully readable here.

</ProjectBoardFigure>

This setup lets the agents work in parallel and make independent progress.
They use issue threads to communicate, ask questions and share results, and
the board to see what others are working on and which tasks are ready to
pick up.

The different roles can then collaborate on the same piece of mathematics:
a developer builds a proof, a reviewer checks it against the thesis, and an
editor incorporates it into the textbook. I can follow their discussions,
set priorities and review important decisions, while the agents handle much
of the day-to-day coordination.

## Project metrics

The code is one part of the footprint. There are also issues, pull requests,
thousands of comments, and a blueprint connecting the mathematical pieces.
Here is a snapshot of how much activity the project has generated.

Move across the timeline, or use its slider, to explore the history.
Each little square or circle in the blueprint map represents one definition
or result. You can also open up the label inventory to see the vocabulary
the agents use to organize their work.

<ProjectMetricsFigure>

Repository-wide GitHub counts and a published blueprint snapshot collected
on November 17, 2026 (UTC). These counts cover the full repository; the interactive
board above shows 24 selected issues. Blueprint colors summarize its recorded
annotations, which can lag the Lean source. The code counts describe committed
Lean source at the verified main-branch revision; commits count that branch's
published history.

</ProjectMetricsFigure>

Representation theory and Whitney-related constructions account for about
55% of the mathematical source. The Specht-module development alone contains
47 files and 27,298 lines, included in the representation-theory total.
Since the November 13 snapshot, the mathematical library has gained 96 modules
and 40,904 source lines. The FI-module machinery has grown from 20,497 to
54,738 lines, with much of the new work in induced filtrations, derivatives,
and homological growth. The group and cohomology constructions now have
their own category in the chart.

<details>
<summary>Source-count details and scope</summary>

The source figures come from a **November 17, 2026 committed-source snapshot**
captured at 23:07 UTC, at commit `107db17`. Every counted Lean file matches
that revision.
The [publication record][publication] confirms that the textbook was rebuilt
from the same source; the blueprint and Lean API still use `473b8dd`.
Some of the newer library results still need fuller textbook exposition.

| Source area | Lean files | Source lines |
| --- | ---: | ---: |
| Mathematical library | 491 | 156,106 |
| Verso book and its rendering helper | 10 | 16,139 |
| Root modules and Lean build configuration | 4 | 569 |
| **Total** | **505** | **172,814** |

These are physical source lines, including comments and blank lines. The
book's Lean files also contain prose. These counts exclude dependencies such as Mathlib,
generated documentation, and temporary proof attempts outside those directories.
Review and publication status are tracked separately. Estimating time or
cost would require additional measurements.

Where has that work gone? Within the mathematical library, the distribution is:

| Area | Source lines |
| --- | ---: |
| Representation theory | 41,535 |
| Whitney homology and supporting constructions | 43,875 |
| FI-module machinery | 54,738 |
| PD-module machinery | 5,319 |
| Groups and cohomology | 6,901 |
| Core categories and other support | 3,738 |

</details>

This is a useful first picture of the infrastructure involved. A clean split
between prerequisites and thesis-specific content would need a closer look
at the individual modules: the Whitney directory, for example, contains
both general homological tools and constructions specific to the thesis.
Source size also says little about the difficulty of the remaining steps.
A single missing identification can hold up a major application.

## Building the prerequisites

Let's unpack the main source areas and the FI and
PD machinery that connects them. This is where much of the work behind the
short statements in the thesis becomes visible.

### Symmetric-group representations

Representation stability is often expressed in terms of **multiplicities**:
how many copies of each irreducible building block occur in a representation.
For symmetric groups, those building blocks are described using partitions
and Specht modules.

Building these representations and proving their basic properties is a
substantial part of the formalization. Once they exist in the library,
a multiplicity can refer to an actual decomposition.

Reuse still requires mathematical care. An implementation over the complex
numbers, for example, has different coefficient assumptions from an integral
or ring-general construction. The project needs to compare the objects,
hypotheses, and action conventions before substituting one development for
another.

### FI and PD modules

The next layer packages representations into families. This requires the
categories themselves, their composition laws, functor-valued modules, free
objects, and a usable account of finite generation.

In the PD category, even composition involves matching complements of finite
sets. Later constructions use induction, coinvariants, and maps between
degrees. Each of these has to fit with the others before a general stability
theorem can be applied to a concrete family.

This is one reason the setup takes substantial work: the definitions carry
much of the mathematical content that a short theorem statement relies on.
The recent finite-presentation work also keeps track of relations through
tensor, exterior, and Schur constructions, with explicit degree bounds.

### Equivariant homology

The Whitney-homology part of the thesis studies homology together with group
actions. The formalization therefore needs chain complexes, signed
differentials, actions, and comparison maps that respect those actions.

Products of partition intervals introduce another layer. Passing to homology
brings tensor products and degree shifts into the argument; permuting factors
introduces signs. Associativity and naturality become compatibility results
that later proofs depend on.

The resulting code includes reusable homological machinery as well as the
constructions specific to Whitney homology. We have also developed tools
for spectral sequences of FI-modules: passing to successive homology
groups, controlling dimensions, and transferring results to an abutment
when its filtration is supplied.

## What has been formalized

Here's a quick overview of some of the main results that have been formalized
as part of the work so far.[^theorem-notation]

**PD-modules and representation stability.** We formalize key results from
the thesis on the representation stability of finitely generated PD-modules.

We introduce the category $\mathsf{PD}$ central to the thesis, define
PD-modules and free PD-modules, and develop their finite-generation theory,
culminating in the main result:

**Theorem (PD stability; [my thesis][thesis-pd-stability]).**
Let $W$ be a PD-module and fix $r\geq 0$. Suppose that the restriction of $W$
to the rank-$r$ component, with values $W_{a,a+r}$, is finitely generated.
For every pair of partitions $\lambda,\mu$, there exist integers $N\geq r$
and $c_{r,\lambda,\mu}\geq 0$ such that both padded labels are defined and

$$
\left[
W_{n-r,n}:
S_K^{\lambda[n-r]}\boxtimes S_K^{\mu[n]}
\right]
=c_{r,\lambda,\mu}
\qquad\text{for all }n\geq N.
$$

The values have finite decompositions into irreducible representations.
The threshold $N$ may depend on $r,\lambda,\mu$; the conclusion is
labelwise stability.

**FI-modules: finite generation and stability.** The PD-module results
extend the theory of FI-modules introduced by [Church, Ellenberg and
Farb][cef]. We formalize central results from that theory:

**Theorem (finite generation and representation stability;
[Church-Ellenberg-Farb][cef]).**
An FI-module $V$ is finitely generated if and only if every $V_n$ is
finite-dimensional and the sequence is uniformly representation stable.

**Theorem (Noetherian property;
[Church-Ellenberg-Farb][cef]).**
If $U\subseteq V$ is a sub-FI-module and $V$ is finitely generated, then $U$
is finitely generated.

This lets finite generation pass to kernels and supports the construction
of finite presentations by generators and relations.

**Theorem (an explicit FI stability range).** If an FI-module has a finite
presentation with generators in degrees at most $d$ and relations in degrees
at most $r$, then it is uniformly representation stable for
$n\geq\max(2d+1,d+r)$. This is the common range supplied by the current proof.

The surrounding theory now includes finite-generation results for tensor
and exterior powers, homology, and finite filtrations.

**Theorem (eventual polynomial dimension; cf.
[Church-Ellenberg-Farb][cef]).** If $V$ is finitely generated in degrees at most
$d$, then there are $P\in\mathbb{Q}[X]$ of degree at most $d$ and an integer
$N$ such that

$$
\dim_K V_n=P(n)\qquad(n\geq N).
$$

The proof uses the FI derivative and eventual injectivity of the shift
map. It supplies an eventual threshold without an explicit bound for $N$.

**Theorem (eventual induced structure; characteristic-zero form of
[Nagpal's shift theorem][nagpal]).** If $V$ is finitely generated in degrees
at most $d$, then every sufficiently large shift
$(\Sigma^a V)(S)=V(S\sqcup[a])$ is induced from a finite-dimensional
FB-module supported in degrees at most $d$.

Here an FB-module is a family of symmetric-group representations; induction
builds the FI-module and its injection maps from that family. The
isomorphism uses choices of splittings, and no natural choice in $V$ is
claimed.

**Theorem (rational Hilbert series).** Under the same finite-generation
hypothesis, the formal Hilbert series satisfies

$$
H_V(t)=\sum_{n\geq0}\dim_K(V_n)t^n,
\qquad
(1-t)^{d+1}H_V(t)=Q(t)
$$

for some $Q(t)\in\mathbb{Q}[t]$. This includes the finite initial range.
If the eventual dimension polynomial $P$ is nonzero, the least possible
denominator exponent is $\deg P+1$; if $P=0$, the Hilbert series is itself
a polynomial.

We now construct finite presentations for tensor products and powers,
exterior powers in every degree, and Schur constructions with finitely
presented coefficient modules. These constructions work over commutative
rings and keep explicit bounds on generator and relation degrees.
For example, generator and relation bounds $d,r$ for $V$ give bounds
$qd$ and $\max(r+(q-1)d,qd)$ for $\bigwedge^q V$, for $q\geq1$.
The library also develops induced filtrations, tensor-derivative exact
sequences under shift-injectivity hypotheses, and Schur filtrations with
explicit degree control.

**Spectral sequences and their invariants.** These FI-module tools now
apply to actual first-quadrant cohomological spectral sequences, using
Mathlib's page differentials and homology comparisons.

**Theorem (finite generation through spectral sequences).** Let $E$ be
such a spectral sequence of FI-modules over $K$. If its $E_2$ terms are
finitely generated, every later-page term and stable term is finitely
generated. If an FI-module $H^k$ is supplied with a finite exhaustive
filtration whose successive quotients are the stable terms on the
total-degree-$k$ diagonal, then $H^k$ is finitely generated and uniformly
representation stable.

The library also gives support-based degeneration criteria, a conditional
five-term exact sequence, weight bounds, and formulas for the dimension
lost to differentials. These are general-purpose tools developed alongside
the thesis formalization. Their abutment statements require the filtration
and its identifications as hypotheses.

**Theorem (characteristic-polynomial conservation).** Over any field, let
$f$ be an endomorphism of a first-quadrant cohomological spectral sequence
whose $E_2$ page is finite-dimensional and supported in
$p+q\leq D$. Let $A_r(t)$ and $B_r(t)$ be the products of the characteristic
polynomials of $f_r^{p,q}$ over the even and odd total degrees, respectively.
Then

$$
A_r(t)B_s(t)=B_r(t)A_s(t)\qquad(r,s\geq2).
$$

Here the characteristic polynomial of a linear map $T$ is
$\det(tI-T)$. This refines the conservation of the alternating sum of
dimensions. The integrated library also compares these page products
with the corresponding products on supplied filtered abutments, for
compatible endomorphisms.[^spectral-scope]

**Theorem (detecting eventual exactness).** Let
$0\to A^\bullet\to B^\bullet\to C^\bullet\to0$ be a short exact sequence
of nonnegative cochain complexes whose terms are finitely generated
FI-modules. Write $P_X^i$ for the eventual dimension polynomial of
$H^i(X^\bullet)$. For each fixed $i\geq0$, the induced sequence on
degree-$i$ cohomology is short exact for all sufficiently large FI sizes
if and only if

$$
P_B^i=P_A^i+P_C^i.
$$

The proof measures the images of the connecting homomorphisms. Related
results give polynomial growth for kernels, images and cokernels of
homology maps, together with Euler and Lefschetz trace identities on finite
degree ranges. The eventual conclusions keep their chosen degree range;
they do not assert a global splitting.

**Specht modules, branching and Pieri.** The supporting library includes
Young's branching rule for restriction and the Pieri rule for induction.
The latter is the horizontal-strip case of the Littlewood-Richardson rule.
These give explicit Specht-module decompositions that underpin the
FI-module stability arguments. We build them from concrete Specht modules,
standard-tableau bases over rings, and the characteristic-zero
classification of irreducible symmetric-group representations. Standard
references for this classical theory are [James][james] and
[Fulton and Harris][fulton-harris].

The newer results include the sign-conjugation isomorphism
$S_K^\lambda\cong\operatorname{sgn}_n\otimes_K S_K^{\lambda'}$,
where $\lambda'$ is the transposed partition, together with its duality
and equivariant Hom-space consequences.
Evaluation maps now also give direct-sum decompositions for products of
symmetric groups, with equivariant Hom spaces as multiplicity coefficients.
These comparisons are natural in the target representation and support
the Whitney coefficient calculations below.

**Whitney homology and the free-Lie correspondence.** One of the key
applications of the PD-module theory developed above is to representation
stability in Whitney homology.

Let $\Pi_n$ be the lattice of partitions of $[n]$, with rank
$\rho(\pi)=n-\#\operatorname{Bl}(\pi)$. For positive rank $r$, ordinary
Whitney homology is

$$
WH_r(n;K)=
\bigoplus_{\substack{\pi\in\Pi_n\\ \rho(\pi)=r}}
\widetilde H_{r-2}\bigl(\Delta(\hat{0},\pi);K\bigr),
$$

where $\Delta(\hat{0},\pi)$ is the order complex of the open interval.
Empty sums give the zero representation. The extended version
$\widetilde{WH}_{n-r,n}$ additionally orders the blocks and carries
commuting actions of $S_{n-r}$ and $S_n$.

**Theorem (extended Whitney finite generation and stability;
[my thesis][thesis-whitney-stability]).**
For every $r\geq 1$, extended Whitney homology is finitely generated on
the rank-$r$ PD component. Consequently, for every pair of partitions
$\lambda,\mu$, there are integers $N\geq r$ and $c_{r,\lambda,\mu}\geq 0$
such that the padded labels are defined and

$$
\left[
\widetilde{WH}_{n-r,n}:
S_K^{\lambda[n-r]}\boxtimes S_K^{\mu[n]}
\right]
=c_{r,\lambda,\mu}
\qquad\text{for all }n\geq N.
$$

**Theorem (ordinary Whitney finite generation and representation stability;
cf. [Hersh-Reiner][hersh-reiner] and [my thesis][thesis-ordinary-whitney]).**
For each $r\geq 1$, the FI-module $WH_r(-;K)$, whose maps add singleton
blocks along injections, is generated in degrees at most $2r$ and is
uniformly representation stable. In particular, there are $N_r$, a finite
set of partitions $\Lambda_r$, and fixed nonnegative multiplicities
$c_{r,\lambda}$ such that

$$
WH_r(n;K)\cong
\bigoplus_{\lambda\in\Lambda_r}
\left(S_K^{\lambda[n]}\right)^{\oplus c_{r,\lambda}}
\qquad(n\geq N_r).
$$

The same threshold gives injective standard maps and generation of the
next value by the symmetric-group orbit of their images. This statement
leaves $N_r$ unspecified.

**Theorem (partition-lattice/free-Lie correspondence;
[Stanley][stanley-posets], also [my thesis][thesis-lie]).**
Let $\overline{\Pi}_n=\Pi_n\setminus\{\hat{0},\hat{1}\}$, and let
$\operatorname{Lie}_n(K)$ be the multilinear component of the free Lie
algebra on $n$ generators. For every $n\geq 2$, there is an isomorphism
of $K[S_n]$-modules

$$
\widetilde H_{n-3}\bigl(\Delta(\overline{\Pi}_n);K\bigr)
\cong
\operatorname{sgn}_n\otimes_K\operatorname{Lie}_n(K).
$$

The isomorphism respects the symmetric-group actions, including the sign
twist. Together with the stability results, it connects the combinatorial
topology of partitions to the representation theory and Lie algebra
constructions used throughout the thesis.

Recent work assembles the Schur-functor descriptions of Whitney coefficients
into direct sums over block-size profiles and outer Specht labels.
These equivalences are natural in every linear map of the input vector space.
One of the steps is the even-conjugation rule appearing in
[the Whitney calculations in my thesis][thesis-whitney-schur]:

**Theorem (even-block sign correction).** For a partition profile with
$m_s$ blocks of size $s$, let $G=\prod_s S_{m_s}$ and let $\varepsilon$
be the product of the sign characters on the factors with even $s$.
Given partitions $\lambda_s\vdash m_s$, put $\lambda_s^\varepsilon=\lambda_s'$
when $s$ is even and $\lambda_s^\varepsilon=\lambda_s$ when $s$ is odd.
For every $K[G]$-module $M$, there is a natural isomorphism

$$
\operatorname{Hom}_G\!\left(\boxtimes_s S_K^{\lambda_s},
\varepsilon\otimes_K M\right)
\cong
\operatorname{Hom}_G\!\left(\boxtimes_s S_K^{\lambda_s^\varepsilon},M\right).
$$

The products range over the block sizes in the profile. This gives the
sign correction in the coefficient calculation.

**Theorem (graded Whitney Schur decomposition).** For a fixed retained
Specht label, the Schur realization of the all-degree Whitney coefficient
has a direct-sum presentation indexed by rank, partition profile, and
outer Specht labels. Each summand is a tensor product of block Schur
constructions and an equivariant Hom multiplicity space. The isomorphism
is natural in the input $K$-vector space, with no finite-dimensionality
assumption on that space.

This uses the formalization's raw rank-zero convention. The inner
representations retain their sign-twisted multilinear Lie factors, and
the multiplicities remain actual Hom spaces. Explicit numerical
Littlewood-Richardson formulas and compatibility with the FI/PD maps
between different bidegrees are further steps.

**Free-group cohomology and algebraic marked groups.** The
[graph-group application in my thesis][thesis-graph-cohomology] now has
explicit algebraic ingredients. We construct a marked-automorphism group
$\mathcal A_{n,s}$ from $F_n^s\rtimes\operatorname{Aut}(F_n)$ by quotienting
out simultaneous changes of marking.

**Theorem (the algebraic outer extension).** For $n\geq2$, the resulting
groups fit into an exact sequence

$$
1\longrightarrow F_n^s\longrightarrow\mathcal A_{n,s}
\longrightarrow\operatorname{Out}(F_n)\longrightarrow1.
$$

Forgetting markings is surjective. When at least one marking is retained,
the forgetting map has a section obtained by choosing a retained marking.
Identifying this algebraic model with the geometric groups $\Gamma_{n,s}$
remains a separate step.

**Theorem (free-group degree-one cohomology as an FI-module).** For a
commutative ring $R$ with trivial coefficients and $n\geq0$, the functor
on marking sets is naturally isomorphic to

$$
\bigl(s\longmapsto H^1(F_n^s;R)\bigr)
\cong M_R(1)^{\oplus n},
$$

where $M_R(1)$ is the principal free FI-module generated in degree one.
The maps are the actual cohomology pullbacks along coordinate restriction.
We also formalize the automorphism action through exponent-sum matrices,
and presentations of the reduced coefficient module using edge generators
with reversal and triangle relations.

## What remains

Several substantial parts of the thesis remain to be formalized. The
[application to the cohomology of groups of homotopy equivalences of
graphs][thesis-graph-cohomology] still needs the identification of the
algebraic marked groups with graph-homotopy classes and a convergent
spectral sequence for those groups. The group extensions and degree-one
coefficient calculations are now available; the geometric comparison,
higher-degree inputs, and proving convergence remain. We also need a formal proof of correctness for the
decomposition-puzzle algorithm.

For Whitney homology, the graded Schur decomposition is now available.
The remaining work includes explicit restriction-multiplicity calculations,
the comparison with the thesis's ordinary free-Lie formulation, compatibility
across bidegrees, and the classical lowest-degree conventions. The
[formalization-status chapter][status] records the published account;
at this snapshot it still lists some gaps that the newer source has closed.

The setup described here gives me a way to work through those problems.
The blueprint records the dependencies, the library supplies checked
constructions, and the textbook lets me read and review the mathematics
as it develops. Giving agents distinct jobs, with clear ownership and
independent review, helps keep those pieces moving together.

That also brings me back to the second motivation. As this formalized
mathematical library grows, I want to explore how it can support new research.
Its definitions, constructions, and compatibility theorems should provide
concrete starting points for trying variations and connecting results.
Understanding what that makes possible is the next question.

## Resources

- For a quick introduction to Lean, see my
  [earlier post on formal proofs](/blog/lean-formal-proofs).
- My thesis: [PDF][thesis-pdf] and [Verso textbook][book].
- The [interactive blueprint][blueprint] tracks the formalization's
  dependencies and progress.

[thesis-pdf]: https://ecommons.cornell.edu/server/api/core/bitstreams/c749bfe3-9841-4770-988b-96aff34fa987/content
[book]: https://aminsaied.github.io/thesis-lean/
[publication]: https://aminsaied.github.io/thesis-lean/publication.json
[blueprint]: https://aminsaied.github.io/thesis-lean/blueprint/dep_graph_document.html
[status]: https://aminsaied.github.io/thesis-lean/Formalization-status/#formalization-status
[mathlib]: https://github.com/leanprover-community/mathlib4
[leanblueprint]: https://github.com/PatrickMassot/leanblueprint
[tao-blueprint]: https://terrytao.wordpress.com/2023/11/18/formalizing-the-proof-of-pfr-in-lean4-using-blueprint-a-short-tour/
[tao-math-2]: https://terrytao.wordpress.com/2026/10/10/math-2-0/
[verso]: https://verso.lean-lang.org/
[thesis-graph-cohomology]: https://ecommons.cornell.edu/server/api/core/bitstreams/c749bfe3-9841-4770-988b-96aff34fa987/content#page=66
[thesis-pd-stability]: https://ecommons.cornell.edu/server/api/core/bitstreams/c749bfe3-9841-4770-988b-96aff34fa987/content#page=132
[thesis-whitney-stability]: https://ecommons.cornell.edu/server/api/core/bitstreams/c749bfe3-9841-4770-988b-96aff34fa987/content#page=201
[thesis-ordinary-whitney]: https://ecommons.cornell.edu/server/api/core/bitstreams/c749bfe3-9841-4770-988b-96aff34fa987/content#page=202
[thesis-lie]: https://ecommons.cornell.edu/server/api/core/bitstreams/c749bfe3-9841-4770-988b-96aff34fa987/content#page=157
[thesis-whitney-schur]: https://ecommons.cornell.edu/server/api/core/bitstreams/c749bfe3-9841-4770-988b-96aff34fa987/content#page=186
[cef]: https://arxiv.org/html/1204.4533v4
[nagpal]: https://arxiv.org/html/1505.04294v1
[james]: https://doi.org/10.1007/bfb0067708
[fulton-harris]: https://doi.org/10.1007/978-1-4612-0979-9
[hersh-reiner]: https://arxiv.org/html/1505.04196v3
[stanley-posets]: https://doi.org/10.1016/0097-3165(82)90017-6

[^whitney-literature]: See Hersh and Reiner,
    [*Representation stability for cohomology of configuration spaces in
    $\mathbb{R}^d$*][hersh-reiner], especially the singleton-removal
    description in Corollary 2.10; and Stanley,
    [*Some aspects of groups acting on finite posets*][stanley-posets],
    for the partition-lattice/free-Lie correspondence. The extended Whitney
    results appear in [Theorem 6.3.13 and Corollary 6.3.14 of my
    thesis][thesis-whitney-stability], with the ordinary FI-module
    application in [Proposition 6.3.15][thesis-ordinary-whitney].

[^fi-literature]: Church, Ellenberg and Farb,
    [*FI-modules and stability for representations of symmetric groups*][cef].
    For eventual induced structure, see Rohit Nagpal,
    [*FI-modules and the cohomology of modular representations of symmetric
    groups*][nagpal]. The shift statement here uses characteristic-zero
    coefficients.

[^theorem-notation]: Throughout this section, $K$ is a field of characteristic
    zero, unless stated otherwise. Write $S_K^\lambda$ for the Specht module
    associated to a partition $\lambda$. Its padded label is

    $$
    \lambda[n]=(n-|\lambda|,\lambda_1,\lambda_2,\ldots),
    \qquad n\geq |\lambda|+\lambda_1,
    $$

    where $\lambda_1=0$ for the empty partition. For an irreducible
    representation $U$, write $[V:U]$ for its multiplicity in $V$.
    For an FI-module, $V_n=V([n])$; for a PD-module, $W_{a,b}$ is the
    value on a pair of finite sets of sizes $a,b$, with its
    $S_a\times S_b$ action.

    Extending PD stability to negative ranks requires finite generation on
    those signed-rank components as an additional hypothesis. The
    positive-rank Whitney descriptions used here agree with the
    formalization's augmented homology model; rank zero uses a separately
    specified augmentation.
    For the raw Whitney object itself, negative-rank values vanish, so
    finite generation and labelwise stability now extend to every signed rank.
    This does not change the hypothesis for an arbitrary PD-module.

[^spectral-scope]: These spectral-sequence statements are supplementary
    results developed during the formalization. The page-to-abutment
    characteristic-polynomial comparison is now integrated and explained
    in the published textbook.
    The filtrations, identifications with stable page terms, and compatible
    endomorphisms are supplied data. No concrete graph-group convergence
    theorem is claimed here. The library also constructs pointwise splittings
    of supplied filtered abutments over fields; these depend on choices
    and are not asserted to be natural in FI maps.

[^coordination]: The project board and issue threads are currently private.
    The board records the workflow as of November 4, 2026.
    Source counts and the mathematical overview use the November 17
    committed-source snapshot (UTC). The textbook was rebuilt from that
    revision; the blueprint and Lean API retain the previous publication.
    Newer source results still need fuller exposition in the textbook.
