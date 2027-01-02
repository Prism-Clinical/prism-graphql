/** EXPERIMENTAL, NONCLINICAL. Every way to change one field of a built value, for the tables of `../identity/` (card P4.2). */
import { absent, malformed, present } from '../../index';
import type { Shape } from '../../record/build';

/** Another readable value of each shape. `choice` takes another of its allowed values. */
const other = (shape: Shape, value: any): unknown => {
  switch (shape.is) {
    case 'text': return `${value} changed`;
    case 'texts': return [...value, 'another'];
    case 'choice': return shape.allowed.find((x) => x !== value);
    case 'codes': return value.slice(0, 1);
    case 'date': return { date: '2020-02-02', time: null };
    case 'moment': return '2020-02-02T00:00:00.000Z';
    case 'quantity': return { ...value, unit: `${value.unit} changed` };
    case 'list': return [absent, ...value.slice(1)];
    case 'members': throw new Error('the members are changed one by one');
  }
};
/** Every field below `fields`, by its path, with each way to change only it: another value, left out, unreadable. */
export function changes(shapes: { readonly [name: string]: Shape }, given: any, path = ''): [string, string, any][] {
  return Object.entries(shapes).flatMap(([name, shape]) => {
    const at = `${path}${name}`;
    const field = given[name];
    if (field.state !== 'present') throw new Error(`the base must state ${at}`);
    const put = (x: unknown) => ({ ...given, [name]: x });
    const ways: [string, string, any][] = [[at, 'left out', put(absent)], [at, 'unreadable', put(malformed({ number: '1' }))]];
    if (shape.is === 'members') return [...ways, ...changes(shape.members, field.value, `${at}.`).map(([p, how, v]): [string, string, any] => [p, how, put(present(v))])];
    if (shape.is === 'codes') {
      const [first, ...rest] = field.value;
      ways.push(...changes({ system: { is: 'text' }, code: { is: 'text' } }, first, `${at}[].`).map(([p, how, v]): [string, string, any] => [p, how, put(present([v, ...rest]))]));
    }
    return [...ways, [at, 'another value', put(present(other(shape, field.value)))]];
  });
}
