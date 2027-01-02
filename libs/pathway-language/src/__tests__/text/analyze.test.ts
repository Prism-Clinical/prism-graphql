import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { PplDiagnostic } from '../../text/diagnostic';
import { analyzeProgram, analyzeWarnings } from '../../text/analyze';
import { compileTextPreview } from '../../text/compile';
import { parseProgram } from '../../text/parse';
import { type Answer, defined, fact as sharedFact, HEADER, recommendation, run, VALUE_SET } from './support';

/** `fact` of the support file, with a source of its own, so that two facts are two items. */
const fact = (name: string, source = name) => sharedFact(name).replace("sources 's1'", `sources 's-${source}'`);
const SCOPE = 'applicability "In scope": true\n';
const flat = (name: string, when: string, clauses: Record<string, string> = {}) => recommendation(name, { indicated: `indicated when ${when}`, ...clauses });
const program = (...parts: string[]) => `${HEADER}${VALUE_SET}${parts.join('')}`;

function analyzed(source: string) {
  const compiled = compileTextPreview(source, 'x.ppl');
  if (compiled.outcome !== 'PreviewPackage') throw new Error(compiled.diagnostics.map((d) => `${d.code} ${d.span.start.line} ${d.message}`).join('\n'));
  return { pkg: compiled.package, found: analyzeProgram(parseProgram(source, 'x.ppl').tree!, compiled.package) };
}
const find = (...parts: string[]): readonly PplDiagnostic[] => analyzed(program(SCOPE, ...parts)).found;
const codes = (found: readonly PplDiagnostic[]) => found.map((d) => `${d.severity} ${d.code} [${d.rule}]`);
const NEVER = ['error RECOMMENDATION_NEVER_PROPOSED [X]'];

describe('P6.12 recommendations that can never be proposed', () => {
  it('the same condition as indication and exclusion: an error at the exclusion, pointing back at the indication', () => {
    const source = program(SCOPE, fact('A'), fact('B'), 'recommendation "X"\n  action education \'t\'\n  direction for\n  strength none\n  indicated when "A holds"\n  requires "B holds"\n  excluded when "A holds"\n  safety \'nonclinical-no-safety-checks\' version \'0\'\n  review clinician\n');
    const { found } = analyzed(source);
    expect(codes(found)).toEqual(NEVER);
    const line = (text: string) => source.split('\n').findIndex((l) => l.includes(text)) + 1;
    expect(found[0]!.span.start).toEqual({ line: line('excluded when'), column: 17 });
    expect(found[0]!.related!.start.line).toBe(line('indicated when'));
    expect(found[0]!.message).toBe(
      `"X" can never be proposed, whatever the patient's records say. These can never all hold together: 'indicated when' on line ${line('indicated when')} is true; "A holds" after 'excluded when' on line ${line('excluded when')} is false. Change one of them.`,
    );
  });
  it('the same condition as requirement and exclusion', () => {
    const found = find(fact('A'), flat('X', 'true', { requires: 'requires "A holds"', excluded: 'excluded when "A holds"' }));
    expect(codes(found)).toEqual(NEVER);
    expect(found[0]!.message).toContain("after 'requires'");
    expect(found[0]!.message).not.toContain("'indicated when'");
  });
  it('opposite conditions', () => {
    expect(codes(find(fact('A'), flat('X', '"A holds"', { requires: 'requires not "A holds"' })))).toEqual(NEVER);
    expect(codes(find(fact('A'), flat('X', '"A holds" and not "A holds"')))).toEqual(NEVER);
    expect(codes(find(fact('A'), 'define "Not A": not "A holds"\n', flat('X', '"A holds"', { requires: 'requires "Not A"' })))).toEqual(NEVER);
  });
  it('an exclusion that is always true is named alone', () => {
    const found = find(fact('A'), fact('B'), flat('X', '"B holds"', { excluded: 'excluded when "A holds" or not "A holds"' }));
    expect(codes(found)).toEqual(NEVER);
    expect(found[0]!.related).toBeUndefined();
    expect(found[0]!.message).toMatch(/This can never hold: the condition after 'excluded when' on line \d+ is false\. Change it\.$/u);
  });
  it('the applicability is one of the clauses', () => {
    const found = analyzed(program('applicability "In scope": "A holds"\n', fact('A'), flat('X', 'not "A holds"'))).found;
    expect(codes(found)).toEqual(NEVER);
    expect(found[0]!.message).toContain('the applicability "In scope"');
  });
  it('names all of three clauses that conflict only together, and no fourth', () => {
    const found = find(fact('A'), fact('B'), fact('C'), flat('X', '"A holds" or "B holds"', { requires: 'requires not "A holds", "C holds"', excluded: 'excluded when "B holds"' }));
    expect(codes(found)).toEqual(NEVER);
    expect(found[0]!.message).toContain("'indicated when'");
    expect(found[0]!.message).toContain("the condition after 'requires'");
    expect(found[0]!.message).toContain('"B holds" after');
    expect(found[0]!.message).not.toContain('"C holds"');
  });

  it('a recommendation that can be proposed gives nothing', () => {
    expect(find(fact('A'), fact('B'), flat('X', '"A holds"', { requires: 'requires not "B holds"', excluded: 'excluded when "B holds"' }))).toEqual([]);
    expect(find(flat('X', 'true'))).toEqual([]);
  });
  it('two names for evidence with one contract identity are one item; another source makes two', () => {
    const clauses = { excluded: 'excluded when "B holds"' };
    expect(codes(find(fact('A'), fact('B', 'A'), flat('X', '"A holds"', clauses)))).toEqual(NEVER);
    expect(find(fact('A'), fact('B'), flat('X', '"A holds"', clauses))).toEqual([]);
  });
});

describe('P6.12 undecided items may go either way', () => {
  const item = (name: string, type: string) => `undecided "${name}": ${type} explains 'not decided'\n`;
  it('an undecided indication gives no error, also against a real exclusion', () => {
    expect(find(fact('A'), item('U', 'Boolean'), flat('X', 'undecided "U"', { excluded: 'excluded when "A holds"' }))).toEqual([]);
  });
  it('one item in two places is one decision, so an item that is both indication and exclusion is a conflict', () => {
    expect(codes(find(item('U', 'Boolean'), flat('X', 'undecided "U"', { excluded: 'excluded when undecided "U"' })))).toEqual(NEVER);
  });
  it('an undecided list never causes an error, also as both lists, because an empty list allows it', () => {
    expect(find(item('L', 'Conditions'), flat('X', 'true', { requires: 'requires undecided list "L"', excluded: 'excluded when undecided list "L"' }))).toEqual([]);
  });
  it('an undecided list beside a real conflict does not hide it', () => {
    expect(codes(find(fact('A'), item('L', 'Conditions'), flat('X', '"A holds"', { requires: 'requires undecided list "L"', excluded: 'excluded when "A holds"' })))).toEqual(NEVER);
  });
  it('an undecided list of two overriding recommendations causes no error', () => {
    // With a list of two conditions, one true and one false, neither Y nor Z stands, so X can be proposed. This fails if an override ever negates an undecided list.
    const found = find(
      item('L', 'Conditions'),
      flat('X', 'true'),
      flat('Y', 'true', { requires: 'requires undecided list "L"', overrides: 'overrides "X"' }),
      flat('Z', 'true', { excluded: 'excluded when undecided list "L"', overrides: 'overrides "X"' }),
    );
    expect(found).toEqual([]);
  });
  it('undecided evidence may be true or false', () => {
    expect(find(item('E', 'Evidence'), 'evidence "Q": undecided "E"\ndefine "Q holds": "Q".value\n', fact('A'), flat('X', '"Q holds"', { requires: 'requires not "A holds"' }))).toEqual([]);
  });
});

describe('P6.12 routes and overrides', () => {
  it('every route is dead: the error names the routes', () => {
    const found = find(fact('A'), 'root "R" when "A holds" { recommend "X" }\n', recommendation('X', { excluded: 'excluded when "A holds"' }));
    expect(codes(found)).toEqual(NEVER);
    expect(found[0]!.message).toContain("'indicated by routes'");
  });
  it('one live route is enough', () => {
    expect(find(fact('A'), fact('B'), 'root "R" when "A holds" { recommend "X" }\nroot "S" when "B holds" { recommend "X" }\n', recommendation('X', { excluded: 'excluded when "A holds"' }))).toEqual([]);
  });
  it('a recommendation that is always overridden: the error names the one that overrides it, at its clause', () => {
    const source = program(SCOPE, fact('A'), fact('B'), flat('X', '"A holds" and "B holds"'), flat('Y', '"A holds"', { overrides: 'overrides "X"' }));
    const { found } = analyzed(source);
    expect(codes(found)).toEqual(NEVER);
    expect(found[0]!.message).toContain('"Y", which overrides it on line');
    expect(source.split('\n')[found[0]!.span.start.line - 1]).toContain('overrides "X"');
  });
});

describe('P6.12 the limit', () => {
  const names = (n: number) => Array.from({ length: n }, (_, i) => `F${i}`);
  const all = (n: number) => names(n).map((name) => `"${name} holds"`).join(' and ');
  const facts = (n: number) => names(n).map((name) => fact(name)).join('');
  it('20 items are checked: no error where only the one combination allows it, and an error where none does', () => {
    expect(find(facts(20), flat('X', all(20)))).toEqual([]);
    expect(codes(find(facts(20), flat('X', all(20), { excluded: 'excluded when "F19 holds"' })))).toEqual(NEVER);
  });
  it('21 items are not checked, and a warning says so', () => {
    const found = find(facts(21), flat('X', all(21), { excluded: 'excluded when "F20 holds"' }));
    expect(codes(found)).toEqual(['warning ANALYSIS_LIMIT [X]']);
    expect(found[0]!.message).toContain('21');
  });
  it('21 names for 20 items are checked', () => {
    expect(find(facts(20), fact('Twin', 'F0'), flat('X', `${all(20)} and "Twin holds"`))).toEqual([]);
  });
  it('each recommendation has its own count', () => {
    expect(codes(find(facts(21), flat('W', all(21)), flat('X', '"F0 holds"', { excluded: 'excluded when "F0 holds"' })))).toEqual(['warning ANALYSIS_LIMIT [W]', ...NEVER]);
  });
});

describe('P6.12 against the engine', () => {
  const random = (seed: number) => () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  const FACTS = ['A', 'B', 'C', 'D'];
  /** Every mix of true, false and unknown. D has the contract of A, so it has the answer of A. */
  const MIXES = (['T', 'F', 'U'] as Answer[]).flatMap((A) => (['T', 'F', 'U'] as Answer[]).flatMap((B) => (['T', 'F', 'U'] as Answer[]).map((C) => ({ A, B, C, D: A }))));

  it('on 200 random programs it reports exactly the recommendations the engine never proposes, unknowns included', () => {
    const next = random(612);
    const pick = <T>(list: readonly T[]): T => list[Math.floor(next() * list.length)]!;
    const condition = (depth: number): string => {
      const kind = depth === 0 ? 0 : next();
      if (kind < 0.4) return `"${pick(FACTS)} holds"`;
      if (kind < 0.6) return `not (${condition(depth - 1)})`;
      return `(${condition(depth - 1)} ${kind < 0.85 ? 'and' : 'or'} ${condition(depth - 1)})`;
    };
    const head = program('applicability "In scope": "In scope rule"\n', ...FACTS.map((name) => fact(name, name === 'D' ? 'A' : name)));
    let never = 0;
    let possible = 0;
    for (let n = 0; n < 200; n += 1) {
      const rule = (name: string, more: Record<string, string> = {}) => flat(name, condition(2), { requires: `requires ${condition(1)}`, excluded: `excluded when ${condition(1)}`, ...more });
      const source = `${head}define "In scope rule": ${next() < 0.7 ? 'true' : condition(1)}\n${rule('X')}${rule('Y', { overrides: 'overrides "X"' })}root "R" when ${condition(1)} { stop when ${condition(1)} step "S" when ${condition(1)} { recommend "Z" } }\n${recommendation('Z', { excluded: `excluded when ${condition(1)}` })}`;
      const { pkg, found } = analyzed(source);
      const proposed = new Set(MIXES.flatMap((mix) => Object.entries(run(pkg, mix)).flatMap(([name, out]) => (out?.disposition?.value === 'Proposed' ? [name] : []))));
      const expected = ['X', 'Y', 'Z'].filter((name) => !proposed.has(name));
      expect({ source, never: found.map((d) => d.rule).sort() }).toEqual({ source, never: expected });
      never += expected.length;
      possible += proposed.size;
    }
    // Both answers occur often, so the comparison is not empty.
    expect(never).toBeGreaterThan(50);
    expect(possible).toBeGreaterThan(50);
  });
});

describe('P6.13 evidence that no record can match', () => {
  const EMPTY = VALUE_SET.replace("codes { 'c' from \"CS\" }", 'codes none');
  const scoped = (...parts: string[]) => `${HEADER}${parts.join('')}`;
  const noKind = (name: string) => fact(name).replace("kind 'ClinicianDocumented'", 'kind none');
  const at = (source: string, d: PplDiagnostic) => source.split('\n')[d.span.start.line - 1]!.slice(d.span.start.column - 1);

  it('a value set without codes: an error at the evidence, pointing back at the expansion', () => {
    const source = scoped(EMPTY, SCOPE, fact('A'));
    const { found } = analyzed(source);
    expect(codes(found)).toEqual(['error EVIDENCE_NEVER_MATCHES [Fact A]']);
    expect(at(source, found[0]!)).toBe('"VS"');
    expect(found[0]!.message).toBe(`No record can ever count for "Fact A": the value set "VS" has no codes. Its expansion on line 5 says 'codes none'. Add the codes there, or name another value set here.`);
    expect(found[0]!.related!.start.line).toBe(5);
  });
  it('finds the expansion when it is written for another name of the same value set', () => {
    const source = scoped(EMPTY.replace('expansion "VS"', 'valueset "Same": \'vs/x\' version \'1\'\nexpansion "Same"'), SCOPE, fact('A'));
    const { found } = analyzed(source);
    expect(codes(found)).toEqual(['error EVIDENCE_NEVER_MATCHES [Fact A]']);
    expect(found[0]!.related!.start.line).toBe(6);
  });
  it('no admitted kind: an error at the kinds', () => {
    const source = program(SCOPE, noKind('A'), fact('B'));
    const { found } = analyzed(source);
    expect(codes(found)).toEqual(['error EVIDENCE_NEVER_MATCHES [Fact A]']);
    expect(at(source, found[0]!)).toBe('kind none');
    expect(found[0]!.message).toBe(`No record can ever count for "Fact A": it admits no kind of record. Write the kinds that count in place of 'kind none'.`);
  });
  it('both, in two items: each has its own errors, in the order written, beside those of a recommendation', () => {
    const found = analyzed(scoped(EMPTY, SCOPE, noKind('A'), flat('X', '"A holds" and not "A holds"'), fact('B'))).found;
    expect(codes(found)).toEqual(['error EVIDENCE_NEVER_MATCHES [Fact A]', 'error EVIDENCE_NEVER_MATCHES [Fact A]', ...NEVER, 'error EVIDENCE_NEVER_MATCHES [Fact B]']);
  });
  it('undecided evidence gives nothing, and an undecided criterion hides nothing', () => {
    expect(analyzed(scoped(EMPTY, `undecided "U": Evidence explains 'x'\n`, SCOPE, 'evidence "E": undecided "U"\n')).found).toEqual([]);
    const half = noKind('A').replace("established when assertion = 'Affirmed'", 'established when undecided "U"');
    expect(codes(find(`undecided "U": Boolean explains 'x'\n`, half))).toEqual(['error EVIDENCE_NEVER_MATCHES [Fact A]']);
  });
  it('an empty value set that no evidence reads gives nothing here (UNUSED_DECLARATION is P6.14)', () => {
    expect(find(fact('A')).length).toBe(0);
    expect(analyzed(scoped(EMPTY, SCOPE)).found).toEqual([]);
  });
});

describe('P6.12 and P6.13 the programs of this package', () => {
  const LIB = join(__dirname, '../../..');
  const files = ['src/__tests__/programs', 'try/programs', 'try/gerd'].flatMap((folder) => readdirSync(join(LIB, folder)).filter((f) => f.endsWith('.ppl')).map((f) => `${folder}/${f}`));
  // These two hold forms that do not compile yet, so there is nothing to check.
  const notYet = ['src/__tests__/programs/routes.ppl', 'src/__tests__/programs/spec.ppl'];
  it.each(notYet)('%s does not compile yet', (file) => {
    expect(compileTextPreview(readFileSync(join(LIB, file), 'utf8'), file).outcome).toBe('CompileFailure');
  });
  it.each(files.filter((file) => !notYet.includes(file)))('%s has no rule that can never work', (file) => {
    expect(analyzed(readFileSync(join(LIB, file), 'utf8')).found).toEqual([]);
  });
});

describe('P6.14 warnings: written, and changing nothing', () => {
  const warned = (source: string) => {
    const compiled = compileTextPreview(source, 'x.ppl');
    if (compiled.outcome !== 'PreviewPackage') throw new Error(compiled.diagnostics.map((d) => `${d.code} ${d.span.start.line} ${d.message}`).join('\n'));
    return analyzeWarnings(parseProgram(source, 'x.ppl').tree!, compiled.package);
  };
  const warnings = (...parts: string[]) => warned(program(SCOPE, ...parts));
  const at = (source: string, d: PplDiagnostic) => source.split('\n')[d.span.start.line - 1]!.slice(d.span.start.column - 1, d.span.end.column - 1);
  /** A program in which everything is used: the facts named, and a recommendation that reads them all. */
  const using = (names: string[], ...parts: string[]) => [...names.map((n) => fact(n)), ...parts];

  describe('CONDITION_CONSTANT', () => {
    it('a define with evidence in it that is always true, and one that is always false', () => {
      const found = warnings(...using(['A']), 'define "Either": "A holds" or not "A holds"\n', 'define "Neither": "A holds" and not "A holds"\n', flat('X', '"Either" or "Neither"'));
      expect(codes(found)).toEqual(['warning CONDITION_CONSTANT [Either]', 'warning CONDITION_CONSTANT [Neither]']);
      expect(found[0]!.message).toBe(`"Either" is never false: it is true once its evidence is known, and not known until then. If it is there to wait for an answer, keep it. Otherwise check the condition.`);
      expect(found[1]!.message).toContain('is never true: it is false once its evidence is known');
    });
    it('a define that evidence can change, and a constant with no evidence in it, give nothing', () => {
      expect(warnings(...using(['A', 'B']), 'define "Both": "A holds" and "B holds"\n', 'define "Yes": true\n', flat('X', '"Both" and "Yes"'))).toEqual([]);
    });
    it('an undecided item alone is not evidence', () => {
      expect(warnings(`undecided "U": Boolean explains 'x'\n`, fact('A'), 'define "Maybe": undecided "U" or not undecided "U"\n', flat('X', '"Maybe" and "A holds"'))).toEqual([]);
    });
  });

  describe('CLAUSE_NO_EFFECT', () => {
    it('a requirement the indication already says, at the condition', () => {
      const source = program(SCOPE, fact('A'), flat('X', '"A holds"', { requires: 'requires "A holds"' }));
      const found = warned(source);
      expect(codes(found)).toEqual(['warning CLAUSE_NO_EFFECT [X]']);
      expect(at(source, found[0]!)).toBe('"A holds"');
      expect(found[0]!.message).toMatch(/^"A holds" after 'requires' on line \d+ never changes whether "X" is proposed: the other conditions already decide it\. Take it out, or change it\.$/u);
    });
    it('an exclusion that can never be true', () => {
      const found = warnings(...using(['A', 'B']), flat('X', '"A holds"', { excluded: 'excluded when "B holds" and not "A holds"' }));
      expect(codes(found)).toEqual(['warning CLAUSE_NO_EFFECT [X]']);
      expect(found[0]!.message).toContain("after 'excluded when'");
    });
    it('a requirement that only waits for an answer is not useless: "asthma is present or absent"', () => {
      // Ben, a made-up patient: the plan applies to him and nothing is known yet about his asthma.
      const ben: Record<string, Answer> = { B: 'T' };
      const proposedFor = (requires: string) => {
        const source = program(SCOPE, ...using(['Asthma', 'B']), flat('X', '"B holds"', { requires }));
        const compiled = compileTextPreview(source, 'x.ppl');
        if (compiled.outcome !== 'PreviewPackage') throw new Error(JSON.stringify(compiled.diagnostics));
        return { warnings: codes(warned(source)), proposed: run(compiled.package, ben)['X']?.disposition?.value === 'Proposed' };
      };
      // With the line, Ben's recommendation waits for the answer, and the line is not called useless.
      expect(proposedFor('requires "Asthma holds" or not "Asthma holds"')).toEqual({ warnings: [], proposed: false });
      // Without it he gets the recommendation while his asthma is unknown: the line changed something.
      expect(proposedFor('requires none').proposed).toBe(true);
      // The same line beside a condition that already needs the answer is useless, and is still reported.
      const source = program(SCOPE, ...using(['Asthma']), flat('X', '"Asthma holds"', { requires: 'requires "Asthma holds" or not "Asthma holds"' }));
      expect(codes(warned(source))).toEqual(['warning CLAUSE_NO_EFFECT [X]']);
    });
    it('conditions that each change the outcome give nothing', () => {
      expect(warnings(...using(['A', 'B', 'C']), flat('X', '"A holds"', { requires: 'requires "B holds"', excluded: 'excluded when "C holds"' }))).toEqual([]);
    });
    it('a recommendation that can never be proposed is left to the error', () => {
      expect(warnings(fact('A'), flat('X', '"A holds"', { requires: 'requires "A holds"', excluded: 'excluded when "A holds"' }))).toEqual([]);
    });
    it('an override between two recommendations that are never proposed together (R-OVR-5)', () => {
      const found = warnings(fact('A'), flat('X', '"A holds"'), flat('Y', 'not "A holds"', { overrides: 'overrides "X"' }));
      expect(codes(found)).toEqual(['warning CLAUSE_NO_EFFECT [X]']);
      expect(found[0]!.message).toMatch(/^"Y", which overrides it on line \d+ never changes whether "X" is proposed/u);
    });
  });

  describe('UNUSED_DECLARATION', () => {
    it('evidence and a define that nothing depends on, each at its name', () => {
      const source = program(SCOPE, fact('A'), fact('B'), flat('X', '"A holds"'));
      const found = warned(source);
      expect(codes(found)).toEqual(['warning UNUSED_DECLARATION [Fact B]', 'warning UNUSED_DECLARATION [B holds]']);
      expect(found.map((d) => at(source, d))).toEqual(['"Fact B"', '"B holds"']);
      expect(found[0]!.message).toBe('The evidence "Fact B" is not used: no recommendation and no finding depends on it. Use it, or take it out.');
    });
    it('what a recommendation, a finding or the applicability reads is used', () => {
      expect(warnings(fact('A'), flat('X', '"A holds"'))).toEqual([]);
      expect(warnings(fact('A'), `finding "F": "A holds"\n  label 'l'\n`)).toEqual([]);
      expect(warned(program('applicability "In scope": "A holds"\n', fact('A')))).toEqual([]);
    });
    it('an unused codesystem, valueset, expansion and citation each give it [PSC A27]', () => {
      const more = `codesystem "Other": 'other'\nvalueset "Spare": 'vs/spare' version '1'\nexpansion "Spare" covers "CS" codes { 'c' from "CS" }\ncitation "Ref" file 'f.txt' sha256 '${'a'.repeat(64)}' lines 1 to 1 quote line 1 'q'`;
      const found = warned(defined(program(SCOPE, fact('A'), flat('X', '"A holds"')), more));
      expect(codes(found)).toEqual(['Other', 'Spare', 'Spare', 'Ref'].map((n) => `warning UNUSED_DECLARATION [${n}]`));
      expect(found.map((d) => d.message.split(' is not used')[0])).toEqual(['The code system "Other"', 'The value set "Spare"', 'The expansion of "Spare"', 'The citation "Ref"']);
    });
    it('a citation that something used cites, and the code system of a used expansion, are used', () => {
      const more = `citation "Ref" file 'f.txt' sha256 '${'a'.repeat(64)}' lines 1 to 1 quote line 1 'q'`;
      expect(warned(defined(program(SCOPE, fact('A'), flat('X', '"A holds"', { cites: 'cites "Ref"' })), more))).toEqual([]);
    });
    it('an undecided item that nothing names; and a label that spells a name is not a use', () => {
      const found = warnings(`undecided "U": Boolean explains 'x'\n`, fact('A'), fact('B'), `finding "F": "A holds"\n  label 'B holds'\n`);
      expect(codes(found)).toEqual(['U', 'Fact B', 'B holds'].map((n) => `warning UNUSED_DECLARATION [${n}]`));
    });
  });

  it('every warning is a warning, and none stops compilation', () => {
    const source = program(SCOPE, fact('A'), fact('B'), 'define "Either": "A holds" or not "A holds"\n', flat('X', '"A holds"', { requires: 'requires "A holds", "Either"' }));
    expect(compileTextPreview(source, 'x.ppl').outcome).toBe('PreviewPackage');
    expect(new Set(warned(source).map((d) => d.severity))).toEqual(new Set(['warning']));
    expect(codes(warned(source)).map((c) => c.split(' ')[1])).toEqual(['UNUSED_DECLARATION', 'UNUSED_DECLARATION', 'CONDITION_CONSTANT', 'CLAUSE_NO_EFFECT', 'CLAUSE_NO_EFFECT']);
  });

  const LIB = join(__dirname, '../../..');
  const files = ['src/__tests__/programs', 'try/programs', 'try/gerd'].flatMap((folder) => readdirSync(join(LIB, folder)).filter((f) => f.endsWith('.ppl')).map((f) => `${folder}/${f}`));
  // routes.ppl and spec.ppl do not compile yet (see above). A program that gains a warning needs its reason written here.
  it.each(files.filter((file) => !/\/(routes|spec)\.ppl$/u.test(file)))('%s gains no warning', (file) => {
    expect(warned(readFileSync(join(LIB, file), 'utf8'))).toEqual([]);
  });
});
