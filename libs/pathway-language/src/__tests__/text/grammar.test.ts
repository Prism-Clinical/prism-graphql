import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readdirSync, readFileSync, rmdirSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { BaseErrorListener, CharStream, CommonTokenStream } from 'antlr4ng';
import { PplLexer } from '../../text/grammar/generated/PplLexer';
import { PplParser } from '../../text/grammar/generated/PplParser';
import { TRIAL_RULES } from './trial-rules';

const grammarDir = join(__dirname, '../../text/grammar');
const programsDir = join(__dirname, '../programs');
const read = (...path: string[]) => readFileSync(join(...path), 'utf8');
const sha256 = (text: string) => createHash('sha256').update(text).digest('hex');

function syntaxErrors(text: string): string[] {
  const errors: string[] = [];
  const listener = new (class extends BaseErrorListener {
    override syntaxError(_r: unknown, _s: unknown, line: number, column: number, message: string): void {
      errors.push(`${line}:${column + 1} ${message}`);
    }
  })();
  const lexer = new PplLexer(CharStream.fromString(text));
  const parser = new PplParser(new CommonTokenStream(lexer));
  for (const recognizer of [lexer, parser]) {
    recognizer.removeErrorListeners();
    recognizer.addErrorListener(listener);
  }
  parser.program();
  return errors;
}

/** Every named rule, with the origin its comment states and a digest of its text (spacing ignored). */
function grammarRules(): Map<string, { origin: string; digest: string }> {
  const rules = new Map<string, { origin: string; digest: string }>();
  const pattern = /^\/\/ \[(CQL|CQL, reduced|PPL)\].*\n(?:\/\/.*\n)*(?:fragment )?(\w+)\n( +:[\s\S]*?\n +;)$/gm;
  for (const [, origin, name, body] of read(grammarDir, 'Ppl.g4').matchAll(pattern)) {
    rules.set(name!, { origin: origin!, digest: sha256(body!.replace(/\s+/g, ' ')).slice(0, 12) });
  }
  return rules;
}

/** Rule names in backticks under one heading of NOTICE.md. */
function noticeNames(heading: string): string[] {
  const section = read(grammarDir, 'NOTICE.md').split(/^## /m).find((s) => s.startsWith(`${heading}\n`));
  if (section === undefined) throw new Error(`NOTICE.md has no section "${heading}"`);
  return [...section.matchAll(/^\| `(\w+)`/gm)].map((m) => m[1]!).sort();
}

describe('grammar', () => {
  it.each(readdirSync(programsDir).filter((file) => file.endsWith('.ppl')).sort())('reads %s with no errors', (file) => {
    expect(syntaxErrors(read(programsDir, file))).toEqual([]);
  });

  it('reports an error for text outside the grammar', () => {
    expect(syntaxErrors(`${read(programsDir, 'spec.ppl')}\ndefine "A": exists "B"\n`)).not.toEqual([]);
  });

  it('is what the generated parser was made from', () => {
    const out = mkdtempSync(join(tmpdir(), 'ppl-grammar-'));
    const script = /"gen:grammar": "([^"]+)"/.exec(read(__dirname, '../../../package.json'))![1]!;
    const args = script.replace('src/text/grammar/generated', out).split(' ').slice(1);
    try {
      execFileSync(process.execPath, ['node_modules/antlr-ng/dist/cli/runner.js', ...args], { cwd: join(__dirname, '../../..') });
      const files = readdirSync(out).sort();
      expect(files).toContain('PplParser.ts');
      expect(files).toEqual(readdirSync(join(grammarDir, 'generated')).sort());
      for (const file of files) expect({ file, same: read(out, file) === read(grammarDir, 'generated', file) }).toEqual({ file, same: true });
    } finally {
      for (const file of readdirSync(out)) unlinkSync(join(out, file));
      rmdirSync(out);
    }
  }, 30_000);
});

describe('NOTICE.md', () => {
  it('contains the Apache 2.0 licence text of the pinned commit', () => {
    const licence = /```text\n([\s\S]*?)```/.exec(read(grammarDir, 'NOTICE.md'))?.[1] ?? '';
    expect(sha256(licence)).toBe('a8ad31b1c3f40dca5a84119351b8fa8ddc868edd77fad8a8ebf6d8f2d16fa4ae');
  });

  it.each([
    ['Copied from CQL', 'CQL'],
    ['Copied from CQL and changed', 'CQL, reduced'],
    ['Added by PPL', 'PPL'],
  ])('"%s" lists exactly the rules marked [%s]', (heading, origin) => {
    const marked = [...grammarRules()].filter(([, rule]) => rule.origin === origin).map(([name]) => name).sort();
    expect(marked.length).toBeGreaterThan(0);
    expect(noticeNames(heading)).toEqual(marked);
  });

  it('accounts for every rule that differs from the trial grammar', () => {
    const now = grammarRules();
    const names = new Set([...Object.keys(TRIAL_RULES), ...now.keys()]);
    const changed = [...names].filter((name) => TRIAL_RULES[name] !== now.get(name)?.digest).sort();
    expect(noticeNames('Changed since the trial')).toEqual(changed);
  });
});
