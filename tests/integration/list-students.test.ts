
import request from "supertest";
import app from "../../src/app";

describe("POST /tools/list_students", () => {
  function callTool(
    caller_id: string,
    role: string,
    args: Record<string, unknown> = {},
  ) {
    return request(app)
      .post("/tools/list_students")
      .send({ caller_id, role, args });
  }

  it("should match the official sample response", async () => {
    const response = await callTool("P001", "parent");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      ok: true,
      data: {
        students: [
          {
            student_id: "ST001",
            name: "Ishaan Verma",
            grade: 8,
            coach_id: "C01",
            status: "active",
          },
        ],
      },
    });
  });

  it("should return multiple linked children", async () => {
    const response = await callTool("P004", "parent");

    expect(response.status).toBe(200);
    expect(response.body.data.students).toHaveLength(2);
    expect(response.body.data.students).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ student_id: "ST005" }),
        expect.objectContaining({ student_id: "ST006" }),
      ]),
    );
  });

  it("should support case-insensitive ambiguous name searches", async () => {
    const response = await callTool("C02", "coach", {
      name: "  AaRaV ",
    });

    expect(response.status).toBe(200);
    expect(response.body.data.students).toHaveLength(2);
    expect(response.body.data.students).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ student_id: "ST003" }),
        expect.objectContaining({ student_id: "ST011" }),
      ]),
    );
  });

  it("should not expose students outside the caller's scope", async () => {
    const response = await callTool("P004", "parent", {
      name: "Ishaan",
    });

    expect(response.status).toBe(200);
    expect(response.body.data.students).toEqual([]);
  });

  it("should reject caller role mismatches", async () => {
    const response = await callTool("P004", "coach");

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("forbidden");
  });

  it("should reject unexpected arguments", async () => {
    const response = await callTool("P001", "parent", {
      include_private_data: true,
    });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("invalid_request");
  });
});
