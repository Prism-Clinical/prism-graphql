'use strict';
/**
 * R9 review F2: structural validation of one deviations.json explanation. An entry that fails here
 * never explains a mismatch. Presence is tested with Object.hasOwn, never truthiness, so false, null,
 * 0, "" and [] are legitimate expected/observed values.
 */
const CLASSIFICATIONS = [ // prompts/R9.md, "Classify every finding as exactly one of"
  'demonstrated language capability',
  'implementation defect',
  'language limitation',
  'missing source information',
  'unresolved authoring decision',
  'presentation or explanation limitation',
  'incorrect trial prediction',
  'clinical interpretation requiring review',
];
// A check identifier as trial.js produces it: <gerd|uti|sameEngineBehavior>.<segment>[.<segment>…], no whitespace.
const CHECK = /^(gerd|uti|sameEngineBehavior)(\.[^\s.]+)+$/;
const text = (v) => typeof v === 'string' && v.trim() !== '';

/** Reasons the entry is invalid; empty when valid. */
function invalidReasons(d) {
  if (d === null || typeof d !== 'object' || Array.isArray(d)) return ['not an object'];
  const r = [];
  if (typeof d.check !== 'string' || !CHECK.test(d.check)) r.push('check is not a valid check identifier');
  if (!Object.hasOwn(d, 'expected')) r.push('expected member missing');
  if (!Object.hasOwn(d, 'observed')) r.push('observed member missing');
  if (!text(d.explanation)) r.push(Object.hasOwn(d, 'explanation') ? 'explanation blank or not text' : 'explanation missing');
  if (!text(d.contract)) r.push(Object.hasOwn(d, 'contract') ? 'contract reference blank or not text' : 'contract reference missing');
  if (!Object.hasOwn(d, 'classification')) r.push('classification missing');
  else if (!CLASSIFICATIONS.includes(d.classification)) r.push(`classification ${JSON.stringify(d.classification)} is not an approved classification`);
  return r;
}

module.exports = { CLASSIFICATIONS, invalidReasons };
