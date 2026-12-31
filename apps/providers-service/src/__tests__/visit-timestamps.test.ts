/**
 * Visit.scheduledAt and Visit.createdAt may each be missing in the database.
 * Runs real GraphQL execution against the service schema and resolvers with
 * the database service mocked, so no database is needed.
 */
import { buildSubgraphSchema } from "@apollo/subgraph";
import { graphql } from "graphql";
import { readFileSync } from "fs";
import { join } from "path";
import gql from "graphql-tag";

const mockGetVisitById = jest.fn();
const mockGetVisitsForPatient = jest.fn();

jest.mock("../services/database", () => ({
  providerService: {},
  facilityService: {},
  visitService: {
    getVisitById: (...a: unknown[]) => mockGetVisitById(...a),
    getVisitsForPatient: (...a: unknown[]) => mockGetVisitsForPatient(...a),
  },
}));
jest.mock("../services/storage", () => ({}));

import resolvers from "../resolvers";

const schema = buildSubgraphSchema({
  typeDefs: gql(readFileSync(join(__dirname, "../../schema.graphql"), "utf-8")),
  resolvers: resolvers as never,
});

const SCHEDULED = "2026-03-04T15:00:00.000Z";
const CREATED = "2026-03-01T09:30:00.000Z";

function visit(id: string, scheduledAt: string | null, createdAt: string | null) {
  return {
    id, patientId: "p1", hospitalId: "h1", providerId: "pr1", caseIds: [] as string[],
    type: "CONSULTATION", status: "SCHEDULED", scheduledAt, createdAt,
  };
}

const FIELDS = "id scheduledAt createdAt startedAt";

describe("Visit timestamps through GraphQL execution", () => {
  beforeEach(() => jest.clearAllMocks());

  it.each([
    ["both present", SCHEDULED, CREATED],
    ["scheduledAt missing", null, CREATED],
    ["createdAt missing", SCHEDULED, null],
    ["both missing", null, null],
  ])("returns a single visit unchanged: %s", async (_name, scheduledAt, createdAt) => {
    mockGetVisitById.mockResolvedValueOnce(visit("v1", scheduledAt, createdAt));
    const result = await graphql({ schema, source: `{ visit(id: "v1") { ${FIELDS} } }` });
    expect(result.errors).toBeUndefined();
    expect(result.data).toEqual({
      visit: { id: "v1", scheduledAt, createdAt, startedAt: null },
    });
  });

  it("returns a list mixing dated, undated and never-stamped visits", async () => {
    const rows = [
      visit("a", SCHEDULED, CREATED),
      visit("b", null, CREATED),
      visit("c", SCHEDULED, null),
      visit("d", null, null),
    ];
    mockGetVisitsForPatient.mockResolvedValueOnce({ visits: rows, totalCount: rows.length });
    const result = await graphql({ schema, source: `{ visitsForPatient(patientId: "p1") { ${FIELDS} } }` });
    expect(result.errors).toBeUndefined();
    expect(result.data).toEqual({
      visitsForPatient: rows.map((r) => ({
        id: r.id, scheduledAt: r.scheduledAt, createdAt: r.createdAt, startedAt: null as string | null,
      })),
    });
  });
});
