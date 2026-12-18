
import request from "supertest";
import app from "../../src/app";

describe("Error middleware", () => {
  it("should return standardized JSON for unknown endpoints", async () => {
    const response = await request(app).get("/unknown");

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      ok: false,
      error: {
        code: "not_found",
        message: "Requested endpoint was not found.",
      },
    });
  });

  it("should handle malformed JSON without exposing internal errors", async () => {
    const response = await request(app)
      .post("/tools/list_students")
      .set("Content-Type", "application/json")
      .send('{"caller_id":');

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      ok: false,
      error: {
        code: "invalid_request",
        message: "Malformed JSON request body.",
      },
    });
  });
});
