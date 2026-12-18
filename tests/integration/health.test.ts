import request from "supertest";
import app from "../../src/app";

describe("Health endpoint", () => {
  it("should return a healthy status", async () => {
    const response = await request(app).get("/health");

    expect(response.status).toBe(200);

    expect(response.body).toEqual({
      ok: true,
      data: {
        status: "healthy",
      },
    });
  });
});
