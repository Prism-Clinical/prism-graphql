/**
 * A visit that cannot be saved during a clinical snapshot must be logged as an
 * error, and must not fail the snapshot. Uses the real sync functions with a
 * mocked database pool.
 */
const mockLogger = { debug: jest.fn(), info: jest.fn(), warn: jest.fn(), error: jest.fn() };
jest.mock("../clients/logger", () => ({ createLogger: () => mockLogger }));

const mockEmpty = async () => ({ data: { entry: [] as unknown[] } });
const mockGetEncounters = jest.fn();
const mockGetAppointments = jest.fn();
jest.mock("../clients", () => ({
  getFhirClient: () => ({
    getPatient: async () => ({ data: { name: [{ given: ["Test"], family: "Patient" }] } }),
    getObservations: mockEmpty,
    getLabObservations: mockEmpty,
    getMedicationRequests: mockEmpty,
    getConditions: mockEmpty,
    getAllergyIntolerances: mockEmpty,
    getEncounters: () => mockGetEncounters(),
    getAppointments: () => mockGetAppointments(),
  }),
  getExtractionClient: jest.fn(),
}));

const mockSetCached = jest.fn();
jest.mock("../services/cache", () => ({ setCached: () => mockSetCached() }));

const mockQuery = jest.fn();
jest.mock("../services/database", () => ({
  ...jest.requireActual("../services/database"),
  createSnapshot: async () => ({ id: "snap-1", snapshotVersion: 1 }),
}));

import type { Pool } from "pg";
import { initializeDatabase } from "../services/database";
import { resolvers } from "../index";

const bundle = (resource: object) => ({ data: { entry: [{ resource }] } });
const encounter = { resourceType: "Encounter", id: "enc-1", status: "planned", class: { code: "AMB" } };
const appointment = { resourceType: "Appointment", id: "apt-1", status: "booked", participant: [] as object[] };
const uuidError = 'invalid input syntax for type uuid: "system"';

const takeSnapshot = () =>
  resolvers.Mutation.createClinicalSnapshot({}, { epicPatientId: "epic-1", trigger: "MANUAL_REFRESH" });

describe("visit saves during a clinical snapshot", () => {
  beforeAll(() => initializeDatabase({ query: mockQuery } as unknown as Pool));

  beforeEach(() => {
    jest.clearAllMocks();
    mockGetEncounters.mockResolvedValue(bundle(encounter));
    mockGetAppointments.mockResolvedValue(bundle(appointment));
  });

  it("logs rejected visits as errors and still returns the snapshot", async () => {
    mockQuery.mockRejectedValue(new Error(uuidError));
    const result = await takeSnapshot();

    expect(result.snapshot.id).toBe("snap-1");
    expect(mockLogger.error.mock.calls).toEqual([
      ["Encounters could not all be saved as visits", undefined,
        { requestId: expect.any(String), epicPatientId: "epic-1", synced: 0, failed: 1, errors: [`Encounter enc-1: ${uuidError}`] }],
      ["Appointments could not all be saved as visits", undefined,
        { requestId: expect.any(String), epicPatientId: "epic-1", synced: 0, failed: 1, errors: [`Appointment apt-1: ${uuidError}`] }],
    ]);
  });

  it("logs no error when every visit is saved", async () => {
    mockQuery.mockResolvedValue({ rows: [] });
    await takeSnapshot();

    expect(mockQuery).toHaveBeenCalledTimes(2);
    expect(mockLogger.error).not.toHaveBeenCalled();
    expect(mockLogger.info).toHaveBeenCalledWith("Encounters synced to visits", expect.objectContaining({ synced: 1, failed: 0 }));
  });
});
