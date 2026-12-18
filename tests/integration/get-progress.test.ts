import request from "supertest";
import app from "../../src/app";
import sampleCalls from "../../data/sample_calls.json";

describe("POST /tools/get_progress", () => {
  function callTool(
    caller_id: string,
    role: string,
    student_id: string,
    from?: string,
    to?: string,
  ) {
    return request(app).post("/tools/get_progress").send({
      caller_id,
      role,
      args: { student_id, from, to },
    });
  }

  it("should match the official sample response", async () => {
    const sample = sampleCalls.find((call) => call.tool === "get_progress");

    if (!sample) {
      throw new Error("Official progress sample is missing");
    }

    const response = await request(app).post("/tools/get_progress").send(sample.request);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(sample.response);
  });

  it("should include both date boundaries and normalize stored dates", async () => {
    const response = await callTool("ST002", "teen", "ST002", "2026-12-17", "2026-12-17");

    expect(response.status).toBe(200);
    expect(response.body.data.entries).toHaveLength(1);
    expect(response.body.data.entries[0]).toMatchObject({
      log_id: "L006",
      date: "2026-12-17",
    });
  });

  it("should include records with normalized student IDs", async () => {
    const response = await callTool("ST003", "teen", "ST003");

    expect(response.status).toBe(200);
    expect(response.body.data.entries).toHaveLength(4);
    expect(response.body.data.entries).toContainEqual(
      expect.objectContaining({
        log_id: "L010",
        student_id: "ST003",
      }),
    );
  });

  it("should support one-sided date ranges", async () => {
    const fromOnly = await callTool("ST012", "teen", "ST012", "2026-12-10");

    const toOnly = await callTool("ST012", "teen", "ST012", undefined, "2026-12-05");

    expect(fromOnly.status).toBe(200);
    expect(fromOnly.body.data.entries).toHaveLength(2);
    expect(fromOnly.body.data.entries[0].log_id).toBe("L047");

    expect(toOnly.status).toBe(200);
    expect(toOnly.body.data.entries).toHaveLength(2);
    expect(toOnly.body.data.entries[1].log_id).toBe("L046");
  });

  it("should return an empty array for students without progress logs", async () => {
    const response = await callTool("ST015", "teen", "ST015");

    expect(response.status).toBe(200);
    expect(response.body.data.entries).toEqual([]);
  });

  it("should return an empty array when no entries match the date range", async () => {
    const response = await callTool("ST001", "teen", "ST001", "2026-12-21", "2026-12-21");

    expect(response.status).toBe(200);
    expect(response.body.data.entries).toEqual([]);
  });

  it("should reject reversed date ranges", async () => {
    const response = await callTool("ST001", "teen", "ST001", "2026-12-21", "2026-11-01");

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("invalid_request");
  });

  it("should reject unauthorized access", async () => {
    const response = await callTool("P001", "parent", "ST002");

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("forbidden");
  });
});
