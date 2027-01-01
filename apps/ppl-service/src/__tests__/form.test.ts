import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FirstSeen } from '../first-seen';
import { formOf, tryPatient, type PatientInput } from '../form';

const fixture = (name: string) => readFileSync(join(__dirname, 'fixtures', name), 'utf8');
const plan = (change: (text: string) => string = (text) => text) => [{ name: 'knee.ppl', text: change(fixture('knee.ppl')) }, { name: 'knee.txt', text: fixture('knee.txt') }];
const patient = (answers: PatientInput['answers'], expects: PatientInput['expects'] = []): PatientInput => ({ name: 'P', answers, unread: [], expects });

it('names the facts whose value another answer changed', () => {
  // Both facts now read the codes of the first.
  const files = plan((text) => text.replace('concept in "Has an open wound codes"', 'concept in "Cannot put weight on it codes"'));
  const tried = tryPatient(files, patient([{ fact: 'Cannot put weight on it (records)', answer: 'yes' }]));
  expect(tried.changedFacts).toEqual([{ fact: 'Has an open wound (records)', answer: 'nothing', value: 'True' }]);
});

it('says so when the plan is not read', () => {
  const files = plan((text) => text.replace('applicability', 'aplicability'));
  expect(formOf(files).problem).toMatch(/does not read the plan/);
  expect(tryPatient(files, patient([])).problem).toMatch(/does not read the plan/);
});

it('says "first" only when it is known', () => {
  const since = new Date(1000);
  const [older, newer, other] = [{ id: 'a', createdAt: new Date(999) }, { id: 'a', createdAt: new Date(1001) }, { id: 'b', createdAt: new Date(1001) }];
  const [one, two] = ['yes', 'no'].map((answer) => patient([{ fact: 'f', answer: answer as 'yes' }], [{ rule: 'r', value: 'True' }]));
  const seen = new FirstSeen(since, 1);
  seen.remember('a', one!);
  // The result may have been shown before this process started.
  expect([seen.cameFirst(newer!, one!), seen.cameFirst(older!, one!), seen.cameFirst(other!, one!)]).toEqual([true, false, false]);
  // No room: the new one is not known, and the old one still is.
  seen.remember('a', two!);
  expect([seen.cameFirst(newer!, two!), seen.cameFirst(newer!, one!)]).toEqual([false, true]);
});
