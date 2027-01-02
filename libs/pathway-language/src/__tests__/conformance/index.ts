/** EXPERIMENTAL, NONCLINICAL. Every evidence fixture, in the order of its ID. */
import { COMPILATION_FIXTURES } from './compilation.fixtures';
import { EVALUATION_GAPS_FIXTURES } from './evaluation-gaps.fixtures';
import { EVALUATION_KNOWN_FIXTURES } from './evaluation-known.fixtures';
import { EVALUATION_S1_FIXTURES } from './evaluation-s1.fixtures';
import { EVALUATION_S2_FIXTURES } from './evaluation-s2.fixtures';
import { EVALUATION_S3_FIXTURES } from './evaluation-s3.fixtures';
import { EVALUATION_S5_FIXTURES } from './evaluation-s5.fixtures';
import { EVALUATION_S6_FIXTURES } from './evaluation-s6.fixtures';
import type { EvidenceFixture, PreviewFixture } from './model';
import { PREVIEW_FIXTURES } from './preview.fixtures';
import { S1_TO_S3_FIXTURES } from './s1-to-s3.fixtures';
import { S1_TO_S4_FIXTURES } from './s1-to-s4.fixtures';
import { S1_TO_S5_FIXTURES } from './s1-to-s5.fixtures';
import { S1_TO_S6_FIXTURES } from './s1-to-s6.fixtures';

export const EVIDENCE_FIXTURES: readonly EvidenceFixture[] = [
  ...S1_TO_S3_FIXTURES,
  ...S1_TO_S4_FIXTURES,
  ...S1_TO_S5_FIXTURES,
  ...S1_TO_S6_FIXTURES,
  ...EVALUATION_KNOWN_FIXTURES,
  ...EVALUATION_S1_FIXTURES,
  ...EVALUATION_S2_FIXTURES,
  ...EVALUATION_S3_FIXTURES,
  ...EVALUATION_S5_FIXTURES,
  ...EVALUATION_S6_FIXTURES,
  ...EVALUATION_GAPS_FIXTURES,
  ...PREVIEW_FIXTURES,
  ...COMPILATION_FIXTURES,
].sort((a, b) => (a.id < b.id ? -1 : 1));

/** The preview fixture with this ID. */
export function previewFixture(id: string): PreviewFixture {
  const found = PREVIEW_FIXTURES.find((fx) => fx.id === id);
  if (found === undefined) throw new Error(`no preview fixture ${id}`);
  return found;
}
