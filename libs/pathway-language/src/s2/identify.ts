/**
 * EXPERIMENTAL, NONCLINICAL. S2 candidate identification (contract §2, row S2).
 *
 * Pure: no I/O, no clock, no input mutation. Reads only S1's result and a supplied expansion.
 * Never reconstructs history, never reconsiders superseded or rejected revisions, never picks a
 * winner among possible currents, and applies no S5/S6 materiality filter.
 */
import type { KeyResolution, NodeRef, PossibleCurrent } from '../s1/types';
import { compareCodePoints, type JsonObject } from '../s1/resolve';
import { isObject, readCode, retainedPayload, type Read } from '../s1/payload';
import type { AnyCause, Code, KeyCandidacy, NodeCandidacy, PossibleCandidacy, S2Finding, S2Input, S2Result, ValueSetExpansion } from './types';

/** Invalid program or configuration input. Never used for patient-evidence problems. */
export class S2ConfigurationError extends Error {}

const CAUSE_ORDER: readonly AnyCause[] = ['Missing', 'Conflicting', 'Unavailable', 'Invalid']; // Stage A §4.1
/**
 * Identifier syntax for the fictional model (contract §2.3): a string with at least one character
 * outside Unicode White_Space. Never trimmed or otherwise normalized.
 */
const identifier = (v: unknown): v is string => typeof v === 'string' && /\P{White_Space}/u.test(v);

/**
 * Why a pinned expansion is invalid configuration (contract §2.3), or null if it is valid. Shared
 * with the compiler so a compiled program's value sets are exactly those S2 will accept.
 */
export function expansionProblem(pin: unknown, e: ValueSetExpansion): string | null {
  if (!identifier(pin)) return 'value-set pin must be a well-formed identifier';
  if (!e || e.id !== pin) return `expansion ${JSON.stringify(e?.id)} does not match pin ${JSON.stringify(pin)}`;
  if (!Array.isArray(e.coveredSystems) || !e.coveredSystems.every(identifier)) {
    return 'coveredSystems must be an array of well-formed identifiers';
  }
  if (!Array.isArray(e.expansion)) return 'expansion must be an array of codes';
  for (const c of e.expansion) {
    if (!isObject(c) || !identifier(c['system']) || !identifier(c['code'])) return `malformed expansion entry ${JSON.stringify(c)}`;
    if (!e.coveredSystems.includes(c['system'])) return `expansion code in uncovered system ${c['system']}`;
  }
  return null;
}

function checkExpansion(pin: unknown, e: ValueSetExpansion): void {
  const problem = expansionProblem(pin, e);
  if (problem) throw new S2ConfigurationError(problem);
}

function payloadOf(k: KeyResolution, node: NodeRef): JsonObject {
  const payload = retainedPayload(k, node);
  if (!payload) throw new S2ConfigurationError(`S1 result has no unique variant for node ${JSON.stringify(node)}`);
  return payload;
}

function classify(node: NodeRef, payload: JsonObject, e: ValueSetExpansion): NodeCandidacy {
  const findings: S2Finding[] = [];
  const concept = readCode(payload);
  let code: Code | null = null;
  if (concept.state === 'absent') findings.push({ cause: 'Missing', reason: 'FieldAbsent:concept' });
  else if (concept.state === 'malformed') findings.push({ cause: 'Invalid', reason: 'CodeMalformed' });
  else {
    const { system, code: value } = concept.value;
    if (system.state === 'absent') findings.push({ cause: 'Missing', reason: 'FieldAbsent:concept.system' });
    if (value.state === 'absent') findings.push({ cause: 'Missing', reason: 'FieldAbsent:concept.code' });
    // Text that is not a well-formed identifier is malformed here, like a value that is not text.
    const bad = (part: Read<string>) => part.state === 'malformed' || (part.state === 'present' && !identifier(part.value));
    if (bad(system) || bad(value)) findings.push({ cause: 'Invalid', reason: 'CodeMalformed' });
    if (system.state === 'present' && value.state === 'present' && identifier(system.value) && identifier(value.value)) code = { system: system.value, code: value.value };
  }
  if (!code) return { kind: 'node', node, candidacy: 'Unresolved', findings };
  // Membership is decidable only inside a covered system; an uncovered system is not nonmembership.
  if (!e.coveredSystems.includes(code.system)) {
    return { kind: 'node', node, candidacy: 'Unresolved', findings: [{ cause: 'Unavailable', reason: 'TerminologyUnavailable' }] };
  }
  const c = code;
  // Exact comparison of system and code: no normalization, synonyms or cross-system matching.
  return e.expansion.some((x) => x.system === c.system && x.code === c.code)
    ? { kind: 'node', node, candidacy: 'InDomain', reason: 'CodeInExpansion', code: c }
    : { kind: 'node', node, candidacy: 'OutOfDomain', reason: 'CodeNotInExpansion', code: c };
}

export function identifyCandidates(input: S2Input): S2Result {
  if (input?.s1?.experimental !== 'nonclinical-s1-v0') throw new S2ConfigurationError('s1 must be an experimental S1 result');
  checkExpansion(input.valueSet, input.expansion);

  const keys = input.s1.keys.map((k): KeyCandidacy => {
    let possible: readonly PossibleCurrent[] = [];
    if (k.status === 'Current' && k.current) possible = [{ kind: 'node', node: k.current }];
    else if (k.status === 'UnresolvedRevision') possible = k.possibleCurrent;
    // Retracted / NoRecord: no current revision, and no negative conclusion either.

    const possibilities = possible.map((p): PossibleCandidacy => (p.kind === 'node' ? classify(p.node, payloadOf(k, p.node), input.expansion) : { kind: p.kind }));
    const causes = new Set<AnyCause>(k.causes);
    for (const p of possibilities) if (p.kind === 'node' && p.candidacy === 'Unresolved') p.findings.forEach((f) => causes.add(f.cause));
    return {
      key: k.key,
      s1Status: k.status,
      inheritedCauses: k.causes,
      inheritedDefects: k.activeDefects,
      possibilities,
      candidate: possibilities.some((p) => p.kind === 'unknown' || (p.kind === 'node' && p.candidacy !== 'OutOfDomain')),
      causes: CAUSE_ORDER.filter((c) => causes.has(c)),
    };
  });

  return {
    experimental: 'nonclinical-s2-v0',
    valueSet: input.valueSet,
    keys: keys.sort((a, b) => compareCodePoints(a.key.source, b.key.source) || compareCodePoints(a.key.localId, b.key.localId)),
  };
}
