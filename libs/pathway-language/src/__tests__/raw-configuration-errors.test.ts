/**
 * EXPERIMENTAL, NONCLINICAL. The raw-execution configuration-error boundary: expected input failures
 * from any stage leave `executeFromRawRecords` as RawExecutionConfigurationError and
 * `executePreviewFromRawRecords` as RawPreviewConfigurationError, with the stage error kept
 * as `cause`. Errors already of the boundary type and unexpected defects propagate as the same object.
 * Core regressions use real malformed context bindings; fault injection only where noted.
 */
import { readFileSync } from 'node:fs';
import { caseScenario } from './support/scenario';
import { join } from 'node:path';
import * as boundModule from '../bound';
import * as evidenceModule from '../s6/evidence';
import * as fromRecords from '../execute/from-records';
import {
  EncounterCheckConfigurationError,
  EpisodeCheckConfigurationError,
  compileText,
  compileTextPreview,
  RawExecutionConfigurationError,
  RawPreviewConfigurationError,
  SelectionConfigurationError,
} from '../index';
// The engine's own functions, which are no longer part of the public API (card P5.8).
import { executeRawTyped as executeFromRawRecords, previewRawTyped as executePreviewFromRawRecords } from './support/typed-records';
import { EXIT, run } from '../try/try-ppl';
import { executeTyped, previewTyped } from './support/typed-records';

const ROOT = join(__dirname, '..', '..');
type Json = { [k: string]: any }; // test documents are untyped JSON
const load = (p: string): Json => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));
// P5.6: the programs are the text files beside the JSON ones.
const text = (p: string): string => readFileSync(join(ROOT, p), 'utf8');
const SCHEMATIC = text('try/programs/schematic.ppl');
const MIXED = text('try/programs/schematic-preview.ppl');
const ESTABLISHED: Json = caseScenario(join(ROOT, 'try/scenarios/established.pplcase'));

/** `p` with `from` (written exactly once) replaced by `to`. */
const edited = (p: string, from: string | RegExp, to: string): string => {
  const c = p.replace(from, () => to);
  if (c === p) throw new Error(`cannot replace ${String(from)}`);
  return c;
};
const undecided = (id: string, type: string, before: string) => `undecided "${id}": ${type} explains '${id} not decided yet'\n\n${before}`;
/** Two complete queries: the mixed program with q.alt's hole filled by q.demo's own criterion. */
const TWO_COMPLETE = edited(edited(MIXED, 'established when undecided "H-ALT-EST"', "established when assertion = 'Affirmed'"), /undecided "H-ALT-EST": Boolean\n  explains .*\n/, '');
const REFUTES_HOLE = edited(edited(SCHEMATIC, "refuted when assertion = 'Denied'", 'refuted when undecided "H-REFUTES"'), 'applicability "applicability"', undecided('H-REFUTES', 'Boolean', 'applicability "applicability"'));
const WHOLE_HOLE = edited(edited(SCHEMATIC, /evidence "q\.demo"\n(  .*\n)+/, 'evidence "q.demo": undecided "H-C"\n'), 'applicability "applicability"', undecided('H-C', 'Evidence', 'applicability "applicability"'));

const input = (ctx: { episode?: unknown; encounter?: unknown } = {}) =>
  ({
    subject: ESTABLISHED.context.subject,
    revisions: ESTABLISHED.records,
    retractions: ESTABLISHED.retractions,
    contextEncounter: 'encounter' in ctx ? ctx.encounter : ESTABLISHED.context.encounter,
    contextEpisode: 'episode' in ctx ? ctx.episode : ESTABLISHED.context.episode,
    snapshot: { id: ESTABLISHED.snapshot, coverage: ESTABLISHED.coverage, failures: ESTABLISHED.failures, rejectedItems: ESTABLISHED.rejectedItems },
  }) as never;
const compiled = (p: string) => {
  const c = compileText(p, 'x.ppl');
  if (c.outcome !== 'Compiled') throw new Error('expected a compiled package');
  return c.package;
};
const preview = (p: string) => {
  const c = compileTextPreview(p, 'x.ppl');
  if (c.outcome !== 'PreviewPackage') throw new Error('expected a preview package');
  return c.package;
};
const thrown = (f: () => unknown): unknown => {
  try {
    f();
  } catch (e) {
    return e;
  }
  throw new Error('expected a throw');
};

const MALFORMED = [
  { name: 'episode', ctx: { episode: { known: 5 } }, stage: EpisodeCheckConfigurationError, message: 'malformed evaluation episode {"known":5}' },
  { name: 'encounter', ctx: { encounter: { unknown: [] } }, stage: EncounterCheckConfigurationError, message: 'malformed evaluation encounter {"unknown":[]}' },
] as const;

afterEach(() => jest.restoreAllMocks());

describe('malformed context bindings leave through the entry point own boundary error', () => {
  const normal = [
    ['one query', () => compiled(SCHEMATIC)],
    ['two queries', () => compiled(TWO_COMPLETE)],
  ] as const;
  const previews = [
    ['complete query', () => preview(SCHEMATIC)],
    ['criterion-holed query', () => preview(REFUTES_HOLE)],
    ['mixed program (complete + holed)', () => preview(MIXED)],
  ] as const;

  for (const m of MALFORMED) {
    for (const [what, pkg] of normal) {
      it(`normal, ${what}: malformed ${m.name} → RawExecutionConfigurationError, stage error as cause`, () => {
        const e = thrown(() => executeFromRawRecords(pkg(), input(m.ctx))) as Error;
        expect(e).toBeInstanceOf(RawExecutionConfigurationError);
        expect(e.message).toBe(m.message);
        expect(e.cause).toBeInstanceOf(m.stage);
        expect((e.cause as Error).message).toBe(m.message);
      });
    }
    for (const [what, pkg] of previews) {
      it(`preview, ${what}: malformed ${m.name} → RawPreviewConfigurationError, stage error as cause`, () => {
        const e = thrown(() => executePreviewFromRawRecords(pkg(), input(m.ctx))) as Error;
        expect(e).toBeInstanceOf(RawPreviewConfigurationError);
        expect(e.message).toBe(m.message);
        expect(e.cause).toBeInstanceOf(m.stage);
      });
    }
  }

  it('valid input still evaluates in every one of these shapes', () => {
    expect(executeTyped(compiled(SCHEMATIC), input()).outputs['f.demo']).toMatchObject({ status: { value: 'True' } });
    expect(executeTyped(compiled(TWO_COMPLETE), input()).outputs['f.both']).toMatchObject({ status: { value: 'True' } });
    expect(previewTyped(preview(SCHEMATIC), input()).outputs['f.demo']).toMatchObject({ status: { value: 'True' } });
    expect(previewTyped(preview(REFUTES_HOLE), input()).outputs['f.demo']).toMatchObject({ status: { marker: { holes: ['H-REFUTES'] } } });
    expect(previewTyped(preview(MIXED), input()).outputs['f.demo']).toMatchObject({ status: { value: 'True' } });
  });

  it('whole-contract hole: still no stage runs, so a malformed binding is not read (unchanged)', () => {
    const r = executePreviewFromRawRecords(preview(WHOLE_HOLE), input({ episode: { known: 5 } })) as Json;
    expect(r.queryAuthoring).toBe('Incomplete');
    expect(r.previewQuery).toMatchObject({ contract: 'WholeContractHole', stagesRun: [] });
    expect(r.stagesRun).toEqual([]);
  });
});

describe('a multi-query failure fails the whole call (fault injection)', () => {
  it('the second query failing after the first succeeded gives the boundary error and no result', () => {
    const real = boundModule.selectForQuery;
    const stageError = new EpisodeCheckConfigurationError('injected on the second query');
    let calls = 0;
    jest.spyOn(boundModule, 'selectForQuery').mockImplementation((i) => {
      calls += 1;
      if (calls === 2) throw stageError;
      return real(i);
    });
    const ev = jest.spyOn(evidenceModule, 'queryEvidence');
    const e = thrown(() => executeFromRawRecords(compiled(TWO_COMPLETE), input())) as Error;
    expect(calls).toBe(2);
    expect(ev).toHaveBeenCalledTimes(1);
    expect(e).toBeInstanceOf(RawExecutionConfigurationError);
    expect(e.cause).toBe(stageError);
    expect(e.message).toBe('injected on the second query');
  });
});

describe('boundary errors are not wrapped again; defects propagate as the same object', () => {
  it('a boundary error raised by the entry point itself has no cause', () => {
    const extra = { ...(input() as Json), query: 'q.demo' };
    const n = thrown(() => executeFromRawRecords(compiled(SCHEMATIC), extra as never)) as Error;
    expect(n).toBeInstanceOf(RawExecutionConfigurationError);
    expect(n.cause).toBeUndefined();
    const p = thrown(() => executePreviewFromRawRecords(preview(SCHEMATIC), extra as never)) as Error;
    expect(p).toBeInstanceOf(RawPreviewConfigurationError);
    expect(p.cause).toBeUndefined();
  });

  it('a boundary error raised inside the query loop propagates unchanged (fault injection)', () => {
    const n = new RawExecutionConfigurationError('already at the boundary');
    jest.spyOn(boundModule, 'selectForQuery').mockImplementation(() => {
      throw n;
    });
    expect(thrown(() => executeFromRawRecords(compiled(SCHEMATIC), input()))).toBe(n);
    const p = new RawPreviewConfigurationError('already at the boundary');
    jest.spyOn(boundModule, 'selectForPreviewCompleteQuery').mockImplementation(() => {
      throw p;
    });
    expect(thrown(() => executePreviewFromRawRecords(preview(SCHEMATIC), input()))).toBe(p);
  });

  // A stage configuration error that only engine-built input could cause (here S4's) is a defect, not caller input.
  for (const [what, make] of [
    ['a plain Error', () => new Error('engine defect')],
    ['an engine-internal stage configuration error', () => new SelectionConfigurationError('engine-built S3 rejected')],
  ] as const) {
    it(`${what} propagates as the same object from both entry points (fault injection)`, () => {
      const err = make();
      jest.spyOn(evidenceModule, 'queryEvidence').mockImplementation(() => {
        throw err;
      });
      expect(thrown(() => executeFromRawRecords(compiled(SCHEMATIC), input()))).toBe(err);
      expect(thrown(() => executePreviewFromRawRecords(preview(SCHEMATIC), input()))).toBe(err);
    });
  }
});

describe('try:ppl maps only the two boundary errors to exit 3', () => {
  // No case that the reader accepts has a context of the wrong shape, so the engine's refusal is put in its place
  // (card P5.8; the JSON scenarios that reached it are gone).
  const SCENARIO = 'try/scenarios/established.pplcase';
  afterEach(() => jest.restoreAllMocks());

  it('normal → RawExecutionConfigurationError, preview → RawPreviewConfigurationError, exit 3', () => {
    jest.spyOn(fromRecords, 'executeFromRecords').mockImplementation(() => {
      throw new RawExecutionConfigurationError('malformed evaluation episode {"known":5}');
    });
    const n = run(['--program', 'try/programs/schematic.ppl', '--scenario', SCENARIO], ROOT);
    expect(n.code).toBe(EXIT.configuration);
    expect(n.stdout).toBe('');
    expect(n.stderr).toBe('configuration error (the engine rejected this input; no evaluation happened): malformed evaluation episode {"known":5}\n');
    jest.spyOn(fromRecords, 'executePreviewFromRecords').mockImplementation(() => {
      throw new RawPreviewConfigurationError('malformed evaluation episode {"known":5}');
    });
    const p = run(['--program', 'try/programs/schematic.ppl', '--scenario', SCENARIO, '--preview'], ROOT);
    expect(p.code).toBe(EXIT.configuration);
    expect(p.stderr).toMatch(/^configuration error \(.*malformed evaluation episode/);
  });

  it('any other error, a stage configuration error included, is not exit 3: run() rethrows it (main exits 70)', () => {
    for (const err of [new Error('engine defect'), new SelectionConfigurationError('engine-built S3 rejected')]) {
      jest.spyOn(evidenceModule, 'queryEvidence').mockImplementation(() => {
        throw err;
      });
      expect(thrown(() => run(['--program', 'try/programs/schematic.ppl', '--scenario', SCENARIO], ROOT))).toBe(err);
      jest.restoreAllMocks();
    }
  });
});
