/**
 * EXPERIMENTAL, NONCLINICAL. Public types of a compiled program (I1).
 *
 * Normative source: docs/superpowers/records/pathway-language/first-program-implementation-contract.md
 * §2 (declarations, forms, context), §6 (compile-time checks) and §7 (preview).
 * Compilation confers no clinical approval. No evaluation happens here.
 */
import type { Amount, HeldIn } from '../reading/steps';
import type { ValueSetExpansion } from '../s2/types';

export type ValueType = 'Decision' | 'Evidence<Boolean>';

/** A validated program-position expression (contract §2). `location` is where it is written, as `file:line:column`. */
export type Expr =
  | { readonly form: 'ref'; readonly target: string; readonly location: string }
  | { readonly form: 'evidenceValue'; readonly arg: Expr; readonly location: string }
  | { readonly form: 'all'; readonly args: readonly Expr[]; readonly location: string }
  /** `or` (P2.3). */
  | { readonly form: 'any'; readonly args: readonly Expr[]; readonly location: string }
  /** `not` (P2.3): swaps True and False and leaves Unknown as it is. */
  | { readonly form: 'not'; readonly arg: Expr; readonly location: string }
  | { readonly form: 'hole'; readonly hole: string; readonly location: string };

export interface HoleInfo {
  readonly id: string;
  /** The declared type, equal to its position's type. */
  readonly type: 'Decision' | 'EvidenceSelectionContract<Boolean>' | 'UrgencyRequirement' | 'SafetyRequirement';
  /** Records what is undecided; never executable meaning. */
  readonly explains: string;
  readonly cites: readonly string[];
  /** Pointer to the `hole` member. */
  readonly location: string;
}

/** `eq(c.<field>, <Enum>.<value>)` over one candidate (contract §3.1). */
export interface EnumCriterion {
  readonly field: string;
  readonly enumType: string;
  readonly value: string;
  readonly location: string;
}

export type EpisodeRule = 'same';
export type EncounterRule = 'same' | 'any';

/**
 * The kinds of disagreement between the records of one evidence item (SPEC R-FIX-4): the closed list that the
 * compiler, the engine and the printed output share. The kind says which classes the records fall in, and it
 * never says which record is right.
 */
export const DISAGREEMENT_KINDS = ['established-refuted', 'established-indeterminate', 'refuted-indeterminate'] as const;
export type DisagreementKind = (typeof DISAGREEMENT_KINDS)[number];

/**
 * The causes a provider's answer may settle (SPEC R-FIX-1), in the order they are kept. `conflicting` is one word
 * for all three kinds of disagreement: there is no word for a single kind. `indeterminate` covers only evidence
 * whose records all do neither.
 */
export const SETTLED_CAUSES = ['missing', 'conflicting', 'invalid', 'inadmissible', 'indeterminate'] as const;
export type SettledCause = (typeof SETTLED_CAUSES)[number];

/** Settings shared by the complete and the incomplete explicit-assertion-v0 contract. */
export interface ExplicitAssertionSettings {
  /**
   * `'0'` is the first policy, unchanged. `'1'` (card P6.3): records of more than one class disagree,
   * and the evidence is Unknown(Conflicting) with the kind. It is the default of a care plan that says nothing; a
   * care plan states another handling at the item (`use`, cards P6.7b and P6.7c).
   */
  readonly policyVersion: '0' | '1';
  /**
   * The causes the item's question may settle, in the order of `SETTLED_CAUSES` (card P6.4). Null when the item
   * has no question, and always under version '0'. Part of the contract identity, so an answer given under one
   * list cannot be used under another.
   */
  readonly settles: readonly SettledCause[] | null;
  readonly recordType: string;
  readonly sources: readonly string[];
  readonly valueSet: string;
  readonly authorityRule: string;
  /**
   * Which records count (P2.5). `episode: 'same'` admits records of the evaluation's episode. `encounter: 'same'`
   * admits those of its encounter, and `'any'` does not consult the encounter (today's episode-only rule).
   */
  readonly admissible: { readonly episode: EpisodeRule; readonly encounter: EncounterRule; readonly assertionKinds: readonly string[] };
  readonly location: string;
}

/**
 * A validated, complete explicit-assertion-v0 contract. Its disjointness obligation is proved:
 * compilation fails otherwise (EXCLUSIVE_BRANCH_OVERLAP / UNSUPPORTED_PROOF_FRAGMENT).
 */
export interface ExplicitAssertionContract extends ExplicitAssertionSettings {
  readonly kind: 'explicit-assertion-v0';
  readonly establishes: EnumCriterion;
  readonly refutes: EnumCriterion;
}

/** A whole criterion replaced by a `Decision` hole (preview only). `location` points to the `hole` member. */
export interface CriterionHole {
  readonly kind: 'hole';
  readonly hole: string;
  readonly location: string;
}

/** One criterion of an incomplete contract: a validated complete criterion, or a hole. */
export type CriterionSlot = { readonly kind: 'complete'; readonly criterion: EnumCriterion } | CriterionHole;

/**
 * An explicit-assertion-v0 contract with at least one whole-criterion hole. Produced only by
 * preview compilation and never present in a CompiledPackage. Every other setting is validated
 * exactly as for a complete contract.
 */
export interface IncompleteExplicitAssertionContract extends ExplicitAssertionSettings {
  readonly kind: 'explicit-assertion-v0-incomplete';
  readonly establishes: CriterionSlot;
  readonly refutes: CriterionSlot;
  /**
   * disjoint(establishes, refutes) cannot be proved while a criterion is a hole: `Pending`, never
   * proved, never an overlap. No value is assumed for the hole. `locations` are the obligation entries.
   */
  readonly disjointness: { readonly status: 'Pending'; readonly holes: readonly string[]; readonly locations: readonly string[] };
}

/** A whole-contract hole. */
export interface ContractHole {
  readonly kind: 'hole';
  readonly hole: string;
  readonly location: string;
}

export type QueryContract = ExplicitAssertionContract | IncompleteExplicitAssertionContract | ContractHole;

/** A validated `reading` (card P6.38; R-READ-1). No compiled program holds one yet (P6.43). */
export type ReadingContract = {
  readonly kind: 'single-quantity-v1';
  readonly recordType: string;
  readonly sources: readonly string[];
  readonly valueSet: string;
  readonly authorityRule: string;
  readonly admissible: ExplicitAssertionSettings['admissible'];
  /** The field that holds the number (R-READ-8). */
  readonly value: string;
  /** The unit and the step as written. `stepsOf` and `recordSteps` take every one that a contract has (R-READ-2). */
  readonly held: HeldIn;
  readonly use: 'agreed' | 'latest' | 'first';
  readonly location: string;
};

/** One end of a limit (card P6.41; R-LIM-7). */
export type LimitEndContract = {
  readonly comparison: '<' | '<=' | '>' | '>=';
  /** The value and the unit as the author wrote them. */
  readonly written: Amount;
  /** Whole numbers of the reading's steps, as text such as `'266'` or `'-1'`: `idHash` and JSON take no `bigint`. */
  readonly steps: string;
  /** The nearest value on each side of this end. */
  readonly nearestFalse: string;
  readonly nearestTrue: string;
  /** Where the amount is written. */
  readonly location: string;
};
/** A validated limit on a reading. One end for a comparison; two for an interval, the low end first. No compiled program holds one yet (P6.43). */
export type LimitContract = {
  /** The reading's name. */
  readonly reading: string;
  readonly ends: readonly LimitEndContract[];
  /** Where the whole limit is written. */
  readonly location: string;
};

/**
 * The optional provider-assessment descriptor of an EvidenceQuery (provider-assessment-loop B1-P1/P2,
 * B2b-P3). It says how to ask for a reported assertion, never how evidence makes the query true. Its
 * owner is the declaration that holds it, inside the authentic package; it carries no query
 * reference, contract copy or digest. `prompt` is the validated source text, unmodified.
 */
export interface AssessmentDescriptor {
  readonly prompt: string;
  readonly answerType: 'ReportedAssertion';
  /** The one fixed mapping of this increment, in its authored form. */
  readonly answers: {
    readonly affirmed: { readonly enum: 'AssertionValue.Affirmed' };
    readonly denied: { readonly enum: 'AssertionValue.Denied' };
  };
  /** Pointer to the `assessment` member: navigation only, not meaning (B1-P2). */
  readonly location: string;
}

/**
 * A Recommendation prerequisite or exclusion group (provider-assessment-loop R1 §2, D-R1-1): complete
 * Decision elements, possibly none (`[]` is an authored statement, not a default), or one hole
 * replacing the whole group. Lowering (P = all, X = any) belongs to the R3 reducer.
 */
export type RecommendationGroup =
  | { readonly kind: 'elements'; readonly elements: readonly Expr[]; readonly location: string }
  /** `location` points to the `hole` member. */
  | { readonly kind: 'hole'; readonly hole: string; readonly location: string };

/**
 * R1 §2 / D-R1-3: the explicit nonclinical statement that this experimental package declares no safety
 * checks (not clinical clearance), or a whole `SafetyRequirement` hole (preview only).
 */
export type RecommendationSafety =
  | { readonly kind: 'policy'; readonly policy: 'nonclinical-no-safety-checks@0'; readonly location: string }
  /** `location` points to the `hole` member. */
  | { readonly kind: 'hole'; readonly hole: string; readonly location: string };

/** `C` narrows the query contracts a package kind can hold (complete only, for a CompiledPackage). */
export type CompiledDeclaration<C extends QueryContract = QueryContract> =
  | {
      readonly kind: 'Predicate';
      readonly id: string;
      /** True for the program's required top-level applicability. */
      readonly applicability: boolean;
      readonly expr: Expr;
      readonly cites: readonly string[];
      readonly location: string;
    }
  | {
      readonly kind: 'EvidenceQuery';
      readonly id: string;
      readonly subject: 'patient';
      readonly output: 'Evidence<Boolean>';
      readonly contract: C;
      /**
       * Present only when authored. Omitted (not null) otherwise, so packages of programs without
       * one are unchanged; such a query stays valid but cannot be assessed.
       */
      readonly assessment?: AssessmentDescriptor;
      readonly cites: readonly string[];
      readonly location: string;
    }
  | {
      readonly kind: 'Finding';
      readonly id: string;
      readonly status: Expr;
      readonly label: string;
      readonly heading: string | null;
      readonly urgency: { readonly hole: string; readonly location: string } | null;
      readonly cites: readonly string[];
      readonly location: string;
    }
  | {
      /**
       * One fixed Education action (R1 §2, D-R1-1..4, D-R1-7). Evaluated by the program evaluator through
       * the R3 reducer in normal mode (R4) and, with R1 §4 component markers, in preview (R5). `id` (with the package ID) is the
       * declaration identity only, never a patient action instance, proposal or approval (D-R1-2).
       * Not referenceable: nothing reads it.
       */
      readonly kind: 'Recommendation';
      readonly id: string;
      /** Verbatim and never inspected by the engine. */
      readonly action: { readonly kind: 'Education'; readonly text: string; readonly cites: readonly string[] };
      /**
       * I_local as authored, or a whole Decision hole. The effective indication all(applicability,
       * indication) is bound by the compiler (derived edge to the applicability; Stage A §6.2).
       */
      readonly indication: Expr;
      readonly prerequisites: RecommendationGroup;
      readonly exclusions: RecommendationGroup;
      readonly safety: RecommendationSafety;
      readonly review: 'clinician_required';
      readonly cites: readonly string[];
      readonly location: string;
    };

export interface CompiledReference {
  readonly id: string;
  readonly file: string;
  readonly sha256: string;
  readonly lines: readonly [number, number];
  readonly quote: { readonly [line: string]: string };
  readonly location: string;
}

/**
 * reader → read, derived from authored references; `locations` are every authoring `ref` pointer. A
 * Recommendation also reads the applicability through the compiler binding (D-R1-7): that location is
 * its `indication` member, merged into the same single edge when an authored ref also reads it.
 */
export interface DependencyEdge {
  readonly reader: string;
  readonly read: string;
  readonly locations: readonly string[];
}

export interface PreviewMarker {
  /**
   * `<id>` for applicability, Predicate and EvidenceQuery; `<id>.status` / `<id>.<attribute>` for a
   * Finding; `<id>.indication|prerequisites|exclusions|baseEligibility|disposition` for a Recommendation.
   */
  readonly output: string;
  readonly holes: readonly string[];
}

/** Content shared by both package kinds. Declarations are in a deterministic topological order. */
export interface CompiledProgram<C extends QueryContract = QueryContract> {
  readonly packageId: string;
  /**
   * The version on the `library` line of a text program. Not part of any identity (R-ID-6). A case's `program` line is checked against it (R-CASE-8).
   */
  readonly libraryVersion?: string;
  /** Part of the identity of an evidence rule (card P4.6). */
  readonly languageVersion: 'ppl-2';
  readonly capabilityProfileVersion: 'ppl-core-v0';
  readonly applicabilityId: string;
  readonly declarations: readonly CompiledDeclaration<C>[];
  readonly references: readonly CompiledReference[];
  readonly valueSets: { readonly [id: string]: ValueSetExpansion };
  readonly dependencyEdges: readonly DependencyEdge[];
  readonly holes: readonly HoleInfo[];
}

/** A complete program. Only this kind may later be evaluated ordinarily. No clinical approval implied. */
export interface CompiledPackage extends CompiledProgram<ExplicitAssertionContract> {
  readonly kind: 'CompiledPackage';
  readonly experimental: 'nonclinical-ppl-compile-v0';
}

/** The authored texts a preview can show as they are: a finding's label, heading and citations, a recommendation's action. */
export type Inspectable = { readonly [output: string]: string | readonly string[] | Extract<CompiledDeclaration, { kind: 'Recommendation' }>['action'] };

/** A well-formed program accepted with its holes. Never publishable or clinically executable. */
export interface PreviewPackage extends CompiledProgram {
  readonly kind: 'PreviewPackage';
  readonly experimental: 'nonclinical-ppl-compile-v0';
  readonly publication: 'Blocked';
  readonly markers: readonly PreviewMarker[];
  /** Static attributes that stay inspectable: Finding `<id>.label`, `<id>.heading`, `<id>.cites`; Recommendation `<id>.action`. */
  readonly inspectable: Inspectable;
}
