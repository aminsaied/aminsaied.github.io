import {expansionFacts, expansionLessons} from './expansionLessons.mjs';

export const facts = {
  ...expansionFacts,
  'fb-identity-definition': {
    name: 'FB.id', kind: 'Definition', context: 'n : Nat, x : Fin n',
    statement: 'FB.id n x is defined to be x',
    meaning: 'The identity bijection returns its input. Unfolding a definition does not require a separate theorem.',
  },
  'inverse-source': {
    name: 'e.symm_apply_apply', kind: 'Given', context: 'e : FB.Hom m n, x : Fin m',
    application: 'e.symm_apply_apply x', statement: 'e.symm (e x) = x',
    meaning: 'Start in the source: go forward through e, then back through its inverse.',
    origin: 'Supplied by Lean\'s Equiv API. The full theorem name is Equiv.symm_apply_apply; the dotted form supplies e.',
  },
  'inverse-target': {
    name: 'e.apply_symm_apply', kind: 'Given', context: 'e : FB.Hom m n, y : Fin n',
    application: 'e.apply_symm_apply y', statement: 'e (e.symm y) = y',
    meaning: 'Start in the target: go backward through the inverse, then forward through e.',
    origin: 'The other inverse law from Equiv. Notice both the order of the operations and the type of the starting point.',
  },
  'fb-identity': {
    name: 'FB.id_apply', kind: 'Earned', earnedIn: 'fb-identity', context: 'n : Nat, x : Fin n',
    application: 'FB.id_apply n x', statement: 'FB.id n x = x',
    meaning: 'Replace an identity applied to a point by that point, even inside a larger expression.',
  },
  'fb-composition': {
    name: 'FB.comp_apply', kind: 'Given', context: 'f : FB.Hom a b, g : FB.Hom b c, x : Fin a',
    application: 'FB.comp_apply f g x', statement: 'FB.comp f g x = g (f x)',
    meaning: 'Expose what a composite bijection does to a point: first f, then g.',
  },
  'f-injective': {
    name: 'f.injective', kind: 'Given', context: 'f : FI.Hom l m, x y : Fin l\nh : f x = f y',
    application: 'f.injective h', statement: 'x = y',
    meaning: 'An embedding carries its injectivity proof. Feed it an equality of outputs to recover an equality of inputs.',
  },
  'g-injective': {
    name: 'g.injective', kind: 'Given', context: 'g : FI.Hom m n, u v : Fin m\nh : g u = g v',
    application: 'g.injective h', statement: 'u = v',
    meaning: 'The same principle for the second injection. The inputs u and v can themselves be expressions.',
  },
  'fi-identity': {
    name: 'FI.id_apply', kind: 'Given', context: 'n : Nat, x : Fin n',
    application: 'FI.id_apply n x', statement: 'FI.id n x = x',
    meaning: 'The identity embedding returns its input. This is the FI formula, not the FB formula.',
  },
  'fi-composition': {
    name: 'FI.comp_apply', kind: 'Given', context: 'f : FI.Hom a b, g : FI.Hom b c, x : Fin a',
    application: 'FI.comp_apply f g x', statement: 'FI.comp f g x = g (f x)',
    meaning: 'Expose a composite injection at a point. The inputs can be composite arrows or more complicated expressions.',
  },
  'forget-definition': {
    name: 'FI.ofFB', kind: 'Definition', context: 'e : FB.Hom m n',
    statement: 'FI.ofFB e := e.toEmbedding',
    meaning: 'Keep the forward function and its injectivity proof. The inverse is no longer part of the resulting data.',
  },
  'forget-application': {
    name: 'FI.ofFB_apply', kind: 'Earned', earnedIn: 'bridge-forget', context: 'e : FB.Hom m n, x : Fin m',
    application: 'FI.ofFB_apply e x', statement: 'FI.ofFB e x = e x',
    meaning: 'At a point, the underlying injection has exactly the same value as the original bijection.',
  },
};

export const tacticGuide = {
  change: {
    template: 'change ', purpose: 'Replace the goal by a definitionally equal way of writing the same proposition.',
    example: 'Goal: id x = x\nchange x = x\nNew goal: x = x',
    note: 'The new formulation must agree by unfolding definitions. change does not prove an arbitrary replacement goal or use an unproved mathematical identity.',
  },
  apply: {
    template: 'apply ', purpose: 'Use a theorem backward: match its conclusion to the goal, then prove the premises it requires.',
    example: 'Goal: a = b\nE : A ≃ B\napply E.injective\nNew goal: E a = E b',
    note: 'exact needs a complete proof of the goal. apply can leave a new goal for a missing argument such as an equality of images.',
  },
  rfl: {
    template: 'rfl', purpose: 'Close an equality whose two sides reduce to the same expression by definition.',
    example: 'example (a : Nat) : a = a := by\n  rfl',
    note: 'This is not a general equality solver. An arbitrary bijection and its inverse need an inverse law, not just unfolding.',
  },
  exact: {
    template: 'exact ', purpose: 'Give a proof whose type is exactly the current goal. A theorem applied to its arguments is such a proof.',
    example: 'example (P : Prop) (h : P) : P := by\n  exact h',
    note: 'P is a statement; h is a proof of P. After exact, put the proof expression, not the statement you want to prove.',
  },
  ext: {
    template: 'ext x', purpose: 'To compare two bijections or embeddings, compare their values at an arbitrary point named x.',
    example: 'Goal: f = g\next x\nNew goal: f x = g x',
    note: 'This changes the goal; it does not prove that the values are equal. That is your next task.',
  },
  rw: {
    template: 'rw []', purpose: 'Use an equality to replace its left-hand side by its right-hand side inside the goal.',
    example: 'example (a b : Nat) (h : a = b) :\n    a + 1 = b + 1 := by\n  rw [h]',
    note: 'Put theorem names inside the brackets. rw [first, second] applies them in order; separate rw lines let you inspect the intermediate goal.',
  },
  intro: {
    template: 'intro x y h', purpose: 'Name a universally quantified input or assume the premise of an implication. The remaining conclusion becomes your goal.',
    example: 'Goal: ∀ x y, f x = f y → x = y\nintro x y h\nNow h : f x = f y\nNew goal: x = y',
    note: 'For injectivity, the three names stand for two arbitrary points and a proof that their outputs agree.',
  },
  'simp only': {
    template: 'simp only []', purpose: 'Repeatedly simplify using the listed equalities. Unlike a single rewrite, this can clean up several nested occurrences.',
    example: 'example (a b c : Nat)\n    (h : a = b) (k : b = c) :\n    a + a = c + c := by\n  simp only [h, k]',
    note: 'The word only keeps the mathematical ingredients explicit. It still uses basic simplification, such as closing a reflexive equality.',
  },
};

export const lessons = {
  ...expansionLessons,
  'fb-identity': {
    short: 'Maps and points',
    mode: 'A first idea', focusTactic: 'rfl', title: 'What does it mean to prove an identity?',
    paragraphs: [
      'Fin n is Lean\'s type of n labeled points: 0 through n - 1. A term x : Fin n is one of those points. FB.Hom m n is a bijection between two such sets, packaged with its inverse and inverse laws.',
      'There are two different things here: an arrow, and the value of an arrow at a point. FB.id n is an arrow; FB.id n x is its value at x. Our first goal compares values, not whole arrows.',
    ],
    reading: [
      ['x : Fin n', 'x is a point in the n-element set. The colon reads "has type".'],
      ['FB.id n x', 'Apply the identity at size n to x. Spaces mean function application, not multiplication.'],
      ['rfl', 'If both sides are the same after unfolding definitions, this finishes the equality.'],
    ],
    example: {
      title: 'A smaller equality', code: 'example (a : Nat) : a = a := by\n  rfl',
      explanation: 'The statement follows the colon; the proof follows by. Here there is nothing to transform. Your challenge adds the name FB.id, whose definition returns the input unchanged.',
    },
    prediction: {
      question: 'Does checking all three points in the picture prove the result for every n?',
      choices: [
        {text: 'Yes, the picture checks the identity.', feedback: 'It checks one finite example. Our goal allows any n, including sizes not in the picture.'},
        {text: 'No, we need an argument for an arbitrary point.', correct: true, feedback: 'Exactly. The picture suggests the rule; the definition explains why it works for every n and every x.'},
      ],
    },
    factIds: ['fb-identity-definition'],
    takeaway: 'Distinguish a map from its value at a point. A definition can make an equality immediate.',
  },
  'fb-inverse': {
    short: 'Inverse laws',
    mode: 'A new tool', focusTactic: 'exact', title: 'An inverse comes with a promise',
    paragraphs: [
      'A bijection in Lean is an Equiv: a forward function, a backward function, and proofs that the two round trips do nothing. Those proofs are part of what it means to have a bijection. We are going to use that promise, not rediscover it from the picture.',
      'If e goes from Fin m to Fin n, then e.symm goes back from Fin n to Fin m. Starting with x in Fin m gives the trip e.symm (e x). Starting with y in Fin n gives a different-looking trip, e (e.symm y). Read the inside application first.',
    ],
    reading: [
      ['e.symm', 'The inverse bijection. This is a map, not a proof.'],
      ['e.symm_apply_apply', 'A named theorem from Lean\'s Equiv API: for any source point, going forward and then backward returns that point. The name is provided in your toolkit; you are not expected to guess it.'],
      ['e.symm_apply_apply x', 'Apply that theorem to the particular point x. The result is a proof of e.symm (e x) = x. The dotted notation has already supplied the bijection e.'],
      ['exact h', 'If h is a proof of exactly the statement currently required, exact h closes the goal. The expression after exact may be a theorem applied to arguments.'],
    ],
    example: {
      title: 'Worked example: start on the other side',
      code: 'example {m n : Nat} (e : FB.Hom m n)\n    (y : Fin n) : e (e.symm y) = y := by\n  exact e.apply_symm_apply y',
      explanation: 'Here y starts in the target, so the first move is backward. We choose apply_symm_apply, then supply y. Your challenge starts in the source instead: select the inverse law whose conclusion matches that journey.',
    },
    prediction: {
      question: 'A point y starts in Fin n. Which expression takes it back to Fin m?',
      choices: [
        {text: 'e y', feedback: 'e expects a point of Fin m. It goes toward Fin n, not back from it. Follow the domain and codomain, not just the letter names.'},
        {text: 'e.symm y', correct: true, feedback: 'Yes. The inverse has source Fin n and target Fin m. Applying e afterward completes the round trip in the worked example.'},
      ],
    },
    factIds: ['inverse-source', 'inverse-target'],
    takeaway: 'Choose a theorem by its statement and the types of its inputs, not by memorizing the spelling of its name.',
  },
  'fb-compose': {
    short: 'Comparing maps',
    mode: 'Put two ideas together', focusTactic: 'rw', title: 'From whole arrows to individual points',
    paragraphs: [
      'So far, our goals have compared points. This one compares two bijections. The principle of extensionality says that maps are equal when they agree on every input. In Lean, ext x turns this into a question about an arbitrary point x.',
      'Composition hides the route a point takes. The provided formula FB.comp_apply exposes that route; your earned identity theorem can then simplify a piece of it. Finding the right order is the mathematical work.',
    ],
    reading: [
      ['ext x', 'Replace the equality of bijections by equality of their values at x.'],
      ['FB.comp f g x = g (f x)', 'Composition is written in journey order: first f, then g. Function application is nested the other way around.'],
      ['rw [FB.id_apply]', 'Rewrite an occurrence of the identity applied to a point, even inside another function.'],
    ],
    example: {
      title: 'Worked example: simplify inside a function',
      code: 'example {m n : Nat} (f : FB.Hom m n)\n    (x : Fin m) : f (FB.id m x) = f x := by\n  rw [FB.id_apply]',
      explanation: 'The identity lemma replaces FB.id m x by x inside f. In your challenge that expression is still hidden inside a composite, and the goal concerns whole arrows. You will need to uncover it first.',
    },
    prediction: {
      question: 'After ext x, which fact first exposes the route inside FB.comp (FB.id m) f x?',
      choices: [
        {text: 'FB.id_apply', feedback: 'That fact simplifies an identity acting on a point. First expose where the composite applies that identity.'},
        {text: 'FB.comp_apply', correct: true, feedback: 'Yes. It reveals f (FB.id m x). Now the identity theorem has exactly the expression it needs.'},
      ],
    },
    factIds: ['fb-composition', 'fb-identity'],
    takeaway: 'Reduce an equality of maps to points, expose the construction, then use an earlier result.',
  },
  'fi-injective': {
    short: 'No collisions',
    mode: 'A new kind of arrow', focusTactic: 'intro', title: 'No collisions does not mean a way back',
    paragraphs: [
      'An injection never sends two different points to the same place. It need not reach every target point, so there may be no inverse defined on the entire target. Lean packages a function and its injectivity proof as an embedding, written with ↪.',
      'To prove injectivity, suppose two outputs agree and work backward. For a composite, the equality first has the shape g (f x) = g (f y). Decide which injection can use that equality, then use what remains.',
    ],
    reading: [
      ['Function.Injective f', 'The statement that f x = f y implies x = y for any two inputs.'],
      ['intro x y h', 'Choose arbitrary inputs x and y, and name their output equality h. The remaining goal is x = y.'],
      ['f.injective h', 'Feed an equality of f-outputs to the injectivity proof carried by f. It returns an equality of the inputs.'],
    ],
    example: {
      title: 'Worked example: undo just one injection',
      code: 'example {m n : Nat} (f : FI.Hom m n)\n    (a b : Fin m) (h : f a = f b) : a = b := by\n  exact f.injective h',
      explanation: 'The input to f.injective is a proof, h, not a point. In your challenge there are two injections. The proof produced by undoing one can become the input to the other.',
    },
    prediction: {
      question: 'You have h : g (f x) = g (f y). Which injectivity proof can use h first?',
      choices: [
        {text: 'f.injective', feedback: 'h is currently an equality of g-outputs, not f-outputs. Remove the outer layer first.'},
        {text: 'g.injective', correct: true, feedback: 'Yes. This produces f x = f y. That is precisely the input the other injectivity proof expects.'},
      ],
    },
    factIds: ['f-injective', 'g-injective'],
    takeaway: 'An injectivity proof transforms equal outputs into equal inputs. Such proofs can be composed too.',
  },
  'fi-identity': {
    short: 'A familiar strategy',
    mode: 'Use what you know', focusTactic: 'rw', title: 'The strategy travels with you',
    paragraphs: [
      'This is deliberately familiar. You already proved the corresponding identity law for bijections. Here the arrows are embeddings, but equality is still determined by values at points.',
      'Do not copy the old theorem names blindly: FB and FI have different arrow types. Use the same plan with the FI application formulas in your toolkit. No new tactic is needed.',
    ],
    reading: [
      ['FB.id_apply / FI.id_apply', 'The same mathematical pattern, for different definitions. Match the prefix to the expression in your goal.'],
      ['FI.comp_apply', 'Expose a composite injection at a point, just as you did for bijections.'],
    ],
    prediction: {
      question: 'Which equality should replace FI.id m x by x?',
      choices: [
        {text: 'FB.id_apply', feedback: 'That theorem talks about FB.id. Its left-hand side is not the expression in this goal.'},
        {text: 'FI.id_apply', correct: true, feedback: 'Exactly. The strategy is reusable, but its ingredients must have the right types and definitions.'},
      ],
    },
    factIds: ['fi-composition', 'fi-identity'],
    takeaway: 'Transfer a proof idea without confusing similar-looking definitions.',
  },
  'fi-associativity': {
    short: 'Reading composites',
    mode: 'Recognize a pattern', focusTactic: 'simp only', title: 'Parentheses are not a change of route',
    paragraphs: [
      'Associativity keeps the order of the arrows fixed. Whether you group the first two or the last two, a point still travels through f, then g, then h. This is not a claim that the arrows can be swapped.',
      'A pointwise comparison will contain several composites. You could expose each one separately. simp only [FI.comp_apply] repeats that one named simplification until there are no such applications left. The mathematics is the same; the bookkeeping is shorter.',
    ],
    reading: [
      ['FI.comp f g', 'Follow f, then g. Changing parentheses must not change this order.'],
      ['simp only [FI.comp_apply]', 'Simplify using the application formula you chose, rather than asking for unspecified library facts.'],
    ],
    example: {
      title: 'Worked example: one composite at a point',
      code: 'example {a b c : Nat} (f : FI.Hom a b)\n    (g : FI.Hom b c) (x : Fin a) :\n    FI.comp f g x = g (f x) := by\n  simp only [FI.comp_apply]',
      explanation: 'A single formula settles this small example. For associativity, first move from arrows to points, then use the formula on the nested composites.',
    },
    prediction: {
      question: 'After following f, then g, then h, where does x end up?',
      choices: [
        {text: 'h (g (f x))', correct: true, feedback: 'Yes. Read applications from the inside out. Both parenthesizations must lead to this expression.'},
        {text: 'f (g (h x))', feedback: 'That reverses the order. The arrows may not even have the right domains for that journey.'},
      ],
    },
    factIds: ['fi-composition'],
    takeaway: 'First understand what repeated rewriting should accomplish; then let a small, explicit simplifier do it.',
  },
  'bridge-forget': {
    short: 'Forgetting data',
    mode: 'A short conceptual stop', focusTactic: 'rfl', title: 'Forget data, not destinations',
    paragraphs: [
      'A bijection contains more information than an injection needs. Its forward function is already injective, so keeping that function and its injectivity proof gives an FI arrow.',
      'The original function does not stop being bijective. We simply stop carrying an inverse as part of the new arrow. This distinction between changing a map and changing how it is packaged is the whole point of this level.',
    ],
    reading: [
      ['e.toEmbedding', 'Keep the forward function of e and its injectivity proof. The result has an embedding type.'],
      ['FI.ofFB e', 'The thesis gives this operation a name. On points it uses exactly the same function as e.'],
    ],
    example: {
      title: 'A construction, rather than a proof',
      code: 'def forgetInverse {m n : Nat}\n    (e : FB.Hom m n) : FI.Hom m n :=\n  e.toEmbedding',
      explanation: 'Here the result is an arrow, not a proposition. The challenge asks you to prove something about the value of this construction. Think back to your first definition-based equality.',
    },
    prediction: {
      question: 'After forgetting the inverse, can two source points suddenly get the same image?',
      choices: [
        {text: 'Yes, because we discarded some information.', feedback: 'The forward function did not change, and its injectivity proof is retained. No new collisions can appear.'},
        {text: 'No, the forward function is unchanged.', correct: true, feedback: 'Right. We discarded inverse data, not the injectivity guarantee or the destinations of the points.'},
      ],
    },
    factIds: ['forget-definition'],
    takeaway: 'A forgetful construction can change the type of an object without changing its underlying action.',
  },
  'bridge-identity': {
    short: 'Functor laws',
    mode: 'Make the connection', focusTactic: 'rw', title: 'The bridge must respect doing nothing',
    paragraphs: [
      'A functor sends objects to objects and arrows to arrows, preserving identities and composition. Our object map keeps the same finite set. The arrow map is the forgetting operation you just explored.',
      'An FB identity and an FI identity live in different arrow types. To compare them, first send the FB identity across the bridge. Then test the two resulting FI arrows at a point. The needed application formulas are already available; there is no new tactic to learn.',
    ],
    reading: [
      ['FI.ofFB (FB.id n)', 'Build an identity in FB, then regard it as an FI arrow.'],
      ['FI.id n', 'Build the identity directly in FI. Now the two sides have the same type.'],
      ['FI.ofFB_apply', 'Remove the forgetting wrapper at a point, revealing which identity is underneath.'],
    ],
    prediction: {
      question: 'Why not start by writing FB.id n = FI.id n?',
      choices: [
        {text: 'They are different arrow types until we use FI.ofFB.', correct: true, feedback: 'Yes. The functor law compares two FI arrows, not an equivalence with an embedding.'},
        {text: 'The identities send points to different places.', feedback: 'They both leave points fixed. The obstacle is their types, not their destinations.'},
      ],
    },
    factIds: ['forget-application', 'fb-identity', 'fi-identity'],
    takeaway: 'A functor law compares two constructions with the same resulting type.',
  },
  'bridge-composition': {
    short: 'Two routes',
    mode: 'Put it all together', focusTactic: 'simp only', title: 'Two routes through the same square',
    paragraphs: [
      'This is a synthesis challenge. There is no new Lean command and no new application formula. The diagram presents two ways to build an FI arrow: compose in FB and then forget, or forget both arrows and compose in FI.',
      'Decide what each route does to an arbitrary point. Use the facts in your toolkit to expose the forward functions, and compare the results. The sample proof is still available, but first try making a plan in words.',
    ],
    reading: [
      ['FB.comp e f', 'Take the first arrow e and then the second arrow f, while still in FB.'],
      ['FI.comp (FI.ofFB e) (FI.ofFB f)', 'Cross the bridge with each arrow first, then compose in FI.'],
    ],
    prediction: {
      question: 'If this inclusion is a functor, must every FI arrow come from an FB arrow?',
      choices: [
        {text: 'Yes, preserving composition makes every arrow available.', feedback: 'The functor laws say how existing FB arrows are transported. They do not say the inclusion reaches every FI arrow.'},
        {text: 'No, an injection can leave target points unused.', correct: true, feedback: 'Exactly. An injection from two points into three is an FI arrow, but cannot come from a bijection between those sets.'},
      ],
    },
    factIds: ['forget-application', 'fb-composition', 'fi-composition'],
    takeaway: 'The two functor laws express compatibility of constructions. They do not assert that every target arrow has a preimage.',
  },
};
