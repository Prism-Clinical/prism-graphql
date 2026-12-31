/**
 * EXPERIMENTAL, NONCLINICAL. What a preview package says about its undecided items (contract §7; R1 §4):
 * the marked outputs and the attributes that stay inspectable. Shared by the JSON compiler and the text
 * compiler. Declarations must be in dependency order, as both compilers produce them.
 */
import { compareCodePoints } from '../s1/resolve';
import type { JsonValue } from '../s1/types';
import type { CompiledProgram, Expr, PreviewMarker, QueryContract, RecommendationGroup } from './types';

/** The hole IDs a query contract contains: its whole-contract hole or its criterion holes, in that order. */
export function contractHoles(c: QueryContract): string[] {
  if (c.kind === 'hole') return [c.hole];
  if (c.kind === 'explicit-assertion-v0-incomplete') return [...c.disjointness.holes];
  return [];
}

/** Marked outputs (contract §7): a hole, or a reference to a marked output; attribute holes mark only themselves. */
export function markers(p: CompiledProgram): PreviewMarker[] {
  const marks = new Map<string, Set<string>>();
  const collect = (e: Expr, into: Set<string>): void => {
    if (e.form === 'hole') into.add(e.hole);
    else if (e.form === 'ref') marks.get(e.target)?.forEach((h) => into.add(h));
    else if (e.form === 'evidenceValue' || e.form === 'not') collect(e.arg, into);
    else e.args.forEach((x) => collect(x, into));
  };
  const out: PreviewMarker[] = [];
  const emit = (output: string, holes: Set<string>) => {
    if (holes.size > 0) out.push({ output, holes: [...holes].sort(compareCodePoints) });
  };
  for (const d of p.declarations) {
    if (d.kind === 'Recommendation') {
      // R1 §4 (D-R1-6): FP §7 per component; the applicability marks the indication; a safety hole
      // marks only the disposition. Nothing reads a Recommendation, so no mark is stored for it.
      const indication = new Set(marks.get(p.applicabilityId) ?? []);
      collect(d.indication, indication);
      const group = (g: RecommendationGroup) => {
        const s = new Set<string>();
        if (g.kind === 'hole') s.add(g.hole);
        else g.elements.forEach((e) => collect(e, s));
        return s;
      };
      const prerequisites = group(d.prerequisites);
      const exclusions = group(d.exclusions);
      const base = new Set([...indication, ...prerequisites, ...exclusions]);
      const disposition = new Set([...base, ...(d.safety.kind === 'hole' ? [d.safety.hole] : [])]);
      emit(`${d.id}.indication`, indication);
      emit(`${d.id}.prerequisites`, prerequisites);
      emit(`${d.id}.exclusions`, exclusions);
      emit(`${d.id}.baseEligibility`, base);
      emit(`${d.id}.disposition`, disposition);
      continue;
    }
    const set = new Set<string>();
    if (d.kind === 'Predicate') collect(d.expr, set);
    else if (d.kind === 'EvidenceQuery') contractHoles(d.contract).forEach((h) => set.add(h));
    else collect(d.status, set);
    marks.set(d.id, set);
    if (d.kind === 'Finding') {
      emit(`${d.id}.status`, set);
      if (d.urgency) emit(`${d.id}.urgency`, new Set([d.urgency.hole]));
    } else emit(d.id, set);
  }
  return out.sort((x, y) => compareCodePoints(x.output, y.output));
}

export function inspectable(p: CompiledProgram): { [output: string]: JsonValue } {
  const out: { [output: string]: JsonValue } = {};
  for (const d of [...p.declarations].sort((x, y) => compareCodePoints(x.id, y.id))) {
    if (d.kind === 'Recommendation') {
      out[`${d.id}.action`] = { kind: d.action.kind, text: d.action.text, cites: [...d.action.cites] };
      continue;
    }
    if (d.kind !== 'Finding') continue;
    out[`${d.id}.label`] = d.label;
    if (d.heading !== null) out[`${d.id}.heading`] = d.heading;
    if (d.cites.length > 0) out[`${d.id}.cites`] = [...d.cites];
  }
  return out;
}

