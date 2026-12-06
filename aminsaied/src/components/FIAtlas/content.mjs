import {foundationInsertions, moduleLevels} from './expansion.mjs';

export const chapters = [
  {id: 'fb', number: '01', symbol: 'FB', title: 'Bijection grove', topic: 'Finite sets & bijections',
    description: 'Every point has a partner. Every journey has a way back.', color: 'green'},
  {id: 'fi', number: '02', symbol: 'FI', title: 'Injection ridge', topic: 'Make room to grow',
    description: 'Keep the old points distinct. Leave room for new ones.', color: 'blue'},
  {id: 'bridge', number: '03', symbol: 'FB → FI', title: 'The forgetting bridge', topic: 'Your first functor',
    description: 'Forget the inverse. Keep the structure.', color: 'gold'},
  {id: 'modules', number: '04', symbol: 'FI-Mod', title: 'The module workshop', topic: 'Put algebra at every size',
    description: 'Move vectors, keep coefficients, respect composition.', color: 'green'},
  {id: 'restriction', number: '05', symbol: 'Res', title: 'The symmetry gallery', topic: 'Retain the permutation actions',
    description: 'Same spaces. Fewer arrows. A coherent restriction.', color: 'blue'},
  {id: 'free', number: '06', symbol: 'M(m)', title: 'The generator forge', topic: 'Principal free FI-modules',
    description: 'Turn arrows into basis vectors. Let one generator lead the way.', color: 'gold'},
];

const step = (command, goal, explanation) => ({command, goal, explanation});

const foundations = [
  {
    id: 'fb-identity', chapter: 'fb', title: 'Right where you started', short: 'The identity',
    concept: 'Meet the category FB',
    introduction: 'Our objects are finite sets. In FB, an arrow pairs every source point with exactly one target point, leaving nothing out. The identity arrow leaves every point where it started.',
    task: 'Prove that the identity bijection sends a point x to x.',
    definition: 'FB.Hom m n := Fin m ≃ Fin n\nFB.id n := Equiv.refl (Fin n)',
    binders: '(n : Nat) (x : Fin n)',
    target: 'FB.id n x = x',
    context: 'n : Nat\nx : Fin n',
    diagram: 'identity', caption: 'Three points, three partners. The identity changes nothing.',
    reward: 'FB.id_apply', rewardText: 'You can now replace an identity map applied to a point by the point itself.',
    tools: ['rfl'],
    hints: ['Unfolding the identity gives the same expression on both sides.',
      'The tactic rfl closes an equality when both sides are equal by definition.'],
    steps: [step('rfl', null, 'The identity is defined to return its input.')],
  },
  {
    id: 'fb-inverse', chapter: 'fb', title: 'There and back again', short: 'The inverse',
    concept: 'A bijection remembers the way back',
    introduction: 'A bijection is more than an injective function: it has an inverse. Follow an arrow forward and its inverse backward, and you return to the original point.',
    task: 'Use the inverse law supplied by an equivalence e.',
    definition: 'e : FB.Hom m n\ne.symm : FB.Hom n m',
    binders: '{m n : Nat} (e : FB.Hom m n) (x : Fin m)',
    target: 'e.symm (e x) = x',
    context: 'm n : Nat\ne : FB.Hom m n\nx : Fin m',
    diagram: 'inverse', caption: 'Trace a colored point through e and back through its inverse.',
    reward: 'FB.inverse_apply', rewardText: 'A round trip through a bijection cancels. This is a game-local name for the inverse law.',
    tools: ['rfl', 'exact'],
    hints: ['An equivalence already carries a proof that its inverse undoes it.',
      'e.symm_apply_apply x has exactly the type of your goal. Supply it with exact.'],
    steps: [step('exact e.symm_apply_apply x', null, 'The inverse law supplies the required equality.')],
  },
  {
    id: 'fb-compose', chapter: 'fb', title: 'The first stepping stone', short: 'Composition',
    concept: 'Prove an equality of arrows',
    introduction: 'FB.comp f g means first f, then g. To show that two bijections are equal, it is enough to show that they agree at every point. Your identity lemma is about to become useful.',
    task: 'Show that taking the identity before f does not change the journey.',
    definition: 'FB.comp f g := f.trans g\nFB.comp_apply : FB.comp f g x = g (f x)',
    binders: '{m n : Nat} (f : FB.Hom m n)',
    target: 'FB.comp (FB.id m) f = f',
    context: 'm n : Nat\nf : FB.Hom m n',
    diagram: 'composition', caption: 'First stay put, then follow f. Compare this with following f directly.',
    reward: 'FB.id_comp', rewardText: 'You can remove an identity from the beginning of a composite bijection.',
    tools: ['rfl', 'exact', 'ext', 'rw'],
    hints: ['First turn equality of bijections into equality at a point, using ext x.',
      'Rewrite with FB.comp_apply, then use the FB.id_apply theorem you earned.'],
    steps: [
      step('ext x', 'FB.comp (FB.id m) f x = f x', 'Now it is enough to compare the two arrows at x.'),
      step('rw [FB.comp_apply, FB.id_apply]', null, 'Composition unfolds, and your first theorem removes the identity.'),
    ],
  },
  {
    id: 'fi-injective', chapter: 'fi', title: 'A little room to grow', short: 'Injections',
    concept: 'From bijections to injections',
    introduction: 'FI keeps the finite sets, but allows arrows that leave target points unused. They may not merge two source points. Composing two such arrows must still keep points distinct.',
    task: 'Prove that the composite of the injections f and g is injective.',
    definition: 'FI.Hom m n := Fin m ↪ Fin n\nf.injective : Function.Injective f',
    binders: '{l m n : Nat} (f : FI.Hom l m) (g : FI.Hom m n)',
    target: 'Function.Injective (fun x => g (f x))',
    context: 'l m n : Nat\nf : FI.Hom l m\ng : FI.Hom m n',
    diagram: 'injection', caption: 'Every source point has a distinct image. Hollow target points are unused.',
    reward: 'FI.composite_injective', rewardText: 'Two injections compose to an injection. This game-local lemma explains why FI composition works.',
    tools: ['rfl', 'exact', 'ext', 'rw', 'intro'],
    hints: ['Injectivity means that equal outputs imply equal inputs. Introduce x, y and their output equality h.',
      'Undo g using g.injective h, then undo f using f.injective.'],
    steps: [
      step('intro x y h', 'x = y', 'You now have h : g (f x) = g (f y). Work backward through the two injections.'),
      step('exact f.injective (g.injective h)', null, 'Neither injection can have merged the original points.'),
    ],
  },
  {
    id: 'fi-identity', chapter: 'fi', title: 'An old friend', short: 'Identity, again',
    concept: 'Reuse a proof technique',
    introduction: 'The arrows have changed, but the strategy has not. An injection is determined by what it does to points, just like a bijection. Use the same pointwise proof you discovered in the grove.',
    task: 'Show that the identity followed by an injection is that injection.',
    definition: 'FI.id n := Function.Embedding.refl (Fin n)\nFI.comp f g := f.trans g\nFI.id_apply : FI.id n x = x\nFI.comp_apply : FI.comp f g x = g (f x)',
    binders: '{m n : Nat} (f : FI.Hom m n)',
    target: 'FI.comp (FI.id m) f = f',
    context: 'm n : Nat\nf : FI.Hom m n',
    diagram: 'injection', caption: 'Keeping a point fixed before the injection does not alter its destination.',
    reward: 'FI.id_comp', rewardText: 'The identity law now works for injections, too.',
    tools: ['rfl', 'exact', 'ext', 'rw', 'intro'],
    hints: ['The statement concerns arrows, so begin with ext x.',
      'The FI analogues of the two application formulas are available in your toolkit.'],
    steps: [
      step('ext x', 'FI.comp (FI.id m) f x = f x', 'Compare the values at an arbitrary source point.'),
      step('rw [FI.comp_apply, FI.id_apply]', null, 'The pointwise formulas remove the identity.'),
    ],
  },
  {
    id: 'fi-associativity', chapter: 'fi', title: 'One journey, two readings', short: 'Associativity',
    concept: 'The category laws come together',
    introduction: 'Three arrows can be grouped in two ways. The parentheses change how we describe the journey, not where a point ends up. Both routes send x to h (g (f x)).',
    task: 'Prove associativity of FI composition.',
    definition: 'FI.comp_apply : FI.comp f g x = g (f x)',
    binders: '{k l m n : Nat}\n    (f : FI.Hom k l) (g : FI.Hom l m) (h : FI.Hom m n)',
    target: 'FI.comp (FI.comp f g) h = FI.comp f (FI.comp g h)',
    context: 'k l m n : Nat\nf : FI.Hom k l\ng : FI.Hom l m\nh : FI.Hom m n',
    diagram: 'associativity', caption: 'The same three arrows, in the same order. Only the parentheses move.',
    reward: 'FI.comp_assoc', rewardText: 'You can regroup a chain of injections without changing its composite.',
    tools: ['rfl', 'exact', 'ext', 'rw', 'intro', 'simp only'],
    hints: ['Reduce the equality of arrows to a pointwise equality.',
      'simp only [FI.comp_apply] repeatedly applies just the composition formula.'],
    steps: [
      step('ext x', 'FI.comp (FI.comp f g) h x = FI.comp f (FI.comp g h) x', 'Both sides follow f, then g, then h.'),
      step('simp only [FI.comp_apply]', null, 'Both descriptions reduce to h (g (f x)).'),
    ],
  },
  {
    id: 'bridge-forget', chapter: 'bridge', title: 'Travel a little lighter', short: 'Forget the inverse',
    concept: 'Every bijection is an injection',
    introduction: 'A bijection already knows that distinct points stay distinct. We can forget its inverse and keep an injection. The points and their destinations do not change.',
    task: 'Show that forgetting the inverse preserves the value at x.',
    definition: 'FI.ofFB e := e.toEmbedding',
    binders: '{m n : Nat} (e : FB.Hom m n) (x : Fin m)',
    target: 'FI.ofFB e x = e x',
    context: 'm n : Nat\ne : FB.Hom m n\nx : Fin m',
    diagram: 'forget', caption: 'Toggle the return arrows. The forward mapping stays exactly the same.',
    reward: 'FI.ofFB_apply', rewardText: 'You can move between a bijection and its underlying injection in pointwise calculations.',
    tools: ['rfl', 'exact', 'ext', 'rw', 'intro', 'simp only'],
    hints: ['The underlying function is unchanged by toEmbedding.',
      'The two sides are equal by definition. No rewriting is needed.'],
    steps: [step('rfl', null, 'Forgetting the inverse does not change the forward function.')],
  },
  {
    id: 'bridge-identity', chapter: 'bridge', title: 'Carry the identity across', short: 'Preserve identities',
    concept: 'The first functor law',
    introduction: 'A functor between categories must preserve identities. You already know how identities act in FB and FI, and you just learned how forgetting acts on points. Put those facts together.',
    task: 'Prove that the FB identity becomes the FI identity.',
    definition: 'FI.ofFB : FB.Hom m n → FI.Hom m n',
    binders: '(n : Nat)',
    target: 'FI.ofFB (FB.id n) = FI.id n',
    context: 'n : Nat',
    diagram: 'identity', caption: 'The identity crosses the bridge unchanged.',
    reward: 'FI.ofFB_id', rewardText: 'The inclusion preserves identities: the first of the two functor laws.',
    tools: ['rfl', 'exact', 'ext', 'rw', 'intro', 'simp only'],
    hints: ['Compare the two injections at a point with ext x.',
      'Use FI.ofFB_apply, your first FB identity lemma, and the FI identity formula.'],
    steps: [
      step('ext x', 'FI.ofFB (FB.id n) x = FI.id n x', 'Reduce the functor law to an equality of values.'),
      step('rw [FI.ofFB_apply, FB.id_apply, FI.id_apply]', null, 'Both sides become x. The identity is preserved.'),
    ],
  },
  {
    id: 'bridge-composition', chapter: 'bridge', title: 'A bridge between worlds', short: 'Preserve composition',
    concept: 'The second functor law',
    introduction: 'There are two routes: compose the bijections and then forget, or forget each inverse and then compose the injections. A functor promises that these routes agree.',
    task: 'Prove that forgetting commutes with composition.',
    definition: 'FI.ofFB (FB.comp e f)\nFI.comp (FI.ofFB e) (FI.ofFB f)',
    binders: '{l m n : Nat} (e : FB.Hom l m) (f : FB.Hom m n)',
    target: 'FI.ofFB (FB.comp e f) = FI.comp (FI.ofFB e) (FI.ofFB f)',
    context: 'l m n : Nat\ne : FB.Hom l m\nf : FB.Hom m n',
    diagram: 'square', caption: 'Across then down, or down then across: the functor square commutes.',
    reward: 'FI.ofFB_comp', rewardText: 'Together with the identity law, this supplies the laws for the inclusion functor FB → FI.',
    tools: ['rfl', 'exact', 'ext', 'rw', 'intro', 'simp only'],
    hints: ['Start pointwise. Both routes should send x to f (e x).',
      'Simplify using only FI.ofFB_apply, FB.comp_apply and FI.comp_apply.'],
    steps: [
      step('ext x', 'FI.ofFB (FB.comp e f) x = FI.comp (FI.ofFB e) (FI.ofFB f) x', 'The two categorical routes can now be compared at x.'),
      step('simp only [FI.ofFB_apply, FB.comp_apply, FI.comp_apply]', null, 'Both routes give f (e x). You have completed these chapters.'),
    ],
  },
];

export const legacyLevelIds = foundations.map(({id}) => id);
const foundationTrail = foundations.flatMap((level, index) => [
  {...level, kind: 'proof', requires: index ? [foundations[index - 1].id] : []},
  ...(foundationInsertions[level.id] ?? []),
]);
export const levels = [...foundationTrail, ...moduleLevels.map((level, index) => ({
  kind: 'proof', ...level,
  requires: level.requires ?? [index ? moduleLevels[index - 1].id : foundationTrail.at(-1).id],
}))];
export const proofLevels = levels.filter((level) => level.kind === 'proof');
export const levelById = Object.fromEntries(levels.map((level) => [level.id, level]));
export const sampleProof = (level) => {
  if (level.kind !== 'proof') throw new Error('A visual construction has no Lean sample proof.');
  return level.steps.map(({command}) => command).join('\n');
};
export const chapterLevels = (chapter) => levels.filter((level) => level.chapter === chapter);

const pointwiseEndings = {
  'fb-compose': [
    step('rw [FB.comp_apply]', 'f (FB.id m x) = f x', 'Composition is now expressed as successive applications.'),
    step('rw [FB.id_apply]', null, 'The identity inside f disappears.'),
  ],
  'fi-identity': [
    step('rw [FI.comp_apply]', 'f (FI.id m x) = f x', 'Expose where the identity acts inside the composite.'),
    step('rw [FI.id_apply]', null, 'The FI identity formula leaves equal values on both sides.'),
  ],
  'fi-associativity': [
    step('rw [FI.comp_apply]', 'h (FI.comp f g x) = FI.comp f (FI.comp g h) x', 'Expose the outer composite on the left.'),
    step('rw [FI.comp_apply]', 'h (g (f x)) = FI.comp f (FI.comp g h) x', 'The left-hand route is now explicit.'),
    step('rw [FI.comp_apply]', 'h (g (f x)) = FI.comp g h (f x)', 'Now expose the outer composite on the right.'),
    step('rw [FI.comp_apply]', null, 'Both routes finish at h (g (f x)).'),
  ],
  'bridge-identity': [
    step('rw [FI.ofFB_apply]', 'FB.id n x = FI.id n x', 'Forgetting has exposed the original FB identity.'),
    step('rw [FB.id_apply]', 'x = FI.id n x', 'The FB identity returns x.'),
    step('rw [FI.id_apply]', null, 'The FI identity returns the same point.'),
  ],
  'bridge-composition': [
    step('rw [FI.ofFB_apply]', 'FB.comp e f x = FI.comp (FI.ofFB e) (FI.ofFB f) x', 'Expose the FB composite on the left.'),
    step('rw [FB.comp_apply]', 'f (e x) = FI.comp (FI.ofFB e) (FI.ofFB f) x', 'The left-hand route is now f (e x).'),
    step('rw [FI.comp_apply]', 'f (e x) = FI.ofFB f (FI.ofFB e x)', 'The right-hand route applies the two underlying injections.'),
    step('rw [FI.ofFB_apply]', 'f (e x) = f (FI.ofFB e x)', 'The outer injection has the same value as its bijection.'),
    step('rw [FI.ofFB_apply]', null, 'The inner injection does too. Both routes give f (e x).'),
  ],
};

export function proofPaths(level) {
  if (level.kind !== 'proof') return [];
  const paths = [level.steps, ...(level.alternatives ?? [])];
  if (level.id === 'fb-inverse') {
    paths.push([step('exact Equiv.symm_apply_apply e x', null, level.steps[0].explanation)]);
  }
  const ending = pointwiseEndings[level.id];
  if (ending) {
    paths.push([level.steps[0], ...ending]);
    // These particular pointwise goals all reduce to the same function value.
    for (const path of [...paths]) {
      for (let length = 1; length < path.length; length += 1) {
        paths.push([...path.slice(0, length), step('rfl', null, 'The remaining pointwise equality holds by definition.')]);
      }
    }
  }
  return paths;
}
