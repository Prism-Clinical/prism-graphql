/**
 * EXPERIMENTAL, NONCLINICAL. Independent tests of the compiler, on text programs (P5.2). Each was a test of the
 * JSON compiler and keeps its purpose; the program it compiles is now a short complete text program with one
 * change, and a place is `line:column` in that text, found by what is written there. Tests of mistakes that
 * text cannot express are listed, with the reason for each, at the end of this file.
 */
import { readFileSync } from 'fs';
import { join } from 'path';
import {
  CriteriaConfigurationError,
  QuerySelectionConfigurationError,
  compileText,
  compileTextPreview,
  experimentalClassifyRecord,
  experimentalEvaluateCriteria,
  experimentalExecutePreviewWithSuppliedQueryResults,
  experimentalExecuteWithSuppliedQueryResults,
  experimentalPossibleClasses,
  experimentalSelectForQuery,
  type CompiledPackage,
  type IncompleteExplicitAssertionContract,
  type PreviewPackage,
} from '../index';
import { FIXTURE_DIR } from './support/fixture-runner';
import { location, parts, place, problems, program, statements, undecided, written, type Parts } from './support/programs';

type J = { [k: string]: any };
const FILE = 'x.ppl';
const compile = (source: string) => compileText(source, FILE);
const preview = (source: string) => compileTextPreview(source, FILE);
type Result = ReturnType<typeof compile> | ReturnType<typeof preview>;
const diags = (r: Result) => problems(r.diagnostics);
const edges = (r: Result) => ('package' in r ? r.package.dependencyEdges : []).map((e) => `${e.reader}->${e.read}`).sort();
/** Where a diagnostic is expected: the text written there, the nth time it is written (from 0), or just after it. */
type Where = string | { text: string; nth?: number; after?: boolean };
const at = (source: string, where: Where): string => {
  if (typeof where === 'string') return place(source, where);
  const [line, column] = place(source, where.text, where.nth ?? 0).split(':').map(Number) as [number, number];
  return `${line}:${column + (where.after ? where.text.length : 0)}`;
};
/** Both modes fail with exactly these diagnostics, each at the place where the named text is written. */
function invalid(source: string, ...expected: [code: string, where: Where][]): void {
  const c = compile(source);
  const v = preview(source);
  expect(c.outcome).toBe('CompileFailure');
  expect(v.outcome).toBe('CompileFailure');
  expect('package' in c || 'package' in v).toBe(false);
  expect(diags(c).sort()).toEqual(expected.map(([code, where]) => [code, at(source, where)]).sort());
  expect(diags(v)).toEqual(diags(c));
}
/** `invalid` on the complete program after one change. */
const bad = (change: (p: Parts) => void, ...expected: [code: string, where: Where][]): void => invalid(program(change), ...expected);
const compiled = (source: string): CompiledPackage => {
  const r = compile(source);
  if (r.outcome !== 'Compiled') throw new Error(`did not compile: ${JSON.stringify(r.diagnostics)}`);
  return r.package;
};
const previewed = (source: string): PreviewPackage => {
  const r = preview(source);
  if (r.outcome !== 'PreviewPackage') throw new Error(`preview failed: ${JSON.stringify(r.diagnostics)}`);
  return r.package;
};
const frozenDeep = (v: unknown): boolean => v === null || typeof v !== 'object' || (Object.isFrozen(v) && Object.values(v as object).every(frozenDeep));

describe('I1 compiler: complete programs', () => {
  it('compiles a complete program, derives reader -> read edges, orders dependencies first', () => {
    const r = compile(program());
    expect(r.diagnostics).toEqual([]);
    expect(r.outcome).toBe('Compiled');
    expect(edges(r)).toEqual(['fd->pv', 'fd->scope', 'pv->ev']);
    if (r.outcome !== 'Compiled') return;
    const pos = (id: string) => r.package.declarations.findIndex((d) => d.id === id);
    expect(pos('ev')).toBeLessThan(pos('pv'));
    expect(pos('pv')).toBeLessThan(pos('fd'));
    expect(pos('scope')).toBeLessThan(pos('fd'));
    expect(r.package).toMatchObject({ kind: 'CompiledPackage', applicabilityId: 'scope', holes: [] });
    const q = r.package.declarations.find((d) => d.id === 'ev');
    expect(q).toMatchObject({ contract: { kind: 'explicit-assertion-v0', establishes: { field: 'assertion', value: 'Affirmed' }, refutes: { value: 'Denied' } } });
    // P2.5: what is admitted is a typed word, not a copy of what was written.
    expect(q && q.kind === 'EvidenceQuery' && q.contract.kind === 'explicit-assertion-v0' && q.contract.admissible.encounter).toEqual('same');
  });

  it('is independent of declaration order and identifiers (forward references allowed)', () => {
    const base = compiled(program());
    const p = parts();
    const reordered = compiled([...p.header, ...statements(p).reverse(), ''].join('\n'));
    expect(reordered.declarations.map((d) => d.id)).toEqual(base.declarations.map((d) => d.id));
    expect(reordered.dependencyEdges.map((e) => `${e.reader}->${e.read}`)).toEqual(base.dependencyEdges.map((e) => `${e.reader}->${e.read}`));
    const renamed = program().replace(/"ev"/g, '"query.z"').replace(/"pv"/g, '"pred.a"');
    expect(edges(compile(renamed))).toEqual(['fd->pred.a', 'fd->scope', 'pred.a->query.z']);
  });

  it('deduplicates repeated edges but keeps every authoring location', () => {
    const source = program((p) => (p.finding.head = 'finding "fd": "pv" and "scope" and "pv"'));
    const e = compiled(source).dependencyEdges.filter((x) => x.reader === 'fd' && x.read === 'pv');
    expect(e).toEqual([{ reader: 'fd', read: 'pv', locations: [`${FILE}:${at(source, '"pv" and "scope"')}`, `${FILE}:${at(source, { text: '"pv" and "scope" and ', after: true })}`] }]);
  });

  it('never turns citations or context bindings into executable edges', () => {
    expect(edges(compile(program()))).not.toContain('fd->ref-1');
    expect(edges(compile(program())).some((e) => e.includes('ctx.') || e.includes('episode') || e.includes('encounter'))).toBe(false);
  });
});

describe('I1 compiler: packages are frozen (review of 3ecd664)', () => {
  it('results are deep-frozen at runtime; mutation attempts throw', () => {
    const holed = program((p) => {
      p.undecided.push(undecided('H-A', 'Boolean'));
      p.applicability = 'applicability "scope": undecided "H-A"';
    });
    const c = compile(program());
    const v = preview(holed);
    const h = compile(holed);
    const f = compile(program((p) => (p.applicability = null)));
    expect([c.outcome, v.outcome, h.outcome, f.outcome]).toEqual(['Compiled', 'PreviewPackage', 'CompileFailure', 'CompileFailure']);
    for (const r of [c, v, h, f]) expect(frozenDeep(r)).toBe(true);
    if (c.outcome !== 'Compiled') throw new Error('expected Compiled');
    expect(() => (c.package.declarations as unknown[]).push({})).toThrow(TypeError);
    expect(() => ((c.package.valueSets as J)['vs/alpha@3'].expansion = [])).toThrow(TypeError);
  });

  it.each(['__proto__', 'constructor', 'toString', 'hasOwnProperty'])('value-set and declaration identifier %j survive compilation and serialization as own keys', (name) => {
    const pkg = compiled(
      program((p) => {
        p.definitions[1] = `valueset "VS": '${name}'`;
        p.definitions[2] = `expansion "VS" covers "cs" codes { 'c1' from "cs" }`;
        p.evidence.concept = 'concept in "VS"';
        p.define = `define "${name}": "ev".value`;
        p.finding.head = `finding "fd": "scope" and "${name}"`;
      }),
    );
    const vs = pkg.valueSets;
    expect(Object.prototype.hasOwnProperty.call(vs, name)).toBe(true);
    expect(Object.keys(vs)).toEqual([name]);
    const roundTrip = JSON.parse(JSON.stringify(vs));
    expect(Object.prototype.hasOwnProperty.call(roundTrip, name)).toBe(true);
    expect(roundTrip[name]).toEqual({ id: name, expansion: [{ system: 'cs', code: 'c1' }], coveredSystems: ['cs'] });
    expect(pkg.declarations.map((d) => d.id)).toContain(name);
    expect(pkg.dependencyEdges.map((e) => `${e.reader}->${e.read}`)).toEqual(expect.arrayContaining([`fd->${name}`, `${name}->ev`]));
  });
});

describe('I1 compiler: source structure', () => {
  it('missing applicability is MISSING_CLAUSE at the library line and is never defaulted', () => {
    bad((p) => {
      p.applicability = null;
      p.finding.head = 'finding "fd": "pv"';
    }, ['MISSING_CLAUSE', 'library']);
    // A reference naming no declaration is its own error, not a cascade.
    bad((p) => (p.applicability = null), ['MISSING_CLAUSE', 'library'], ['UNDEFINED_REFERENCE', '"scope"']);
  });
  it('unsupported language version is UNSUPPORTED_LANGUAGE_VERSION', () => {
    bad((p) => (p.header[0] = 'ppl 3'), ['UNSUPPORTED_LANGUAGE_VERSION', '3']);
    bad((p) => (p.header[0] = 'ppl 1'), ['UNSUPPORTED_LANGUAGE_VERSION', '1']);
  });
  it('unknown clauses, forms and statements are SYNTAX_ERROR', () => {
    bad((p) => (p.define += '\n  weight 2'), ['SYNTAX_ERROR', 'weight']);
    bad((p) => (p.define = 'define "pv": maybe "ev"'), ['SYNTAX_ERROR', { text: '"ev"', nth: 1 }]);
    bad((p) => (p.define = 'widget "pv": "ev".value'), ['SYNTAX_ERROR', 'widget']);
    bad((p) => p.more.push('layout { }'), ['SYNTAX_ERROR', 'layout']);
  });
  it('a known form that is not built yet is NOT_AVAILABLE_YET', () => {
    bad((p) => p.more.push('known "r": "ev" false when missing'), ['NOT_AVAILABLE_YET', '"r"']);
    // A bare recommendation lacks its required clauses: nothing is defaulted.
    const r = compile(program((p) => p.more.push('recommendation "r" review clinician')));
    expect(r.outcome).toBe('CompileFailure');
    expect(new Set(r.diagnostics.map((d) => d.code))).toEqual(new Set(['MISSING_CLAUSE']));
    expect(r.diagnostics.length).toBeGreaterThanOrEqual(6);
    expect(new Set(r.diagnostics.map((d) => d.rule))).toEqual(new Set(['r']));
  });
  it('prose where an expression is required is SYNTAX_ERROR', () => {
    bad((p) => (p.define = `define "pv": 'the evidence is positive'`), ['SYNTAX_ERROR', `'the evidence is positive'`]);
    bad((p) => (p.evidence.established = `established when 'assertion is affirmed'`), ['SYNTAX_ERROR', `'assertion is affirmed'`]);
  });
  it('citation field shapes are checked; files are not read', () => {
    bad((p) => (p.definitions[3] = p.definitions[3]!.replace(/sha256 '[a]+'/u, "sha256 'xyz'")), ['SYNTAX_ERROR', `'xyz'`]);
    bad((p) => (p.definitions[3] = p.definitions[3]!.replace("quote line 3 'line three'", "quote line 9 'out of range'")), ['SYNTAX_ERROR', { text: 'quote line ', after: true }]);
    expect(compile(program((p) => (p.definitions[3] = p.definitions[3]!.replace('x.txt', 'does/not/exist.txt')))).outcome).toBe('Compiled');
  });
  it('an invalid value-set expansion is SYNTAX_ERROR at its entry (S2 rules)', () => {
    bad((p) => (p.definitions[2] = `expansion "vs/alpha" covers "cs" codes { ' ' from "cs" }`), ['SYNTAX_ERROR', `' '`]);
  });
});

describe('I1 compiler: identifiers and references', () => {
  it('a duplicate name is DUPLICATE_NAME at the second, naming the first, without cascading', () => {
    const source = program((p) => p.more.push('define "pv": true'));
    invalid(source, ['DUPLICATE_NAME', { text: '"pv"', nth: 2 }]);
    const [d] = compile(source).diagnostics;
    expect([d!.related!.start.line, d!.related!.start.column].join(':')).toBe(place(source, '"pv"'));
    // One namespace: a citation with the name of a define takes the name, so the define is the duplicate. What
    // reads the name now reads a citation, and the citation's old name is gone; each is reported where it is written.
    bad(
      (p) => (p.definitions[3] = p.definitions[3]!.replace('"ref-1"', '"pv"')),
      ['DUPLICATE_NAME', { text: '"pv"', nth: 1 }],
      ['TYPE_MISMATCH', { text: '"pv"', nth: 2 }],
      ['UNDEFINED_REFERENCE', '"ref-1"'],
    );
  });
  it('undefined references and citations are UNDEFINED_REFERENCE at the name; a name of the wrong kind is TYPE_MISMATCH', () => {
    bad((p) => (p.define = 'define "pv": "nope".value'), ['UNDEFINED_REFERENCE', '"nope"']);
    bad((p) => (p.finding.cites = 'cites "ref-1", "ref-2"'), ['UNDEFINED_REFERENCE', '"ref-2"']);
    bad((p) => (p.finding.head = 'finding "fd": "scope" and "ref-1"'), ['TYPE_MISMATCH', { text: '"ref-1"', nth: 1 }]);
    bad((p) => (p.finding.cites = 'cites "pv"'), ['TYPE_MISMATCH', { text: '"pv"', nth: 2 }]);
  });
  it('an undefined value set is UNDEFINED_REFERENCE', () => {
    bad((p) => (p.evidence.concept = 'concept in "vs/beta"'), ['UNDEFINED_REFERENCE', '"vs/beta"']);
  });
  it('a Finding is not referenceable in this subset', () => {
    bad((p) => p.more.push('define "p2": "fd"'), ['TYPE_MISMATCH', { text: '"fd"', nth: 1 }]);
  });
  it('cycles are one CYCLIC_EXECUTION_DEPENDENCY at the first name on the cycle', () => {
    bad((p) => p.more.push('define "a": "b"', 'define "b": "a" and "pv"'), ['CYCLIC_EXECUTION_DEPENDENCY', '"a"']);
    bad((p) => p.more.push('define "self": "self"'), ['CYCLIC_EXECUTION_DEPENDENCY', '"self"']);
  });
});

describe('I1 compiler: types', () => {
  it('wrong operand types are TYPE_MISMATCH at the operand (no implicit projection or coercion)', () => {
    bad((p) => (p.define = 'define "pv": "ev"'), ['TYPE_MISMATCH', { text: '"ev"', nth: 1 }]);
    bad((p) => (p.define = 'define "pv": "scope".value'), ['TYPE_MISMATCH', { text: '"scope"', nth: 1 }]);
    bad((p) => (p.finding.head = 'finding "fd": "scope" and ("ev")'), ['TYPE_MISMATCH', { text: '"ev"', nth: 2 }]);
    // A value of a record's field is not a condition, and text has no way to write it as one.
    bad((p) => (p.finding.head = `finding "fd": "scope" and 'Denied'`), ['SYNTAX_ERROR', { text: `'Denied'`, nth: 1 }]);
  });
  it('an undecided item whose type differs from its position is TYPE_MISMATCH where it is used', () => {
    const used = (name: string): [string, Where] => ['TYPE_MISMATCH', { text: `"${name}"`, nth: 1 }];
    bad((p) => {
      p.undecided.push(undecided('H-1', 'Urgency'));
      p.applicability = 'applicability "scope": undecided "H-1"';
    }, used('H-1'));
    bad((p) => {
      p.undecided.push(undecided('H-2', 'Boolean'));
      p.evidence = { head: 'evidence "ev": undecided "H-2"' } as Parts['evidence'];
    }, used('H-2'));
    bad((p) => {
      p.undecided.push(undecided('H-3', 'Boolean'));
      p.finding.urgency = 'urgency undecided "H-3"';
    }, used('H-3'));
  });
  it('a missing or blank explanation of an undecided item is SYNTAX_ERROR', () => {
    bad((p) => {
      p.undecided.push('undecided "H-1": Boolean');
      p.applicability = 'applicability "scope": undecided "H-1"';
    }, ['SYNTAX_ERROR', { text: 'undecided "H-1": Boolean', after: true }]);
    bad((p) => {
      p.undecided.push(undecided('H-1', 'Boolean', "explains '  '"));
      p.applicability = 'applicability "scope": undecided "H-1"';
    }, ['SYNTAX_ERROR', `'  '`]);
  });
  it('undecided items outside the supported positions are refused', () => {
    // An undecided item replaces all of a criterion, never a part of it; whole-criterion items are tested below.
    bad((p) => {
      p.undecided.push(undecided('H-1', 'Boolean'));
      p.evidence.established = 'established when assertion = undecided "H-1"';
    }, ['SYNTAX_ERROR', { text: 'undecided "H-1"', nth: 1 }]);
    // Text allows two positions that JSON refused: the whole condition of a define, and a term of a condition.
    for (const change of [(p: Parts) => (p.define = 'define "pv": undecided "H-1"'), (p: Parts) => (p.applicability = 'applicability "scope": true and undecided "H-1"')]) {
      const source = program((p) => {
        p.undecided.push(undecided('H-1', 'Boolean'));
        change(p);
      });
      expect(problems(compile(source).diagnostics, true)).toEqual([['UNDECIDED_ITEM', place(source, '"H-1"'), 'H-1']]);
      expect(previewed(source).markers.length).toBeGreaterThan(0);
    }
  });
  it('an undecided item declared twice is DUPLICATE_NAME at the second; one item may be used in two places', () => {
    bad((p) => {
      p.undecided.push(undecided('H-X', 'Boolean'), undecided('H-X', 'Boolean'));
      p.applicability = 'applicability "scope": undecided "H-X"';
    }, ['DUPLICATE_NAME', { text: '"H-X"', nth: 1 }]);
    const twice = program((p) => {
      p.undecided.push(undecided('H-X', 'Boolean'));
      p.applicability = 'applicability "scope": undecided "H-X"';
      p.evidence.established = 'established when undecided "H-X"';
    });
    expect(problems(compile(twice).diagnostics, true)).toEqual([['UNDECIDED_ITEM', place(twice, '"H-X"'), 'H-X']]);
    expect(previewed(twice).holes.map((h) => h.id)).toEqual(['H-X']);
  });
  it('urgency other than an undecided item is SYNTAX_ERROR', () => {
    bad((p) => (p.finding.urgency = "urgency 'immediate'"), ['SYNTAX_ERROR', `'immediate'`]);
    bad((p) => (p.finding.urgency = 'urgency high'), ['SYNTAX_ERROR', 'high']);
  });
  it('.value outside a define is TYPE_MISMATCH, and a criterion that is a call is SYNTAX_ERROR', () => {
    bad((p) => (p.finding.head = 'finding "fd": "scope" and "ev".value'), ['TYPE_MISMATCH', { text: '"ev"', nth: 2 }]);
    bad((p) => (p.evidence.established = 'established when lib.isAffirmed()'), ['SYNTAX_ERROR', '.isAffirmed']);
  });
});

describe('I1 compiler: query contract and context bindings', () => {
  it('a value of another field is UNDEFINED_REFERENCE and suppresses the proof diagnostic', () => {
    bad((p) => (p.evidence.established = "established when assertion = 'PatientReport'"), ['UNDEFINED_REFERENCE', { text: `'PatientReport'`, nth: 1 }]);
  });
  it('an undeclared field or value is UNDEFINED_REFERENCE', () => {
    bad((p) => (p.evidence.refuted = "refuted when mood = 'Denied'"), ['UNDEFINED_REFERENCE', 'mood']);
    bad((p) => (p.evidence.refuted = "refuted when assertion = 'Maybe'"), ['UNDEFINED_REFERENCE', `'Maybe'`]);
  });
  it('criteria are restricted to assertion: any other field is refused at the field', () => {
    bad((p) => (p.evidence.refuted = "refuted when assertionKind = 'PatientReport'"), ['NOT_AVAILABLE_YET', 'assertionKind']);
    bad(
      (p) => {
        p.evidence.established = "established when assertionKind = 'ClinicianDocumented'";
        p.evidence.refuted = "refuted when assertionKind = 'PatientReport'";
      },
      ['NOT_AVAILABLE_YET', { text: 'assertionKind', nth: 0 }],
      ['NOT_AVAILABLE_YET', { text: 'assertionKind', nth: 1 }],
    );
    // `episode` is a word of `admit`, so as a field it is refused by the reader.
    bad((p) => (p.evidence.established = "established when episode = 'Affirmed'"), ['SYNTAX_ERROR', { text: 'episode', nth: 1 }]);
  });
  it('disjointness: equal values overlap; distinct values are proved disjoint', () => {
    bad((p) => (p.evidence.refuted = "refuted when assertion = 'Affirmed'"), ['EXCLUSIVE_BRANCH_OVERLAP', { text: "assertion = 'Affirmed'", nth: 1 }]);
    expect(compile(program((p) => (p.evidence.refuted = "refuted when assertion = 'Indeterminate'"))).outcome).toBe('Compiled');
  });
  it('unknown or misplaced context words are refused, without a shape cascade', () => {
    bad((p) => (p.evidence.admit = "admit episode same, encounter ward, kind 'PatientReport'"), ['SYNTAX_ERROR', 'ward']);
    bad((p) => (p.finding.head = 'finding "fd": "ctx.episode" and "pv"'), ['UNDEFINED_REFERENCE', '"ctx.episode"']);
    bad((p) => (p.evidence.established = 'established when assertion = "ctx.encounter"'), ['SYNTAX_ERROR', '"ctx.encounter"']);
  });
  it('admit rules are read by exact words; other rules and values are rejected', () => {
    bad((p) => (p.evidence.admit = "admit episode same, encounter same, subject same, kind 'PatientReport'"), ['SYNTAX_ERROR', 'subject']);
    bad((p) => (p.evidence.admit = "admit episode same, encounter same, kind 'Hearsay'"), ['TYPE_MISMATCH', `'Hearsay'`]);
    bad((p) => (p.evidence.policy = "policy 'latest-wins' version '0'"), ['NOT_AVAILABLE_YET', 'policy']);
  });
});

describe('I1 compiler: holes in normal and preview compilation', () => {
  /** Undecided applicability and evidence; a second define reads the first (transitive propagation). */
  const holed = (more: (p: Parts) => void = () => {}) =>
    program((p) => {
      p.definitions = [p.definitions[3]!];
      p.undecided.push(undecided('H-SCOPE-T', 'Boolean'), undecided('H-EV-T', 'Evidence'), undecided('H-URG-T', 'Urgency'));
      p.applicability = 'applicability "scope": undecided "H-SCOPE-T"';
      p.evidence = { head: 'evidence "ev": undecided "H-EV-T"' } as Parts['evidence'];
      p.more.push('define "pv2": "pv"');
      p.finding.urgency = 'urgency undecided "H-URG-T"';
      more(p);
    });

  it('normal compilation reports exactly one UNDECIDED_ITEM per item and stays well-formed', () => {
    const source = holed();
    const r = compile(source);
    expect(r.outcome).toBe('CompileFailure');
    expect('package' in r).toBe(false);
    expect(problems(r.diagnostics, true)).toEqual([
      ['UNDECIDED_ITEM', place(source, '"H-SCOPE-T"'), 'H-SCOPE-T'],
      ['UNDECIDED_ITEM', place(source, '"H-EV-T"'), 'H-EV-T'],
      ['UNDECIDED_ITEM', place(source, '"H-URG-T"'), 'H-URG-T'],
    ]);
    // Well-formed: nothing else is wrong with it, so it compiles as a preview with every edge.
    expect(edges(preview(source))).toEqual(['fd->pv', 'fd->scope', 'pv->ev', 'pv2->pv']);
  });

  it('preview marks transitively, unions hole identities, and blocks publication', () => {
    const pkg = previewed(holed());
    expect(pkg.kind).toBe('PreviewPackage');
    expect(pkg.publication).toBe('Blocked');
    expect(pkg.markers).toEqual([
      { output: 'ev', holes: ['H-EV-T'] },
      { output: 'fd.status', holes: ['H-EV-T', 'H-SCOPE-T'] },
      { output: 'fd.urgency', holes: ['H-URG-T'] },
      { output: 'pv', holes: ['H-EV-T'] },
      { output: 'pv2', holes: ['H-EV-T'] },
      { output: 'scope', holes: ['H-SCOPE-T'] },
    ]);
    expect(pkg.inspectable).toEqual({ 'fd.label': 'L', 'fd.cites': ['ref-1'] });
  });

  it('an attribute-only hole marks only the attribute, not an otherwise unmarked status', () => {
    const source = program((p) => {
      p.undecided.push(undecided('H-ONLY', 'Urgency'));
      p.finding.urgency = 'urgency undecided "H-ONLY"';
    });
    expect(problems(compile(source).diagnostics, true)).toEqual([['UNDECIDED_ITEM', place(source, '"H-ONLY"'), 'H-ONLY']]);
    expect(previewed(source).markers).toEqual([{ output: 'fd.urgency', holes: ['H-ONLY'] }]);
  });

  it('a complete program also preview-compiles, with no markers, and stays a distinct package kind', () => {
    const pkg = previewed(program());
    expect([pkg.kind, pkg.markers]).toEqual(['PreviewPackage', []]);
  });

  it('a structural error in a holed program fails both modes with structural diagnostics only', () => {
    invalid(holed((p) => (p.more[0] = 'define "pv2": "missing"')), ['UNDEFINED_REFERENCE', '"missing"']);
  });
});

describe('I1 compiler: whole-criterion holes (preview only; evidence-query contract §6.1, case 52)', () => {
  type Criterion = 'established' | 'refuted';
  const NAME = { established: 'H-ESTABLISHES', refuted: 'H-REFUTES' } as const;
  const holedAt = (...ks: Criterion[]) =>
    program((p) =>
      ks.forEach((k) => {
        p.undecided.push(undecided(NAME[k], 'Boolean', `explains 'undecided: ${NAME[k]}' cites "ref-1"`));
        p.evidence[k] = `${k} when undecided "${NAME[k]}"`;
      }),
    );
  /** The criterion as compiled from the complete clause of `source`. */
  const criterion = (source: string, k: Criterion) => ({
    field: 'assertion',
    enumType: 'AssertionValue',
    value: k === 'established' ? 'Affirmed' : 'Denied',
    location: location(source, `assertion = '${k === 'established' ? 'Affirmed' : 'Denied'}'`),
  });
  /** Where an undecided criterion is used: the word `undecided` of its clause. */
  const used = (source: string, k: Criterion) => location(source, `undecided "${NAME[k]}"`, 1);
  const queryContract = (pkg: PreviewPackage | CompiledPackage) => {
    const q = pkg.declarations.find((d) => d.id === 'ev');
    if (q?.kind !== 'EvidenceQuery') throw new Error('no ev');
    return q.contract;
  };
  const incomplete = (pkg: PreviewPackage): IncompleteExplicitAssertionContract => {
    const c = queryContract(pkg);
    if (c.kind !== 'explicit-assertion-v0-incomplete') throw new Error(`contract kind ${c.kind}`);
    return c;
  };

  it.each([[['established']], [['refuted']], [['established', 'refuted']]] as [Criterion[]][])('preview keeps the hole and the complete sibling: holes at %j', (where) => {
    const source = holedAt(...where);
    const pkg = previewed(source);
    const c = incomplete(pkg);
    const side = (k: Criterion) => (where.includes(k) ? { kind: 'hole', hole: NAME[k], location: used(source, k) } : { kind: 'complete', criterion: criterion(source, k) });
    expect(c.establishes).toEqual(side('established'));
    expect(c.refutes).toEqual(side('refuted'));
    const holes = where.map((k) => NAME[k]);
    // What is pending is named by the place where each undecided criterion is used.
    expect(c.disjointness).toEqual({ status: 'Pending', holes, locations: where.map((k) => used(source, k)) });
    // Every other setting is validated and kept exactly as in the complete contract, places aside.
    const ev = queryContract(compiled(program()));
    const { kind: _k, establishes: _e, refutes: _r, location: _l, ...settings } = ev as J;
    expect(c).toMatchObject(settings);
    expect('source' in c).toBe(false);
    // Hole metadata: identity, declared type, explanation, citations and the place of its statement's name.
    expect(pkg.holes).toEqual(holes.map((id) => ({ id, type: 'Decision', explains: `undecided: ${id}`, cites: ['ref-1'], location: location(source, `"${id}"`) })));
    // The query and its dependents are marked, never Unresolved or False.
    expect(pkg.markers).toEqual([
      { output: 'ev', holes },
      { output: 'fd.status', holes },
      { output: 'pv', holes },
    ]);
    expect(pkg.publication).toBe('Blocked');
  });

  it.each([[['established']], [['refuted']], [['established', 'refuted']]] as [Criterion[]][])('normal compilation is blocked, well-formed, one diagnostic per hole: %j', (where) => {
    const source = holedAt(...where);
    const r = compile(source);
    expect(r.outcome).toBe('CompileFailure');
    expect('package' in r).toBe(false);
    expect(problems(r.diagnostics, true)).toEqual(where.map((k) => ['UNDECIDED_ITEM', place(source, `"${NAME[k]}"`), NAME[k]]));
    expect(preview(source).outcome).toBe('PreviewPackage');
  });

  it('a complete query compiles exactly as before, in both modes', () => {
    const source = program();
    const c = queryContract(compiled(source));
    expect(Object.keys(c).sort()).toEqual(['admissible', 'authorityRule', 'establishes', 'kind', 'location', 'recordType', 'refutes', 'sources', 'valueSet']); // P2.5: no `source` copy
    expect([c.kind, (c as J)['establishes'], (c as J)['refutes']]).toEqual(['explicit-assertion-v0', criterion(source, 'established'), criterion(source, 'refuted')]);
    const v = previewed(source);
    expect(queryContract(v)).toEqual(c);
    expect([v.holes, v.markers]).toEqual([[], []]);
  });

  it('wrongly typed and malformed criterion holes are errors in both modes', () => {
    const withHole = (statement: string, clause = 'established when undecided "H-1"') =>
      program((p) => {
        p.undecided.push(statement);
        p.evidence.established = clause;
      });
    invalid(withHole(undecided('H-1', 'Evidence')), ['TYPE_MISMATCH', { text: '"H-1"', nth: 1 }]);
    invalid(withHole(undecided('H-1', 'Urgency')), ['TYPE_MISMATCH', { text: '"H-1"', nth: 1 }]);
    invalid(withHole('undecided "H-1": Boolean'), ['SYNTAX_ERROR', { text: 'undecided "H-1": Boolean', after: true }]);
    invalid(withHole(`undecided " ": Boolean explains 'x'`, 'established when undecided " "'), ['SYNTAX_ERROR', { text: '" "', nth: 0 }], ['SYNTAX_ERROR', { text: '" "', nth: 1 }]);
    invalid(withHole(undecided('H-1', 'Boolean', "explains 'x' over 'candidate'")), ['SYNTAX_ERROR', "over 'candidate'"]);
    invalid(withHole(undecided('H-1', 'Boolean'), `established when undecided "H-1" assertion = 'Affirmed'`), ['SYNTAX_ERROR', "assertion = 'Affirmed'"]);
    invalid(withHole(undecided('H-1', 'Boolean', `explains 'x' cites "nope"`)), ['UNDEFINED_REFERENCE', '"nope"']);
  });

  it('a hole inside a criterion is still unsupported, in either criterion', () => {
    for (const k of ['established', 'refuted'] as const) {
      const nested = (clause: string, ...expected: [string, Where][]) =>
        bad((p) => {
          p.undecided.push(undecided('H-1', 'Boolean'));
          p.evidence[k] = `${k} when ${clause}`;
        }, ...expected);
      nested('assertion = undecided "H-1"', ['SYNTAX_ERROR', { text: 'undecided "H-1"', nth: 1 }]);
      nested(`undecided "H-1" = 'Denied'`, ['CQL_NOT_SUPPORTED', { text: `"H-1" `, after: true }]);
      nested('not undecided "H-1"', ['SYNTAX_ERROR', 'not']);
      nested(`undecided "H-1" and assertion = 'Indeterminate'`, ['SYNTAX_ERROR', { text: `"H-1" `, after: true }]);
    }
  });

  it('a hole never hides an invalid sibling criterion', () => {
    const beside = (refuted: string, ...expected: [string, Where][]) =>
      bad((p) => {
        p.undecided.push(undecided('H-1', 'Boolean'));
        p.evidence.established = 'established when undecided "H-1"';
        p.evidence.refuted = `refuted when ${refuted}`;
      }, ...expected);
    beside("mood = 'Denied'", ['UNDEFINED_REFERENCE', 'mood']);
    beside("assertion = 'Maybe'", ['UNDEFINED_REFERENCE', `'Maybe'`]);
    beside("assertion = 'PatientReport'", ['UNDEFINED_REFERENCE', { text: `'PatientReport'`, nth: 1 }]);
    beside("assertionKind = 'PatientReport'", ['NOT_AVAILABLE_YET', 'assertionKind']);
    beside('lib.isDenied()', ['SYNTAX_ERROR', '.isDenied']);
    beside('assertion = "ctx.encounter"', ['SYNTAX_ERROR', '"ctx.encounter"']);
    beside("'the record is negative'", ['SYNTAX_ERROR', `'the record is negative'`]);
    // Mirror placement, and the hole's own diagnostic beside the sibling's.
    bad(
      (p) => {
        p.undecided.push(undecided('H-2', 'Boolean', `explains 'x' cites "nope"`));
        p.evidence.established = "established when assertion = 'Maybe'";
        p.evidence.refuted = 'refuted when undecided "H-2"';
      },
      ['UNDEFINED_REFERENCE', `'Maybe'`],
      ['UNDEFINED_REFERENCE', '"nope"'],
    );
  });

  it('unrelated invalid query settings are still rejected beside a criterion hole', () => {
    const holed = (f: (e: Parts['evidence']) => void, ...expected: [string, Where][]) =>
      bad((p) => {
        p.undecided.push(undecided('H-1', 'Boolean'));
        p.evidence.established = 'established when undecided "H-1"';
        f(p.evidence);
      }, ...expected);
    holed((e) => (e.policy = "policy 'latest-wins' version '0'"), ['NOT_AVAILABLE_YET', 'policy']);
    holed((e) => (e.admit = "admit episode same, encounter same, subject same, kind 'PatientReport'"), ['SYNTAX_ERROR', 'subject']);
    holed((e) => (e.concept = 'concept in "vs/none"'), ['UNDEFINED_REFERENCE', '"vs/none"']);
    holed((e) => (e.refuted = null), ['MISSING_CLAUSE', 'evidence "ev"']);
    holed((e) => (e['extra'] = 'extra 1'), ['SYNTAX_ERROR', 'extra']);
  });

  it('disjointness: pending with a hole (no value assumed); overlap and proof unchanged when both are complete', () => {
    // Refuted would overlap with any established = Denied; with established undecided nothing is proved or refuted.
    const c = incomplete(previewed(holedAt('established')));
    expect(c.disjointness.status).toBe('Pending');
    bad((p) => (p.evidence.refuted = "refuted when assertion = 'Affirmed'"), ['EXCLUSIVE_BRANCH_OVERLAP', { text: "assertion = 'Affirmed'", nth: 1 }]);
    expect('disjointness' in (queryContract(previewed(program())) as object)).toBe(false);
  });

  it('preview results are deep-frozen', () => {
    const pkg = previewed(holedAt('established'));
    const c = incomplete(pkg);
    for (const o of [c, c.establishes, c.refutes, c.disjointness, c.disjointness.holes, c.disjointness.locations, pkg.holes[0]]) expect(Object.isFrozen(o)).toBe(true);
    if (c.refutes.kind !== 'complete') throw new Error('refutes');
    expect(Object.isFrozen(c.refutes.criterion)).toBe(true);
    expect(() => ((c.establishes as { hole: string }).hole = 'X')).toThrow(TypeError);
  });

  it('preview execution over supplied results marks the query and refuses a result for it', () => {
    const pkg = previewed(holedAt('established'));
    const r = experimentalExecutePreviewWithSuppliedQueryResults(pkg, new Map());
    expect(r).toMatchObject({ outcome: 'Executed' });
    if (r.outcome !== 'Executed') return;
    expect(r.outputs['ev']).toEqual({ marker: { holes: ['H-ESTABLISHES'] }, stagesRun: [] });
    const supplied = experimentalExecutePreviewWithSuppliedQueryResults(pkg, new Map([['ev', { status: 'Known', value: true, supportingEvidenceIds: [] }]]) as never);
    expect(supplied).toMatchObject({ outcome: 'ExecutionInputError', errors: [{ code: 'RESULT_FOR_HOLED_QUERY', query: 'ev' }] });
  });
});

/** The query of fixtures EA-050 and EA-052 in a minimal text program, as the fixture runner wraps it. */
const fixtureProgram = (evidence: string[], undecidedItem?: string): string =>
  [
    'ppl 2',
    `library "fixture" version '0'`,
    'definitions {',
    `  codesystem "demo-cs": 'demo-cs'`,
    `  valueset "demo-vs/item-x": 'demo-vs/item-x' version '1'`,
    `  expansion "demo-vs/item-x" covers "demo-cs" codes { 'item-x' from "demo-cs" }`,
    '}',
    ...(undecidedItem === undefined ? [] : [undecidedItem]),
    'applicability "fixture.scope": true',
    ...evidence,
    'define "p.demo": "q.demo".value',
    '',
  ].join('\n');
const FIXTURE_EVIDENCE = (established: string) => [
  'evidence "q.demo"',
  "  policy 'explicit-assertion' version '0'",
  "  records 'demo-model/DemoAssessment' version '0.1'",
  "  sources 's1', 's2'",
  '  concept in "demo-vs/item-x"',
  "  corrections 'demo-policy/same-source-amend' version '1'",
  "  admit episode same, encounter same, kind 'ClinicianDocumented', 'PatientReport'",
  `  established when ${established}`,
  "  refuted when assertion = 'Denied'",
];

describe('Case 52 (EA-052a) as a compiler regression input', () => {
  const fx = JSON.parse(readFileSync(join(FIXTURE_DIR, 'fixtures', 'EA-052a.json'), 'utf8'));
  const inline = fx.query.inline;
  const hole = inline.query.contract.establishes.hole;
  /** The fixture query in text; `established` defaults to the fixture's own undecided item. */
  const wrap = (established = `undecided "${hole.id}"`): string => fixtureProgram(FIXTURE_EVIDENCE(established), `undecided "${hole.id}": Boolean explains '${hole.explains}'`);

  it('the fixture hole uses the program hole syntax: explains, no over (P6)', () => {
    expect(inline.query.contract.establishes).toEqual({ hole: { id: 'H-CRITERION', type: 'Decision', explains: 'Which candidate assertions establish the query is undecided' } });
    const b = JSON.parse(readFileSync(join(FIXTURE_DIR, 'fixtures', 'EA-052b.json'), 'utf8'));
    expect(b.query.inline).toEqual(inline); // EA-052b differs only in its snapshot
    // The text program above says what the fixture's query says: the same settings, and the same undecided item.
    const c = inline.query.contract;
    expect([c.retrieve, c.corrections.authority, c.admissible.assertionKind, c.policy, c.refutes]).toEqual([
      { type: 'demo-model/DemoAssessment@0.1', sources: ['s1', 's2'], valueSet: 'demo-vs/item-x@1' },
      'demo-policy/same-source-amend@1',
      { in: ['ClinicianDocumented', 'PatientReport'] },
      'explicit-assertion-v0',
      { eq: [{ field: ['c', 'assertion'] }, { enum: 'AssertionValue.Denied' }] },
    ]);
    expect(previewed(wrap()).holes).toMatchObject([{ id: hole.id, type: hole.type, explains: hole.explains }]);
  });

  it('as written, preview represents the hole, keeps refutes, and matches the fixture markers', () => {
    const source = wrap();
    const pkg = previewed(source);
    const q = pkg.declarations.find((d) => d.id === 'q.demo');
    if (q?.kind !== 'EvidenceQuery' || q.contract.kind !== 'explicit-assertion-v0-incomplete') throw new Error('q.demo');
    expect(q.contract.establishes).toEqual({ kind: 'hole', hole: 'H-CRITERION', location: location(source, 'undecided "H-CRITERION"', 1) });
    expect(q.contract.refutes).toEqual({ kind: 'complete', criterion: { field: 'assertion', enumType: 'AssertionValue', value: 'Denied', location: location(source, "assertion = 'Denied'") } });
    expect(q.contract.disjointness).toEqual({ status: 'Pending', holes: ['H-CRITERION'], locations: [location(source, 'undecided "H-CRITERION"', 1)] });
    expect(pkg.markers).toEqual(fx.expected.markers);
    expect(pkg.publication).toBe(fx.expected.publication);
    expect(problems(compile(source).diagnostics, true)).toEqual([['UNDECIDED_ITEM', place(source, '"H-CRITERION"'), 'H-CRITERION']]);
  });

  it('its preview criterion facts stay expected and unevaluated: Marker and True are preview-evaluation work', () => {
    const facts = fx.expected.traceAssertions.filter((t: J) => t.fact === 'criterion');
    expect(facts).toEqual([
      { fact: 'criterion', ref: 's1/r2@1', criterion: 'refutes', value: 'True' },
      { fact: 'criterion', ref: 's1/r2@1', criterion: 'establishes', value: 'Marker' },
    ]);
  });

  it('normal execution entry points reject its preview package; a complete twin is accepted', () => {
    const twin = compiled(fixtureProgram(FIXTURE_EVIDENCE("assertion = 'Affirmed'")));
    const pre = previewed(wrap()) as never as CompiledPackage;
    const ctx = { subject: 'P1', revisions: fx.input.records, retractions: [], contextEncounter: { known: 'N1' }, contextEpisode: { known: 'E1' } };
    const s4 = experimentalSelectForQuery({ package: twin, query: 'q.demo', ...ctx });
    const key = s4.keys[0]!;
    const possibility = key.possibilities[0]!;
    expect(() => experimentalEvaluateCriteria({ package: twin, query: 'q.demo', s4, possibility })).not.toThrow();
    expect(() => experimentalSelectForQuery({ package: pre, query: 'q.demo', ...ctx })).toThrow(QuerySelectionConfigurationError);
    expect(() => experimentalSelectForQuery({ package: pre, query: 'q.demo', ...ctx })).toThrow(/preview packages/);
    for (const call of [
      () => experimentalEvaluateCriteria({ package: pre, query: 'q.demo', s4, possibility }),
      () => experimentalClassifyRecord({ package: pre, query: 'q.demo', s4, possibility }),
      () => experimentalPossibleClasses({ package: pre, query: 'q.demo', s4, key }),
    ]) {
      expect(call).toThrow(CriteriaConfigurationError);
      expect(call).toThrow(/preview packages/);
    }
    expect(experimentalExecuteWithSuppliedQueryResults(pre, new Map())).toMatchObject({ outcome: 'ExecutionInputError', errors: [{ code: 'INVALID_PACKAGE' }] });
  });
});

describe('Case 50 (EA-050) as a compiler regression input', () => {
  const fx = JSON.parse(readFileSync(join(FIXTURE_DIR, 'fixtures', 'EA-050.json'), 'utf8'));
  const inline = fx.query.inline;
  const hole = inline.query.contract.hole;
  /** The fixture query in text, in a minimal program as the fixture runner wraps it. The value set is not needed by it. */
  const source = fixtureProgram([`evidence "q.demo": undecided "${hole.id}"`], `undecided "${hole.id}": Evidence explains '${hole.explains}'`);

  it('the fixture hole uses the program hole syntax (explains required, P6)', () => {
    expect(inline.query.contract).toEqual({ hole: { id: 'H-EVIDENCE', type: 'EvidenceSelectionContract<Boolean>', explains: 'Which recorded evidence answers the query is undecided' } });
    expect(previewed(source).holes).toMatchObject([{ id: hole.id, type: hole.type, explains: hole.explains }]);
  });

  it('as written, preview gives a whole-contract hole and the fixture markers; normal compilation is blocked', () => {
    const pkg = previewed(source);
    const q = pkg.declarations.find((d) => d.id === 'q.demo');
    if (q?.kind !== 'EvidenceQuery') throw new Error('q.demo');
    expect(q.contract).toEqual({ kind: 'hole', hole: 'H-EVIDENCE', location: location(source, '"H-EVIDENCE"', 1) });
    expect(pkg.markers).toEqual(fx.expected.markers);
    expect(pkg.publication).toBe(fx.expected.publication);
    expect(problems(compile(source).diagnostics, true)).toEqual([['UNDECIDED_ITEM', place(source, '"H-EVIDENCE"'), 'H-EVIDENCE']]);
  });
});

describe('the helper for text programs', () => {
  it('writes the complete program that the tests above change', () => {
    expect(written(parts())).toBe(program());
    expect(program().split('\n').slice(0, 3)).toEqual(['ppl 2', `library "test.pkg" version '0'`, 'definitions {']);
    expect(place('ab\ncd cd\n', 'cd', 1)).toBe('2:4');
  });
});

/*
 * Tests of the JSON compiler that were not moved, because text cannot express the mistake (phase 5 rule):
 *
 * 1. "does not mutate a deep-frozen source": the source is now a string, which cannot be changed.
 * 2. "editing the source after normal compilation leaves the package unchanged": the same. Its check that what is
 *    admitted is the typed word `same` is kept in the first test.
 * 3. "editing the source after preview compilation leaves the package unchanged": the same.
 * 4. "the reserved ctx. prefix is INVALID_DECLARATION_ID": text has no reserved prefix. The context is written with
 *    the words of `admit`, so "ctx.pv" is an ordinary name.
 * 5. "the disjoint obligation is required by the policy; other obligations are unsupported": text has no
 *    obligations (R-LANG-9). The check that established and refuted cannot both hold is always made.
 *
 * Parts of tests that were not moved, for the same reason:
 * - an unknown member inside a criterion, a hole written as a bare string, a hole together with a comparison in one
 *   object, and a criterion hole of a second wrong JSON type: in text each is the syntax error that is tested;
 * - an episode rule bound to the encounter, and a comparison with its sides swapped: `admit` has fixed words;
 * - two disjoint obligations, a missing one and an unknown one beside a criterion hole: text has no obligations;
 * - `any` in a finding, an undecided item as a define's whole condition and one inside a condition: text supports
 *   all three, and the last two are tested above as supported;
 * - the source edits in "preview results are detached from the source and deep-frozen": the frozen half is kept.
 */
