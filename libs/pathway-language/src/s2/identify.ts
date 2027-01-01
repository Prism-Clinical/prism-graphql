/**
 * EXPERIMENTAL, NONCLINICAL. S2 candidate identification (contract §2, row S2).
 *
 * Pure: no I/O, no clock, no input mutation. Reads only S1's result and a supplied expansion.
 * Never reconstructs history, never reconsiders superseded or rejected revisions, never picks a
 * winner among possible currents, and applies no S5/S6 materiality filter.
 */
import { quote } from '../quote';
import type { KeyResolution, NodeRef, PossibleCurrent } from '../s1/types';
import type { Payload } from '../s1/payload';
import { compareCodePoints } from '../s1/resolve';
import { isObject, readCodes, retainedPayload, type Read, type ReadCode } from '../s1/payload';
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
  if (!e || e.id !== pin) return `expansion ${quote(e?.id)} does not match pin ${quote(pin)}`;
  if (!Array.isArray(e.coveredSystems) || !e.coveredSystems.every(identifier)) {
    return 'coveredSystems must be an array of well-formed identifiers';
  }
  if (!Array.isArray(e.expansion)) return 'expansion must be an array of codes';
  for (const c of e.expansion) {
    if (!isObject(c) || !identifier(c['system']) || !identifier(c['code'])) return `malformed expansion entry ${quote(c)}`;
    if (!e.coveredSystems.includes(c['system'])) return `expansion code in uncovered system ${c['system']}`;
  }
  return null;
}

function checkExpansion(pin: unknown, e: ValueSetExpansion): void {
  const problem = expansionProblem(pin, e);
  if (problem) throw new S2ConfigurationError(problem);
}

function payloadOf(k: KeyResolution, node: NodeRef): Payload {
  const payload = retainedPayload(k, node);
  if (!payload) throw new S2ConfigurationError(`S1 result has no unique variant for node ${quote(node)}`);
  return payload;
}

/** One code: the code when both parts are well-formed identifiers, and otherwise why it cannot be read. */
function readable(given: ReadCode): { readonly code: Code | null; readonly findings: S2Finding[] } {
  const findings: S2Finding[] = [];
  const { system, code: value } = given;
  if (system.state === 'absent') findings.push({ cause: 'Missing', reason: 'FieldAbsent:concept.system' });
  if (value.state === 'absent') findings.push({ cause: 'Missing', reason: 'FieldAbsent:concept.code' });
  // Text that is not a well-formed identifier is malformed here, like a value that is not text.
  const bad = (part: Read<string>) => part.state === 'malformed' || (part.state === 'present' && !identifier(part.value));
  if (bad(system) || bad(value)) findings.push({ cause: 'Invalid', reason: 'CodeMalformed' });
  const ok = system.state === 'present' && value.state === 'present' && identifier(system.value) && identifier(value.value);
  return { code: ok ? { system: system.value, code: value.value } : null, findings };
}

/** What the codes of one record say, whichever record it is. */
type Judged<N = NodeCandidacy> = N extends NodeCandidacy ? Omit<N, 'kind' | 'node'> : never;

/**
 * Contract §2.3 for the codes of one record. One code is judged as it always was. For several (card P3.11a) the first line
 * that applies: a readable code in the expansion puts the record in the domain; else a readable code in a
 * covered system puts it out; else it is unresolved, with every cause found. The codes of one record describe
 * one fact, so an answer from a covered system is an answer about it. Comparison is exact, on system and code,
 * and the result names the first such code in the order sent. A code that cannot be read, or whose system is
 * not covered, never changes the first two lines: it is reported in `otherCodes`. `src/asks.ts` asks it too, for a
 * record that is not in the engine yet (card P3.11d).
 */
export function judgeCodes(concept: Read<readonly ReadCode[]>, e: ValueSetExpansion): Judged {
  if (concept.state === 'absent') return { candidacy: 'Unresolved', findings: [{ cause: 'Missing', reason: 'FieldAbsent:concept' }] };
  if (concept.state === 'malformed') return { candidacy: 'Unresolved', findings: [{ cause: 'Invalid', reason: 'CodeMalformed' }] };
  const findings: S2Finding[] = [];
  const add = (found: readonly S2Finding[]) => found.forEach((f) => findings.some((x) => x.cause === f.cause && x.reason === f.reason) || findings.push(f));
  let listed: Code | null = null;
  let unlisted: Code | null = null;
  for (const given of concept.value) {
    const { code, findings: unreadable } = readable(given);
    add(unreadable);
    if (!code) continue;
    // Membership is decidable only inside a covered system; an uncovered system is not nonmembership.
    if (!e.coveredSystems.includes(code.system)) add([{ cause: 'Unavailable', reason: 'TerminologyUnavailable' }]);
    // Exact comparison of system and code: no normalization, synonyms or cross-system matching.
    else if (e.expansion.some((x) => x.system === code.system && x.code === code.code)) listed ??= code;
    else unlisted ??= code;
  }
  // One code: today's result, with no member added. Several: what the other codes could not say goes with it.
  const other = findings.length > 0 ? { otherCodes: findings } : {};
  if (listed) return { candidacy: 'InDomain', reason: 'CodeInExpansion', code: listed, ...other };
  if (unlisted) return { candidacy: 'OutOfDomain', reason: 'CodeNotInExpansion', code: unlisted, ...other };
  return { candidacy: 'Unresolved', findings };
}

export function identifyCandidates(input: S2Input): S2Result {
  if (input?.s1?.experimental !== 'nonclinical-s1-v0') throw new S2ConfigurationError('s1 must be an experimental S1 result');
  checkExpansion(input.valueSet, input.expansion);

  const keys = input.s1.keys.map((k): KeyCandidacy => {
    let possible: readonly PossibleCurrent[] = [];
    if (k.status === 'Current' && k.current) possible = [{ kind: 'node', node: k.current }];
    else if (k.status === 'UnresolvedRevision') possible = k.possibleCurrent;
    // Retracted / NoRecord: no current revision, and no negative conclusion either.

    const possibilities = possible.map((p): PossibleCandidacy => (p.kind === 'node' ? ({ kind: 'node', node: p.node, ...judgeCodes(readCodes(payloadOf(k, p.node)), input.expansion) }) : { kind: p.kind }));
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
