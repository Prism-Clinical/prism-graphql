// TEMPORARY: deleted in P5.9
/**
 * The 15 JSON programs and the UTI draft, each with its converted text (P2.10). Paths are from the library folder.
 * `version` is the library version the text was given: '0' for all, because no program's history gives a better
 * one (none was ever published or versioned; each is a trial or demonstration draft) [PSC A17].
 * `library` is the text's library name where it is not the JSON program's: four programs are a changed copy of
 * another and kept its name, so two different programs had one name and version. Each copy has a name of its own
 * in text (owner, 2027-01-01). The JSON files keep the old name; the comparison gives the JSON program the new one.
 */
const DOCS = '../../docs/superpowers/records/pathway-language';
const ARTIFACTS = `${DOCS}/provider-assessment-loop/artifacts`;
const TEXTS = 'src/__tests__/programs';

export const PROGRAMS: readonly { readonly json: string; readonly text: string; readonly version: '0'; readonly library?: string }[] = [
  { json: 'try/programs/schematic.ppl.json', text: 'try/programs/schematic.ppl', version: '0' },
  { json: 'try/programs/schematic-preview.ppl.json', text: 'try/programs/schematic-preview.ppl', version: '0' },
  { json: 'try/gerd/synthetic.ppl.json', text: 'try/gerd/synthetic.ppl', version: '0' },
  { json: 'try/gerd/source-preview.ppl.json', text: 'try/gerd/source-preview.ppl', version: '0' },
  { json: `${DOCS}/programs/gerd-progressive-dysphagia.ppl.json`, text: `${TEXTS}/gerd-progressive-dysphagia.ppl`, version: '0' },
  { json: `${DOCS}/programs/schematic-demo-finding.ppl.json`, text: `${TEXTS}/schematic-demo-finding.ppl`, version: '0' },
  { json: `${ARTIFACTS}/A1/uti-synthetic.ppl.json`, text: `${TEXTS}/a1-uti-synthetic.ppl`, version: '0' },
  { json: `${ARTIFACTS}/C2/gerd-sources-edit.ppl.json`, text: `${TEXTS}/c2-gerd-sources-edit.ppl`, version: '0', library: 'trial.c2.gerd.sources-edit' },
  { json: `${ARTIFACTS}/C2/uti-criteria-swap.ppl.json`, text: `${TEXTS}/c2-uti-criteria-swap.ppl`, version: '0', library: 'trial.c2.uti.criteria-swap' },
  { json: `${ARTIFACTS}/R1/gerd-education.sketch.ppl.json`, text: `${TEXTS}/r1-gerd-education-sketch.ppl`, version: '0' },
  { json: `${ARTIFACTS}/R1/uti-education.sketch.ppl.json`, text: `${TEXTS}/r1-uti-education-sketch.ppl`, version: '0' },
  { json: `${ARTIFACTS}/R6/gerd-education.companion.ppl.json`, text: `${TEXTS}/r6-gerd-education-companion.ppl`, version: '0' },
  { json: `${ARTIFACTS}/R6/uti-education.companion.ppl.json`, text: `${TEXTS}/r6-uti-education-companion.ppl`, version: '0' },
  { json: `${ARTIFACTS}/R9/gerd-education.episode-only.ppl.json`, text: `${TEXTS}/r9-gerd-education-episode-only.ppl`, version: '0', library: 'trial.r9.gerd.education-episode-only' },
  { json: `${ARTIFACTS}/R9/uti-education.episode-only.ppl.json`, text: `${TEXTS}/r9-uti-education-episode-only.ppl`, version: '0', library: 'trial.r9.uti.education-episode-only' },
  { json: `${DOCS}/gap-analysis/uti-treatment/uti.ppl.json`, text: `${TEXTS}/uti-treatment.ppl`, version: '0' },
];
