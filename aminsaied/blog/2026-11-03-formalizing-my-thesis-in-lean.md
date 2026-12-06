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

import {BlueprintFigure, TextbookFigure} from '@site/src/components/ThesisArticle';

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

The [published status chapter][status] distinguishes a checked statement from the additional identifications an application may require. For example, the book constructs the skeletal finite-set categories, their inclusion, and the principal free FI-module with its universal property. The live textbook and blueprint are the places to check the precise hypotheses and follow later developments.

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
[blueprint]: https://aminsaied.github.io/thesis-lean/blueprint/dep_graph_document.html
[status]: https://aminsaied.github.io/thesis-lean/Formalization-status/#formalization-status
[leanblueprint]: https://github.com/PatrickMassot/leanblueprint
[tao-blueprint]: https://terrytao.wordpress.com/2023/11/18/formalizing-the-proof-of-pfr-in-lean4-using-blueprint-a-short-tour/
[tao-math-2]: https://terrytao.wordpress.com/2026/10/10/math-2-0/
[verso]: https://verso.lean-lang.org/
[thesis-whitney-stability]: https://ecommons.cornell.edu/server/api/core/bitstreams/c749bfe3-9841-4770-988b-96aff34fa987/content#page=201
[thesis-ordinary-whitney]: https://ecommons.cornell.edu/server/api/core/bitstreams/c749bfe3-9841-4770-988b-96aff34fa987/content#page=202
[thesis-lie]: https://ecommons.cornell.edu/server/api/core/bitstreams/c749bfe3-9841-4770-988b-96aff34fa987/content#page=157
[hersh-reiner]: https://arxiv.org/html/1505.04196v3
[stanley-posets]: https://doi.org/10.1016/0097-3165(82)90017-6
