import type { PplDiagnostic } from './text/diagnostic';
import type { TextCompileResult, TextPreviewResult } from './text/compile';

/**
 * EXPERIMENTAL, NONCLINICAL. What blocks the publication of a text program (card P6.16; R-UND-2, R-FIX-7): every
 * error, every undecided item and every citation that was not checked, in one list in source order. An empty list
 * says only that nothing on this list was found. It says nothing of whether the program is clinically right.
 *
 * The list is read from the compile result alone. A citation is checked only when the compiler was given the
 * documents (`options.documents`), so compile with them, or with an empty map, for the list to name what was not
 * checked. Without `documents` the result does not say, and neither does this list.
 */
export function publicationBlockers(result: TextCompileResult | TextPreviewResult): readonly PplDiagnostic[] {
  const blocking = result.diagnostics.filter((d) => d.severity === 'error' || d.code === 'CITATION_NOT_CHECKED');
  // A normal compilation reports each undecided item as an error. A preview accepts them, so they are read from its package.
  const reported = new Set(blocking.filter((d) => d.code === 'UNDECIDED_ITEM').map((d) => d.rule));
  const undecided: PplDiagnostic[] =
    result.outcome !== 'PreviewPackage'
      ? []
      : result.package.holes
          .filter((hole) => !reported.has(hole.id))
          .map((hole) => {
            // `file:line:column`, as the text compiler writes the place of an item. A file name may hold a colon.
            const [, file, line, column] = /^(.*):(\d+):(\d+)$/s.exec(hole.location) ?? [null, hole.location, '1', '0'];
            const at = { line: Number(line), column: Number(column) };
            return {
              code: 'UNDECIDED_ITEM' as const,
              severity: 'error' as const,
              span: { file: file as string, start: at, end: at },
              rule: hole.id,
              message: `"${hole.id}" is undecided.${hole.explains === '' ? '' : ` Its note: '${hole.explains}'`} A program with an undecided item cannot be published.`,
            };
          });
  return [...blocking, ...undecided].sort((a, b) => a.span.start.line - b.span.start.line || a.span.start.column - b.span.start.column || (a.code < b.code ? -1 : a.code > b.code ? 1 : 0));
}
