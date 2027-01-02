import { resolveNames } from '../../text/names';
import { parseProgram } from '../../text/parse';

const HEADER = "ppl 2\nlibrary X version '1'\n";
/** The diagnostics of name resolution for a program body, which must parse cleanly. Lines count from the body's first. */
const resolve = (body: string) => {
  const { tree, diagnostics } = parseProgram(HEADER + body, 'x.ppl');
  expect(diagnostics).toEqual([]);
  return resolveNames(tree!);
};
const errors = (body: string) =>
  resolve(body).diagnostics.map((d) => `${d.code} ${d.span.start.line - 2}:${d.span.start.column}${d.related ? ` (first ${d.related.start.line - 2}:${d.related.start.column})` : ''} [${d.rule}] ${d.message}`);
const codes = (body: string) => resolve(body).diagnostics.map((d) => d.code);

const EVIDENCE = (name: string) => `evidence ${name}: undecided "E rule"\n`;
const E_RULE = `undecided "E rule": Evidence explains 'Not decided.'\n`;

describe('P2.2 one namespace (R-DL-1)', () => {
  it('lists every declaration, route nodes included, by its name', () => {
    const { names, diagnostics } = resolve(
      `definitions { codesystem "CS": 'cs'\nvalueset "VS": 'vs'\ncitation "C" file 'f.md' sha256 '${'a'.repeat(64)}' lines 1 to 2 }\n` +
        `${E_RULE}${EVIDENCE('"E"')}applicability "A": true\ndefine "D": "E".value\nfinding "F": "D" label 'L'\n` +
        `root "R" when "D" { step "S" when "D" { choice "Ch" one of { option "O" when "D" { } option "O2" when "D" { } } } group "G" { } }\n`,
    );
    expect(diagnostics).toEqual([]);
    expect([...names].map(([name, entry]) => `${name}:${entry.kind}`).sort()).toEqual(
      ['A:applicability', 'C:citation', 'CS:codesystem', 'Ch:choice', 'D:define', 'E rule:undecided', 'E:evidence', 'F:finding', 'G:group', 'O2:option', 'O:option', 'R:root', 'S:step', 'VS:valueset'].sort(),
    );
    expect(names.get('D')!.node.kind).toBe('define');
  });

  it('reports the same name on a define and an evidence as DUPLICATE_NAME, naming both lines', () => {
    expect(errors(`${E_RULE}define "X": true\n${EVIDENCE('"X"')}`)).toEqual([
      'DUPLICATE_NAME 3:10 (first 2:8) [X] "X" is already the name of a \'define\' on line 4. Each name has one definition, whatever kind of thing it names.',
    ]);
  });

  it('reports each later use of a name, and a node name that clashes with a declaration', () => {
    expect(codes('define "X": true\ndefine "X": true\ndefine "X": true\n')).toEqual(['DUPLICATE_NAME', 'DUPLICATE_NAME']);
    expect(errors('define "S": true\nroot "R" when "S" { step "S" when "S" { } }\n')).toEqual([
      'DUPLICATE_NAME 2:26 (first 1:8) [R] "S" is already the name of a \'define\' on line 3. Each name has one definition, whatever kind of thing it names.',
    ]);
  });

  it('treats composed and decomposed "é" as two names (review focus 3)', () => {
    const composed = '"caf\u00e9"';
    const decomposed = '"cafe\u0301"';
    expect(codes(`define ${composed}: true\ndefine ${decomposed}: true\n`)).toEqual([]);
    expect(errors(`define ${composed}: true\ndefine "Y": ${decomposed}\n`)).toEqual([
      `UNDEFINED_REFERENCE 2:13 [Y] Nothing is named ${decomposed}. A name must match exactly, letter for letter and space for space.`,
    ]);
  });

  it('does not match "A " to "A"', () => {
    expect(errors('define "A": true\ndefine "Y": "A "\n')).toEqual([
      'UNDEFINED_REFERENCE 2:13 [Y] Nothing is named "A ". A name must match exactly, letter for letter and space for space.',
    ]);
  });
});

describe('P2.2 what a condition may name (R-CQL-3, R-LANG-14)', () => {
  it('refuses evidence without .value and suggests it', () => {
    expect(errors(`${E_RULE}${EVIDENCE('"E"')}define "D": "E"\n`)).toEqual([
      'TYPE_MISMATCH 3:13 [D] "E" is evidence, not a condition. Write "E".value to read it.',
    ]);
  });

  it('refuses a citation, a value set or a recommendation used as a condition', () => {
    const body =
      `definitions { citation "C" file 'f.md' sha256 '${'a'.repeat(64)}' lines 1 to 2\nvalueset "VS": 'vs' }\n` +
      `recommendation "Rec" action education 'T' direction for strength none indicated when "A" requires none excluded when none safety 'nonclinical-no-safety-checks' version '0' review clinician\n` +
      'applicability "A": true\n';
    expect(errors(`${body}define "D1": "C"\ndefine "D2": "VS" and "A"\ndefine "D3": not "Rec"\n`)).toEqual([
      'TYPE_MISMATCH 5:14 [D1] "C" is a citation, so it cannot be used as a condition. A condition names a \'define\' or the applicability.',
      'TYPE_MISMATCH 6:14 [D2] "VS" is a value set, so it cannot be used as a condition. A condition names a \'define\' or the applicability.',
      'TYPE_MISMATCH 7:18 [D3] "Rec" is a recommendation, so it cannot be used as a condition. A condition names a \'define\' or the applicability.',
    ]);
  });

  it('refuses "X".other: only .value may follow a name', () => {
    expect(errors(`${E_RULE}${EVIDENCE('"E"')}define "D": "E".other\n`)).toEqual([
      'TYPE_MISMATCH 3:17 [D] Only .value may follow a name, and this is .other.',
    ]);
  });

  it('refuses .value on something that is not evidence', () => {
    expect(errors('define "A": true\ndefine "D": "A".value\n')).toEqual([
      'TYPE_MISMATCH 2:13 [D] .value reads evidence, and "A" is a \'define\'. Name it without .value.',
    ]);
  });

  it('refuses an undecided item named without the word, and the word on something else', () => {
    expect(errors(`undecided "U": Boolean explains 'x'\ndefine "A": true\ndefine "D": "U"\ndefine "D2": undecided "A"\n`)).toEqual([
      'TYPE_MISMATCH 3:13 [D] "U" is an undecided item. Write undecided "U" to use it.',
      'TYPE_MISMATCH 4:24 [D2] "A" is a \'define\', not an undecided item.',
    ]);
  });

  it('checks conditions wherever they stand: findings, recommendations and routes', () => {
    expect(
      errors(
        `finding "F": "Nope1" label 'L'\n` +
          `recommendation "Rec" action education 'T' direction for strength none indicated when "Nope2" requires "Nope3" excluded when "Nope4" safety 'nonclinical-no-safety-checks' version '0' review clinician\n` +
          `root "R" when "Nope5" { stop when "Nope6" recommend "Nope7" }\n`,
      ).map((line) => line.split(' ').slice(0, 3).join(' ')),
    ).toEqual(['UNDEFINED_REFERENCE 1:14 [F]', 'UNDEFINED_REFERENCE 2:86 [Rec]', 'UNDEFINED_REFERENCE 2:103 [Rec]', 'UNDEFINED_REFERENCE 2:125 [Rec]', 'UNDEFINED_REFERENCE 3:15 [R]', 'UNDEFINED_REFERENCE 3:35 [R]', 'UNDEFINED_REFERENCE 3:53 [R]']);
  });
});

describe('P2.2 names in clauses', () => {
  it('checks cites, concept, expansion, overrides and undecided clauses', () => {
    expect(
      errors(
        `define "D": true cites "D" definitions {\n` +
          `expansion "D" covers "Nope" codes { 'c' from "D" } }\n` +
          `finding "F": "D" label 'L' urgency undecided "D"\n` +
          `recommendation "Rec" action education 'T' direction for strength none indicated when "D" requires undecided list "D" excluded when none overrides "D" safety undecided "Nope" review clinician\n`,
      ),
    ).toEqual([
      'TYPE_MISMATCH 1:24 [D] "D" is a \'define\', not a citation.',
      'TYPE_MISMATCH 2:11 [null] "D" is a \'define\', not a value set.',
      'UNDEFINED_REFERENCE 2:22 [null] Nothing is named "Nope". A name must match exactly, letter for letter and space for space.',
      'TYPE_MISMATCH 2:46 [null] "D" is a \'define\', not a code system.',
      'TYPE_MISMATCH 3:46 [F] "D" is a \'define\', not an undecided item.',
      'TYPE_MISMATCH 4:114 [Rec] "D" is a \'define\', not an undecided item.',
      'TYPE_MISMATCH 4:147 [Rec] "D" is a \'define\', not a recommendation.',
      'UNDEFINED_REFERENCE 4:168 [Rec] Nothing is named "Nope". A name must match exactly, letter for letter and space for space.',
    ]);
  });

  it('reports a list that names one thing twice once names are looked up, at the second (R-LANG-17)', () => {
    expect(errors(`definitions { codesystem "One": 'cs'\ncodesystem "Other": 'cs'\nvalueset "VS": 'vs'\nexpansion "VS" covers "One", "Other" codes none }\n`)).toEqual([
      'SYNTAX_ERROR 4:30 (first 4:23) [null] "Other" and "One" are two names for the code system \'cs\', so it is listed twice in \'covers\'.',
    ]);
  });

  it('accepts the spec example', () => {
    const { readFileSync } = jest.requireActual<typeof import('node:fs')>('node:fs');
    const spec = readFileSync(`${__dirname}/../programs/spec.ppl`, 'utf8');
    const { tree, diagnostics } = parseProgram(spec, 'spec.ppl');
    expect(diagnostics).toEqual([]);
    expect(resolveNames(tree!).diagnostics).toEqual([]);
  });
});
