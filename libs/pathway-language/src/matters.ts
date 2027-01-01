/**
 * EXPERIMENTAL, NONCLINICAL. What matters for one patient (SPEC R-FIX-5, card P6.9): the unknown evidence
 * and undecided items that could still change one finding or recommendation.
 *
 * Pure. P6.10 (undecided only where it matters, off until P6.8; `src/execute/execute.ts`) calls it, and P6.11
 * (questions only where they matter, `src/need.ts`, off until P6.8) does too, so that one function decides for both. It may list an item that could not
 * change the result (`X or not X`), and never leaves out one that could.
 */
import { contractHoles } from './compile/markers';
import type { CompiledPackage, Expr, PreviewPackage, RecommendationGroup } from './compile/types';

/** `Open`: not settled, because of unknown evidence, an undecided item, or both. */
export type EvaluatedValue = 'True' | 'False' | 'Open';

/** Taken from one run, never worked out again here. */
export interface EvaluatedValues {
  /** Every evidence item and condition, by ID. An evidence item with an undecided part is `Open`. */
  readonly declarations: ReadonlyMap<string, EvaluatedValue>;
  /**
   * Every `all`, `any` and `not`, by the package's own object and not by location: an overriding
   * recommendation puts `not X` at the location of `X`.
   */
  readonly conditions: ReadonlyMap<Expr, EvaluatedValue>;
}

/**
 * The names of the evidence and undecided items that matter to `output`, a finding or a recommendation. An
 * undecided part of an evidence item gives that part's name; `pkg.holes` tells the two kinds of name apart. Undecided urgency is not listed: it affects only the urgency.
 */
export function matters(pkg: CompiledPackage | PreviewPackage, output: string, values: EvaluatedValues): ReadonlySet<string> {
  const found = new Set<string>();
  const visited = new Set<string>();
  const byId = new Map(pkg.declarations.map((d) => [d.id, d]));

  const read = <K>(from: ReadonlyMap<K, EvaluatedValue>, key: K, what: string): EvaluatedValue => {
    const value = from.get(key);
    if (value === undefined) throw new Error(`invariant: the run has no value for ${what}`);
    return value;
  };
  const valueOf = (e: Expr): EvaluatedValue => {
    if (e.form === 'hole') return 'Open';
    if (e.form === 'ref') return read(values.declarations, e.target, `'${e.target}'`);
    if (e.form === 'evidenceValue') return valueOf(e.arg);
    return read(values.conditions, e, `the condition at ${e.location}`);
  };
  /** The path rule: go down only through what is open. */
  const walk = (e: Expr): void => {
    if (valueOf(e) !== 'Open') return;
    if (e.form === 'hole') found.add(e.hole);
    else if (e.form === 'ref') declaration(e.target);
    else if (e.form === 'evidenceValue' || e.form === 'not') walk(e.arg);
    else e.args.forEach(walk);
  };
  const declaration = (id: string): void => {
    if (visited.has(id)) return;
    visited.add(id);
    const d = byId.get(id);
    if (d?.kind === 'Predicate') walk(d.expr);
    else if (d?.kind === 'EvidenceQuery') {
      const holes = contractHoles(d.contract);
      (holes.length > 0 ? holes : [id]).forEach((name) => found.add(name));
    } else throw new Error(`invariant: '${id}' is read as a condition`);
  };

  const d = byId.get(output);
  if (d?.kind === 'Finding') walk(d.status);
  else if (d?.kind === 'Recommendation') {
    // The recommendation table. Each part is a condition of its own, so the path rule starts at the part.
    const settle = (parts: readonly EvaluatedValue[], decisive: 'True' | 'False'): EvaluatedValue =>
      parts.includes(decisive) ? decisive : parts.includes('Open') ? 'Open' : decisive === 'True' ? 'False' : 'True';
    const elements = (g: RecommendationGroup): readonly Expr[] => (g.kind === 'hole' ? [{ form: 'hole', hole: g.hole, location: g.location }] : g.elements);
    const indication: readonly Expr[] = [{ form: 'ref', target: pkg.applicabilityId, location: d.indication.location }, d.indication];
    const [requirements, exclusions] = [elements(d.prerequisites), elements(d.exclusions)];
    const indicated = settle(indication.map(valueOf), 'False');
    const required = settle(requirements.map(valueOf), 'False');
    const excluded = settle(exclusions.map(valueOf), 'True');
    if (indicated === 'False') return found;
    if (indicated === 'Open') indication.forEach(walk);
    if (excluded === 'True') return found;
    if (required === 'Open') requirements.forEach(walk);
    if (excluded === 'Open') exclusions.forEach(walk);
    // A false requirement already makes it not applicable, and no safety policy changes that.
    if (d.safety.kind === 'hole' && required !== 'False') found.add(d.safety.hole);
  } else throw new Error(`matters: '${output}' is not a finding or a recommendation of this package`);
  return found;
}
