import request from "supertest";
import app from "../../src/app";
import sampleCalls from "../../data/sample_calls.json";
import { dataRepository } from "../../src/repositories/data.repository";
import { actionLogRepository } from "../../src/repositories/action-log.repository";

describe("POST /tools/reschedule_session", () => {
  beforeEach(() => {
    dataRepository.reset();
    actionLogRepository.clear();
  });

  afterAll(() => {
    dataRepository.reset();
    actionLogRepository.clear();
  });

  function callTool(caller_id: string, role: string, session_id: string, new_datetime: string) {
    return request(app).post("/tools/reschedule_session").send({
      caller_id,
      role,
      args: { session_id, new_datetime },
    });
  }

  it("should match the official sample, update state and log the action", async () => {
    const sample = sampleCalls.find((call) => call.tool === "reschedule_session");

    if (!sample) {
      throw new Error("Official rescheduling sample is missing");
    }

    const response = await request(app).post("/tools/reschedule_session").send(sample.request);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(sample.response);

    const sessions = await request(app)
      .post("/tools/list_sessions")
      .send({
        caller_id: "P014",
        role: "parent",
        args: {
          student_id: "ST014",
          status: "upcoming",
        },
      });

    expect(sessions.status).toBe(200);
    expect(sessions.body.data.sessions).toContainEqual(
      expect.objectContaining({
        session_id: "S005",
        start: "2026-12-28T17:30:00+05:30",
      }),
    );

    expect(actionLogRepository.getEntries()).toMatchObject([
      {
        tool: "reschedule_session",
        caller_id: "P014",
        student_id: "ST014",
        timestamp: "2026-12-21T10:00:00+05:30",
      },
    ]);
  });

  it.each([
    ["unauthorized access", "P007", "parent", "S005", "2026-12-28T17:30:00+05:30", "forbidden"],
    ["unknown session", "P014", "parent", "S999", "2026-12-28T17:30:00+05:30", "forbidden"],
    ["completed session", "ST001", "teen", "S013", "2026-12-28T17:30:00+05:30", "forbidden"],
    ["cancelled session", "ST004", "teen", "S009", "2026-12-28T17:30:00+05:30", "forbidden"],
    ["past scheduled session", "ST002", "teen", "S006", "2026-12-28T17:30:00+05:30", "forbidden"],
    [
      "insufficient original notice",
      "ST007",
      "teen",
      "S007",
      "2026-12-28T17:30:00+05:30",
      "forbidden",
    ],
    ["insufficient new notice", "P014", "parent", "S005", "2026-12-21T20:00:00+05:30", "forbidden"],
    ["winter break start", "P014", "parent", "S005", "2026-12-30T17:30:00+05:30", "forbidden"],
    ["winter break end", "P014", "parent", "S005", "2027-01-03T17:30:00+05:30", "forbidden"],
    [
      "student scheduling conflict",
      "P014",
      "parent",
      "S005",
      "2026-12-26T18:15:00+05:30",
      "forbidden",
    ],
    [
      "mentor scheduling conflict",
      "P014",
      "parent",
      "S005",
      "2026-12-29T18:15:00+05:30",
      "forbidden",
    ],
    [
      "past requested datetime",
      "P014",
      "parent",
      "S005",
      "2026-12-20T17:30:00+05:30",
      "invalid_request",
    ],
    [
      "unchanged time in a different timezone",
      "P014",
      "parent",
      "S005",
      "2026-12-29T11:00:00Z",
      "invalid_request",
    ],
  ])(
    "should reject %s without changing state",
    async (_scenario, callerId, role, sessionId, newDatetime, code) => {
      const original = dataRepository.getSessionById(sessionId);

      const response = await callTool(callerId, role, sessionId, newDatetime);

      expect(response.status).toBe(code === "forbidden" ? 403 : 400);
      expect(response.body.error.code).toBe(code);

      expect(dataRepository.getSessionById(sessionId)).toEqual(original);
      expect(actionLogRepository.getEntries()).toHaveLength(0);
    },
  );

  it("should allow back-to-back mentor appointments", async () => {
    const response = await callTool("P014", "parent", "S005", "2026-12-29T17:15:00+05:30");

    expect(response.status).toBe(200);
  });

  it("should allow exactly 12 hours of notice", async () => {
    const response = await callTool("P014", "parent", "S005", "2026-12-21T22:00:00+05:30");

    expect(response.status).toBe(200);
  });

  it("should enforce the monthly limit across different callers", async () => {
    for (const [callerId, role, time] of [
      ["P014", "parent", "2026-12-28T17:30:00+05:30"],
      ["ST014", "teen", "2026-12-28T18:30:00+05:30"],
      ["C02", "coach", "2026-12-28T19:30:00+05:30"],
    ]) {
      const response = await callTool(callerId!, role!, "S005", time!);

      expect(response.status).toBe(200);
    }

    const rejected = await callTool("P014", "parent", "S005", "2026-12-28T20:30:00+05:30");

    expect(rejected.status).toBe(403);
    expect(actionLogRepository.getEntries()).toHaveLength(3);

    expect(dataRepository.getSessionById("S005")?.start).toBe("2026-12-28T19:30:00+05:30");
  });

  it("should not change session state when action logging fails", async () => {
    const original = dataRepository.getSessionById("S005");

    const spy = jest.spyOn(actionLogRepository, "append").mockImplementationOnce(() => {
      throw new Error("Simulated log write failure");
    });

    try {
      const response = await callTool("P014", "parent", "S005", "2026-12-28T17:30:00+05:30");

      expect(response.status).toBe(500);
      expect(dataRepository.getSessionById("S005")).toEqual(original);
      expect(actionLogRepository.getEntries()).toHaveLength(0);
    } finally {
      spy.mockRestore();
    }
  });

  it("should not reveal whether an inaccessible session exists", async () => {
    const datetime = "2026-12-28T17:30:00+05:30";

    const unknown = await callTool("P001", "parent", "S999", datetime);
    const inaccessible = await callTool("P001", "parent", "S005", datetime);

    expect(unknown.status).toBe(403);
    expect(inaccessible.status).toBe(403);

    expect(unknown.body).toEqual(inaccessible.body);

    expect(actionLogRepository.getEntries()).toHaveLength(0);
  });
});
