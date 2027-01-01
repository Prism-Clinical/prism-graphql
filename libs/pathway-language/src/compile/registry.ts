/**
 * EXPERIMENTAL, NONCLINICAL. The "made by the compiler" registry (P2.1): which exact objects a compiler
 * in this process produced, and the detached copy every package is built from. Shared by the JSON
 * compiler and the text compiler; `compile.ts` re-exports `compiledKind` and `detach`.
 */

import { builtKind } from '../record/build';

/**
 * A detached, deep-frozen copy of a JSON-like value. Every key becomes an own data property via
 * defineProperty, so user-chosen names such as `__proto__` or `constructor` survive enumeration and
 * serialization, and later edits to the source can never reach a compiled package.
 */
export function detach<T>(v: T): T {
  // A built record or statement is frozen already, and a copy of one is no longer one (card P3.15).
  if (builtKind(v) !== null) return v;
  if (Array.isArray(v)) return Object.freeze(v.map(detach)) as unknown as T;
  if (v !== null && typeof v === 'object') {
    const out = {};
    for (const [k, x] of Object.entries(v)) Object.defineProperty(out, k, { value: detach(x), enumerable: true, writable: false, configurable: false });
    return Object.freeze(out) as T;
  }
  return v;
}
/** Packages produced by compile/compilePreview in this process. Private: the only proof of compilation. */
const produced = new WeakMap<object, 'CompiledPackage' | 'PreviewPackage'>();
/** Which package kind the compiler produced this exact object as, or null for anything else (copies included). */
export function compiledKind(v: unknown): 'CompiledPackage' | 'PreviewPackage' | null {
  return v !== null && typeof v === 'object' ? produced.get(v) ?? null : null;
}
export function register<R extends { package?: object }>(r: R, kind: 'CompiledPackage' | 'PreviewPackage'): R {
  if (r.package) produced.set(r.package, kind);
  return r;
}
