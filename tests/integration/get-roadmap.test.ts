import request from "supertest";
import app from "../../src/app";
import sampleCalls from "../../data/sample_calls.json";

describe("POST /tools/get_roadmap", () => {
  function callTool(caller_id: string, role: string, student_id: string) {
    return request(app).post("/tools/get_roadmap").send({
      caller_id,
      role,
      args: { student_id },
    });
  }

  it("should match the complete official sample response", async () => {
    const sample = sampleCalls.find((call) => call.tool === "get_roadmap");

    if (!sample) {
      throw new Error("Official roadmap sample is missing");
    }

    const response = await request(app).post("/tools/get_roadmap").send(sample.request);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(sample.response);
  });

  it("should allow a linked parent to retrieve a roadmap", async () => {
    const response = await callTool("P001", "parent", "ST001");

    expect(response.status).toBe(200);
    expect(response.body.data.student_id).toBe("ST001");
    expect(response.body.data.goals).toHaveLength(2);
  });

  it("should deny access to an unrelated student", async () => {
    const response = await callTool("P001", "parent", "ST002");

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("forbidden");
  });

  it("should handle missing roadmaps", async () => {
    const response = await callTool("ST015", "teen", "ST015");

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe("not_found");
  });

  it("should preserve milestone statuses as recorded", async () => {
    const response = await callTool("ST002", "teen", "ST002");

    expect(response.status).toBe(200);
    expect(response.body.data.goals[0].milestones[1]).toMatchObject({
      milestone_id: "ST002-G1-M2",
      status: "done",
    });
  });
});
