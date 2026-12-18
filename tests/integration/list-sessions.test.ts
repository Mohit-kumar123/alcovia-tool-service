import request from "supertest";
import app from "../../src/app";
import sampleCalls from "../../data/sample_calls.json";

describe("POST /tools/list_sessions", () => {
  function callTool(
    caller_id: string,
    role: string,
    student_id: string,
    status?: "upcoming" | "past",
  ) {
    return request(app).post("/tools/list_sessions").send({
      caller_id,
      role,
      args: { student_id, status },
    });
  }

  it("should match the official sample response", async () => {
    const sample = sampleCalls.find((call) => call.tool === "list_sessions");

    if (!sample) {
      throw new Error("Official session sample is missing");
    }

    const response = await request(app).post("/tools/list_sessions").send(sample.request);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(sample.response);
  });

  it("should correctly handle UTC timestamps", async () => {
    const response = await callTool("ST007", "teen", "ST007", "upcoming");

    expect(response.status).toBe(200);
    expect(response.body.data.sessions).toHaveLength(2);
    expect(response.body.data.sessions[0].session_id).toBe("S007");
    expect(response.body.data.sessions[1].session_id).toBe("S040");
  });

  it("should exclude cancelled sessions from upcoming results", async () => {
    const response = await callTool("ST004", "teen", "ST004", "upcoming");

    expect(response.status).toBe(200);
    expect(response.body.data.sessions).toHaveLength(1);
    expect(response.body.data.sessions[0].session_id).toBe("S028");
  });

  it("should classify past scheduled sessions by their start time", async () => {
    const past = await callTool("ST002", "teen", "ST002", "past");
    const upcoming = await callTool("ST002", "teen", "ST002", "upcoming");

    expect(past.body.data.sessions).toContainEqual(
      expect.objectContaining({ session_id: "S006", status: "scheduled" }),
    );

    expect(upcoming.body.data.sessions).not.toContainEqual(
      expect.objectContaining({ session_id: "S006" }),
    );
  });

  it.each([
    ["ST003", "teen", "ST003", "S010"],
    ["P007", "parent", "ST008", "S012"],
    ["C02", "coach", "ST003", "S010"],
  ])(
    "should protect confidential session notes for %s",
    async (callerId, role, studentId, sessionId) => {
      const response = await callTool(callerId, role, studentId, "past");

      expect(response.status).toBe(200);
      expect(response.body.data.sessions).toContainEqual(
        expect.objectContaining({ session_id: sessionId }),
      );

      for (const session of response.body.data.sessions) {
        expect(session).not.toHaveProperty("internal_note");
        expect(session).not.toHaveProperty("mentor_id");
        expect(session).not.toHaveProperty("summary_for_family");
      }
    },
  );

  it("should return null when the family summary is missing", async () => {
    const response = await callTool("ST009", "teen", "ST009", "past");

    expect(response.body.data.sessions).toContainEqual(
      expect.objectContaining({
        session_id: "S011",
        summary: null,
      }),
    );
  });

  it("should not return duplicate sessions", async () => {
    const response = await callTool("ST012", "teen", "ST012", "past");

    const duplicates = response.body.data.sessions.filter(
      (session: { session_id: string }) => session.session_id === "S057",
    );

    expect(duplicates).toHaveLength(1);
  });

  it("should return all sessions when status is omitted", async () => {
    const response = await callTool("ST001", "teen", "ST001");

    expect(response.status).toBe(200);
    expect(response.body.data.sessions).toHaveLength(5);
  });

  it("should reject unauthorized student access", async () => {
    const response = await callTool("P007", "parent", "ST012");

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("forbidden");
  });
});
