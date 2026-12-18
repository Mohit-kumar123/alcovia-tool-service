import request from "supertest";
import app from "../../src/app";
import { dataRepository } from "../../src/repositories/data.repository";
import { actionLogRepository } from "../../src/repositories/action-log.repository";

describe("POST /tools/log_feedback", () => {
  const endpoint = "/tools/log_feedback";

  const validRequest = {
    caller_id: "ST010",
    role: "teen",
    args: {
      student_id: "ST010",
      text: "The last workshop was too fast. I could not finish the exercise.",
    },
  };

  beforeEach(() => {
    dataRepository.reset();
    actionLogRepository.clear();
  });

  afterAll(() => {
    dataRepository.reset();
    actionLogRepository.clear();
  });

  it("should record feedback from an authorized student", async () => {
    const response = await request(app).post(endpoint).send(validRequest);

    expect(response.status).toBe(200);

    expect(response.body).toEqual({
      ok: true,
      data: {
        feedback: {
          feedback_id: expect.any(String),
          student_id: "ST010",
        },
      },
    });

    const entries = actionLogRepository.getEntries();

    expect(entries).toHaveLength(1);

    expect(entries[0]).toMatchObject({
      tool: "log_feedback",
      caller_id: "ST010",
      role: "teen",
      student_id: "ST010",
      timestamp: "2026-12-21T10:00:00+05:30",
      args: validRequest.args,
      result: response.body.data,
    });
  });

  it("should allow a parent to submit feedback for their child", async () => {
    const response = await request(app)
      .post(endpoint)
      .send({
        caller_id: "P001",
        role: "parent",
        args: {
          student_id: "ST001",
          text: "The programme is going well.",
        },
      });

    expect(response.status).toBe(200);
    expect(actionLogRepository.getEntries()).toHaveLength(1);
  });

  it("should allow the assigned coach to submit feedback", async () => {
    const response = await request(app)
      .post(endpoint)
      .send({
        ...validRequest,
        caller_id: "C03",
        role: "coach",
      });

    expect(response.status).toBe(200);
    expect(actionLogRepository.getEntries()).toHaveLength(1);
  });

  it("should allow a paused student to submit feedback", async () => {
    const response = await request(app)
      .post(endpoint)
      .send({
        caller_id: "ST013",
        role: "teen",
        args: {
          student_id: "ST013",
          text: "I need more support during my programme break.",
        },
      });

    expect(response.status).toBe(200);
    expect(actionLogRepository.getEntries()).toHaveLength(1);
  });

  it("should reject feedback for an unauthorized student", async () => {
    const response = await request(app)
      .post(endpoint)
      .send({
        ...validRequest,
        caller_id: "ST001",
      });

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("forbidden");
    expect(actionLogRepository.getEntries()).toHaveLength(0);
  });

  it.each(["", "   "])("should reject empty or whitespace-only feedback", async (text) => {
    const response = await request(app)
      .post(endpoint)
      .send({
        ...validRequest,
        args: {
          ...validRequest.args,
          text,
        },
      });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("invalid_request");
    expect(actionLogRepository.getEntries()).toHaveLength(0);
  });

  it("should generate unique feedback IDs for separate submissions", async () => {
    const first = await request(app).post(endpoint).send(validRequest);

    const second = await request(app).post(endpoint).send(validRequest);

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);

    expect(first.body.data.feedback.feedback_id).not.toBe(second.body.data.feedback.feedback_id);

    expect(actionLogRepository.getEntries()).toHaveLength(2);
  });
});
