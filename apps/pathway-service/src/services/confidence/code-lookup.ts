import { GraphNode, GraphContext, CodeEntry } from './types';

/**
 * Traverses HAS_CODE edges to find CodeEntry children for any node.
 * This is the canonical way to look up clinical codes — nodes like LabTest,
 * Medication, Criterion, and Procedure do NOT store code_value directly;
 * instead they link to CodeEntry children via HAS_CODE edges.
 */
export function getLinkedCodes(node: GraphNode, graphContext: GraphContext): CodeEntry[] {
  const codeNodes = graphContext.linkedNodes(node.nodeIdentifier, 'HAS_CODE');
  return codeNodes
    .filter(n => n.nodeType === 'CodeEntry')
    .map(n => ({
      code: n.properties.code_value as string ?? n.properties.code as string,
      system: n.properties.code_system as string ?? n.properties.system as string,
      display: n.properties.display as string | undefined,
    }))
    .filter(c => c.code && c.system);
}

/**
 * Returns only codes matching a specific coding system (e.g. 'LOINC', 'RXNORM', 'ICD-10', 'SNOMED').
 */
export function getLinkedCodesBySystem(
  node: GraphNode,
  graphContext: GraphContext,
  system: string,
): CodeEntry[] {
  return getLinkedCodes(node, graphContext).filter(c => c.system === system);
}

/**
 * True when a patient entry is the same coded thing as a linked code: same code AND same coding
 * system. Code text alone is not an identity, since two systems can use the same text.
 */
export function isSameCode(
  entry: { code: string; system: string },
  linked: { code: string; system: string },
): boolean {
  return entry.code === linked.code && entry.system === linked.system;
}

/**
 * Name-based medication match, used only when a Medication node has no linked RXNORM code.
 * A patient medication without a display name can never match: an empty name is contained
 * in every string, so it must be skipped rather than compared.
 */
export function hasMedicationNameMatch(
  medName: string,
  medications: ReadonlyArray<{ display?: string }>,
): boolean {
  const target = medName.trim().toLowerCase();
  if (!target) return false;
  return medications.some(m => {
    const display = m.display?.trim().toLowerCase();
    if (!display) return false;
    return display.includes(target) || target.includes(display);
  });
}
