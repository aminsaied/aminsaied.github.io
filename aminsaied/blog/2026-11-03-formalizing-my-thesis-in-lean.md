---
title: "Formalizing my thesis in Lean"
date: 2026-11-17
description: "A reading guide to my thesis formalization: explore its public Lean blueprint and textbook, from finite sets to Whitney homology."
slug: formalizing-my-thesis-in-lean
authors:
  - aminsaied
tags:
  - lean
  - mathematics
draft: true
---

import {BlueprintFigure, ProjectBoardFigure, TextbookFigure} from '@site/src/components/ThesisArticle';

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

To give a sense of scale, the December 10, 2026 snapshot of the
[Lean library][lean-library] spans **688 modules** under `ThesisLean`,
excluding Mathlib and other dependencies. The [textbook][book] has
**nine chapters**, including an appendix on what's been formalized.

The mathematical theme is representation stability: families of objects change size, while the multiplicities of their building blocks can eventually settle down.

For a quick introduction to Lean, see my
[earlier post on formal proofs](/blog/lean-formal-proofs). Here's my
[original thesis][thesis-pdf] (math 1.0 style 😄), the
[formalized verso text][book] (actively being developed), and the
[lean blueprint][blueprint].

<!-- truncate -->

## Blueprints and textbooks

I developed two complementary resources alongside the Lean library.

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
discussion of the mathematics. Open the full blueprint for more room, or if
the embedded view does not load.

</BlueprintFigure>

The December 10 snapshot had **285 nodes** connected by **490 dependency
arrows**. The **236 green-bordered project nodes** linked to **638 distinct
Lean declarations**. Of the remaining nodes, 6 came from Mathlib, 40 were
marked "not ready", and 3 represented exposition, code and figures for the
decomposition puzzle.

I wouldn't read those counts as a percentage of the thesis completed. A
supporting lemma and a main theorem each get one node. And as the
[blueprint guide][blueprint-guide] explains, I can formalize an abstract
interface before I've built the concrete example I want to use it for.

## The textbook

You can read the published textbook below and follow its links without
leaving the article. Use the info button for a short guide to exploring the
book and its proofs.

<TextbookFigure
  id="textbook-reader"
  caption="The published Verso textbook, with checked examples and interactive proof states. Use the controls above to expand the reader or open the textbook in its own tab."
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

A proof can compile and still answer the wrong question. It helps to separate four kinds of work:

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

## Coordinating through GitHub

I've been impressed by how well ordinary GitHub issues and a project board
support this collaboration. I can open an issue and follow a piece of
mathematics through development, review, and integration, including the
problems encountered along the way. The agents leave a record that the next
worker can pick up and that I can inspect myself.

Each issue describes a bounded deliverable: a theorem, an explanation, a
review, or a specific integration step. It records the source statement,
assumptions, dependencies, and acceptance criteria. For a mathematical task,
the coefficient hypotheses and the precise objects being constructed belong
in that description. This gives the developer and reviewer a common account
of what the result should say.

Here is a small mock project you can explore. Switch views, click labels to
filter the work, or open an issue to read its handoffs. Try following the
blocked FI reading unit back through its integration task to the proof
awaiting review.

<ProjectBoardFigure id="mock-project-board">

Twelve fictional issues illustrate the workflow. The saved views, board, and
table all use the same tasks. Open an issue to see its ownership, acceptance
criteria, discussion, and links to the work it depends on. Everything in this
example stays in your browser.

</ProjectBoardFigure>

The different roles can then collaborate on the same piece of mathematics:
a developer builds a proof, a reviewer checks it against the thesis, and an
editor incorporates it into the textbook. I can follow their discussions,
set priorities and review important decisions, while the agents handle much
of the day-to-day coordination.

## Building the prerequisites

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

Two results of [Church, Ellenberg and Farb][cef] illustrate what finite
generation gives an FI-module over a field $K$ of characteristic zero.

**Noetherian property.** If $U\subseteq V$ is a sub-FI-module and $V$ is
finitely generated, then $U$ is finitely generated. This lets finite
generation pass to kernels.

**Eventual polynomial dimension.** If $V$ is finitely generated in degrees
at most $d$, then there are $P\in\mathbb{Q}[X]$ of degree at most $d$ and
an integer $N$ such that

$$
\dim_K V_n=P(n)\qquad(n\geq N).
$$

### Equivariant homology

The Whitney-homology part of the thesis studies homology together with group
actions. The formalization therefore needs chain complexes, signed
differentials, actions, and comparison maps that respect those actions.

Products of partition intervals introduce another layer. Passing to homology
brings tensor products and degree shifts into the argument; permuting factors
introduces signs. Associativity and naturality become compatibility results
that later proofs depend on.

## From the dissertation: Whitney homology

The statements below are results from the dissertation and the cited literature, not a list of completed Lean formalizations.

Work over a field $K$ of characteristic zero. Write $S_K^\lambda$ for the Specht module of shape $\lambda$. For a partition $\lambda$, its padded label $\lambda[n]=(n-|\lambda|,\lambda_1,\lambda_2,\ldots)$ is defined when $n-|\lambda|\geq\lambda_1$.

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

## What the public formalization checks

We can use the [status appendix][status] and the [Lean library][lean-library]
to see how far the formalization gets with the three results above.

For extended Whitney homology, fix a positive rank and a pair of partitions.
Over a characteristic-zero field, Lean proves that [the corresponding
multiplicity is eventually constant][whitney-multiplicities] in the sum of
interval top homologies. The threshold can depend on the rank and both
partitions.

For ordinary Whitney homology, Lean proves the [generation bound of $2r$][whitney-generation]
over **any** field. That's a bound on the degrees needed to generate the
FI-module, not the point at which the representations become stable.

The [comparison with the free Lie algebra][whitney-lie] is a case where the
code is ahead of the textbook. The book describes the proof for $n\geq 3$.
When $n=2$, removing the top and bottom partitions leaves an empty interval.
Handling that case separately gives the sign-twisted isomorphism in Lean
for every $n\geq 2$ over a characteristic-zero field.

## What I got back from formalizing the thesis

One question kept coming up as I worked through the proofs: **what does
fixing the rank actually control?** In two places I'd assumed it controlled
more than it does. In the Whitney homology calculation it gave me more
than I'd asked for.

The examples below include work in my development branch that hasn't yet
made it into the published textbook.

### Which diagonals?

Think of a PD-module as an array of representations $W_{i,n}$. A PD map
adds the same number of elements to both sets, so it stays on one diagonal
of the array, of rank $r=n-i$.

In [Chapter 5][pd-source] I required finite generation on each **nonnegative**
rank, then stated a stability theorem for **every integer** rank. What
could possibly go wrong on the other side of the diagonal?

Here's a [counterexample in Lean][negative-rank]. Put a copy of $\mathbb Q$
with the trivial action at $(n+1,n)$ when $n$ is even, and zero everywhere
else. Make every map that increases the size act by zero. On every
nonnegative rank there's nothing to generate. On rank $-1$ the multiplicity
of the trivial representation goes $1,0,1,0,\ldots$ forever.

The [proof works on either side][signed-rank] once I assume finite
generation on the diagonal I'm asking about. There's just no way for a
generator on one diagonal to reach another.

### What if a slot is empty?

In [Theorem 5.6.4][thesis-species] I wanted to generalize an argument about
the free Lie algebra to a species $M$. For this example, think of distributing
$n$ labelled inputs among $i$ slots. A slot with $j$ inputs carries a
structure from $M(j)$. I assumed $M(1)=K$, so there's a standard way to
add a new slot with one new input.

My proof strips away all the one-input slots and argues that every remaining
slot uses at least two inputs. But what ruled out **zero** inputs?

Take $M(0)=M(1)=M(2)=\mathbb Q$ with trivial actions and zero in all other
arities. Here are three lists of slot sizes, all of rank one:

$$
(2),\qquad (0,2,2),\qquad (0,0,2,2,2).
$$

Adding an empty slot and a double slot increases both $i$ and $n$ by two.
I can keep doing this forever. The PD maps only add singletons, so they
can never change the number of empty slots. No finite list of generators
can reach all these examples.

The formalization gives an exact count in this model. Take the rational
vector space with these assignments as a basis. At $(i,n)=(2q+1,2q+2)$,
if $a$ slots are empty, then $a+1$ are double and the remaining $2q-2a$
are single. So there's one orbit under relabelling the inputs and slots
for each $a$ from $0$ to $q$. Summing the basis vectors in each orbit
gives a basis of the invariant space. The multiplicity of the trivial
representation is **exactly $q+1$**.

The missing assumption in the counting argument is that $M$ is *reduced*:
$M(0)=0$. The free Lie algebra already has this property, and the
[stability theorem I wanted for it][lie-stability] is proved in Lean.

### Can we drop "eventually"?

For ordinary Whitney homology, the slots are blocks of a partition, so
they really are nonempty. Remove the singletons. A block of size $j\geq 2$
contributes $j-1$ to the rank and uses at most $2(j-1)$ points. That's
where the [bound of $2r$][whitney-cores] comes from.

What does this tell us about the character, the trace of a permutation
$\sigma$ acting on homology? Write $X_j(\sigma)$ for the number of
$j$-cycles of $\sigma$. At rank one the only thing left is a pair. The
character counts the pairs that $\sigma$ preserves: either two fixed
points or a single two-cycle. So it's

$$
P_1(\sigma)=\binom{X_1(\sigma)}{2}+X_2(\sigma).
$$

This works even on one point. There are no pairs, and the formula gives
zero. The same idea works in higher rank. The points left after removing
singletons have to be a union of cycles of $\sigma$ to contribute to the
trace. Choosing $a_j$ cycles of length $j$ gives a factor
$\binom{X_j}{a_j}$. If there aren't enough cycles, the term vanishes all
by itself.

The general FI theorem promises a character polynomial for sufficiently
large $n$. In the Lean development, for each positive rank $r$ we get one
polynomial for ordinary Whitney homology over $\mathbb Q$ that works for
**every $n$**. Its weighted degree is exactly $2r$, counting $X_j$ with
weight $j$. The only way to use all $2r$ points is to have $r$ pairs.

### Another name for PD

The connection I'm most curious about came from looking again at the maps
in PD. Draw the two sets on opposite sides of a wall. Draw a strand from
each old point to its image, then join each new point on the left to its
matched partner on the right. That's a diagram in the **upward walled
Brauer category**.

You can read the PD map straight back off the diagram. The strands give
the two injections, the new pairs give the bijection of complements, and
stacking diagrams gives composition. Compare [the definition of PD][pd]
with [Geoffrey Powell's Definition 5.5][walled-brauer].

That brings me back to my second motivation. We've seen how to generate
extended Whitney homology by adding singletons. Can we use the Koszul
complexes in the walled Brauer literature to describe the relations
among those generators?

## Resources

- For a quick introduction to Lean, see my
  [earlier post on formal proofs](/blog/lean-formal-proofs).
- My thesis: [PDF][thesis-pdf] and [Verso textbook][book].
- The [interactive blueprint][blueprint] tracks the formalization's
  dependencies and progress.

[thesis-pdf]: https://ecommons.cornell.edu/server/api/core/bitstreams/c749bfe3-9841-4770-988b-96aff34fa987/content
[book]: https://aminsaied.github.io/thesis-lean/
[cef]: https://arxiv.org/html/1204.4533v4
[lean-library]: https://aminsaied.github.io/thesis-lean/docs/
[blueprint]: https://aminsaied.github.io/thesis-lean/blueprint/dep_graph_document.html
[blueprint-guide]: https://aminsaied.github.io/thesis-lean/blueprint/sect0001.html
[status]: https://aminsaied.github.io/thesis-lean/Formalization-status/Checked-now/#checked-now
[whitney-multiplicities]: https://aminsaied.github.io/thesis-lean/Extended-Whitney-homology/From-all-degrees-to-top-homology/#whitney-top-multiplicity
[whitney-generation]: https://aminsaied.github.io/thesis-lean/Extended-Whitney-homology/The-ordinary-FI-module/#whitney-ordinary-fi
[whitney-lie]: https://aminsaied.github.io/thesis-lean/docs/ThesisLean/Whitney/PartitionLowArityLie.html#ThesisLean.Whitney.PartitionLowArityLie.positiveRankHomologySignLieIso
[pd-source]: https://aminsaied.github.io/thesis-lean/PD-modules-and-two-dimensional-stability/Summary-and-source-guide/#pd-source-guide
[negative-rank]: https://aminsaied.github.io/thesis-lean/docs/ThesisLean/PD/NegativeRankCounterexample.html
[signed-rank]: https://aminsaied.github.io/thesis-lean/PD-modules-and-two-dimensional-stability/The-PD-stability-theorem/#pd-integer-rank-stability
[thesis-species]: https://ecommons.cornell.edu/server/api/core/bitstreams/c749bfe3-9841-4770-988b-96aff34fa987/content#page=138
[lie-stability]: https://aminsaied.github.io/thesis-lean/docs/ThesisLean/RepresentationTheory/Schur/LieCoefficientStability.html
[whitney-cores]: https://aminsaied.github.io/thesis-lean/Extended-Whitney-homology/Finite-covers-on-a-fixed-rank/#whitney-rank-covers
[pd]: https://aminsaied.github.io/thesis-lean/PD-modules-and-two-dimensional-stability/
[walled-brauer]: https://arxiv.org/html/2512.20274v1#S5.Thmthm5
[leanblueprint]: https://github.com/PatrickMassot/leanblueprint
[tao-blueprint]: https://terrytao.wordpress.com/2023/11/18/formalizing-the-proof-of-pfr-in-lean4-using-blueprint-a-short-tour/
[tao-math-2]: https://terrytao.wordpress.com/2026/10/10/math-2-0/
[verso]: https://verso.lean-lang.org/
[thesis-whitney-stability]: https://ecommons.cornell.edu/server/api/core/bitstreams/c749bfe3-9841-4770-988b-96aff34fa987/content#page=201
[thesis-ordinary-whitney]: https://ecommons.cornell.edu/server/api/core/bitstreams/c749bfe3-9841-4770-988b-96aff34fa987/content#page=202
[thesis-lie]: https://ecommons.cornell.edu/server/api/core/bitstreams/c749bfe3-9841-4770-988b-96aff34fa987/content#page=157
[hersh-reiner]: https://arxiv.org/html/1505.04196v3
[stanley-posets]: https://doi.org/10.1016/0097-3165(82)90017-6
