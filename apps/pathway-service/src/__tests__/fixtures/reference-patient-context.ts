import { PatientContext, GraphNode, GraphEdge, GraphContext } from '../../services/confidence/types';

export const REFERENCE_PATIENT: PatientContext = {
  patientId: 'patient-test-001',
  conditionCodes: [
    { code: 'O34.211', system: 'ICD-10', display: 'Low transverse cesarean scar' },
    { code: 'Z87.51', system: 'ICD-10', display: 'Personal history of other complications of pregnancy' },
  ],
  medications: [
    { code: '7052', system: 'RXNORM', display: 'Oxytocin' },
    { code: '161', system: 'RXNORM', display: 'Prenatal vitamins' },
  ],
  labResults: [
    {
      code: '58410-2',
      system: 'LOINC',
      display: 'Complete Blood Count',
      value: 8.2,
      unit: '10*3/uL',
      date: '2026-03-20',
    },
    {
      code: '718-7',
      system: 'LOINC',
      display: 'Hemoglobin',
      value: 11.5,
      unit: 'g/dL',
      date: '2026-03-20',
    },
  ],
  allergies: [
    { code: '7980', system: 'RXNORM', display: 'Penicillin' },
  ],
};

export const EMPTY_PATIENT: PatientContext = {
  patientId: 'patient-empty-001',
  conditionCodes: [],
  medications: [],
  labResults: [],
  allergies: [],
};

export const FULLY_MATCHED_PATIENT: PatientContext = {
  patientId: 'patient-full-001',
  conditionCodes: [
    { code: 'O34.211', system: 'ICD-10', display: 'Low transverse cesarean scar' },
    { code: 'O34.29', system: 'ICD-10', display: 'Prior classical or T-incision' },
  ],
  medications: [
    { code: '7052', system: 'RXNORM', display: 'Oxytocin' },
    { code: '24689', system: 'RXNORM', display: 'Dinoprostone' },
  ],
  labResults: [
    {
      code: '58410-2',
      system: 'LOINC',
      display: 'Complete Blood Count',
      value: 8.2,
      unit: '10*3/uL',
      date: '2026-03-20',
    },
  ],
  allergies: [],
  vitalSigns: {
    bloodPressure: { systolic: 120, diastolic: 78 },
    heartRate: 72,
  },
};

export function makeGraphContext(nodes: GraphNode[] = [], edges: GraphEdge[] = []): GraphContext {
  const nodeMap = new Map(nodes.map(n => [n.nodeIdentifier, n]));
  const outEdgeMap = new Map<string, GraphEdge[]>();
  for (const node of nodes) outEdgeMap.set(node.nodeIdentifier, []);
  for (const edge of edges) outEdgeMap.get(edge.sourceId)?.push(edge);

  return {
    allNodes: nodes,
    allEdges: edges,
    incomingEdges: (nodeId: string) => edges.filter(e => e.targetId === nodeId),
    outgoingEdges: (nodeId: string) => outEdgeMap.get(nodeId) ?? [],
    getNode: (nodeId: string) => nodeMap.get(nodeId),
    linkedNodes: (nodeId: string, edgeType: string) => {
      const out = outEdgeMap.get(nodeId) ?? [];
      const targetIds = out.filter(e => e.edgeType === edgeType).map(e => e.targetId);
      return targetIds.map(id => nodeMap.get(id)).filter((n): n is GraphNode => n !== undefined);
    },
  };
}

/**
 * Graph context in which `node` has one CodeEntry child, linked by a HAS_CODE edge and built
 * from the node's `code_system` / `code_value` properties. The scorers read codes only from
 * linked CodeEntry nodes (see services/confidence/code-lookup.ts), never from the node itself.
 */
export function makeLinkedCodeContext(node: GraphNode): GraphContext {
  const codeNode: GraphNode = {
    id: `${node.id}-code`,
    nodeIdentifier: `${node.nodeIdentifier}-code`,
    nodeType: 'CodeEntry',
    properties: { code_system: node.properties.code_system, code_value: node.properties.code_value },
  };
  const edge: GraphEdge = {
    id: `${node.id}-has-code`,
    edgeType: 'HAS_CODE',
    sourceId: node.nodeIdentifier,
    targetId: codeNode.nodeIdentifier,
    properties: {},
  };
  return makeGraphContext([node, codeNode], [edge]);
}
