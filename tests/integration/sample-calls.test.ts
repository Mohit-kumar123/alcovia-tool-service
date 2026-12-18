import { readFileSync } from "node:fs";
import path from "node:path";
import request from "supertest";
import app from "../../src/app";

interface ISampleCall {
  tool: string;
  request: {
    caller_id: string;
    role: string;
    args: Record<string, unknown>;
  };
  response: {
    ok: boolean;
    data: {
      [key: string]: unknown;
      results?: Record<string, unknown>[];
      task?: Record<string, unknown>;
      feedback?: Record<string, unknown>;
    };
  };
}

const sampleCalls: ISampleCall[] = JSON.parse(
  readFileSync(path.resolve(__dirname, "../../data/sample_calls.json"), "utf8"),
);

describe("Official assignment sample calls", () => {
  beforeEach(async () => {
    const response = await request(app).post("/reset");
    expect(response.status).toBe(200);
  });

  afterAll(async () => {
    await request(app).post("/reset");
  });

  it.each(sampleCalls)("should match the official sample for $tool", async (sample) => {
    const response = await request(app).post(`/tools/${sample.tool}`).send(sample.request);

    expect(response.status).toBe(200);
    expect(response.body.ok).toBe(true);

    switch (sample.tool) {
      case "search_faqs":
        expect(response.body.data.results.length).toBeGreaterThan(0);

        expect(response.body.data.results[0]).toEqual(sample.response.data.results?.[0]);
        break;

      case "escalate_to_coach":
        expect(response.body).toEqual({
          ok: true,
          data: {
            task: {
              ...sample.response.data.task,
              task_id: expect.any(String),
            },
          },
        });
        break;

      case "log_feedback":
        expect(response.body).toEqual({
          ok: true,
          data: {
            feedback: {
              ...sample.response.data.feedback,
              feedback_id: expect.any(String),
            },
          },
        });
        break;

      default:
        expect(response.body).toEqual(sample.response);
    }
  });
});
