import request from "supertest";
import app from "../../src/app";
import { dataRepository } from "../../src/repositories/data.repository";
import { actionLogRepository } from "../../src/repositories/action-log.repository";

describe("POST /tools/escalate_to_coach", () => {
  const endpoint = "/tools/escalate_to_coach";

  const validRequest = {
    caller_id: "P009",
    role: "parent",
    args: {
      student_id: "ST009",
      reason: "mentor_change",
      summary: "The current session timings clash with football practice.",
    },
  };

  beforeEach(() => {
    dataRepository.reset();
    actionLogRepository.clear();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  afterAll(() => {
    dataRepository.reset();
    actionLogRepository.clear();
  });

  it("should create and record an authorized escalation", async () => {
    const response = await request(app).post(endpoint).send(validRequest);

    expect(response.status).toBe(200);

    expect(response.body).toEqual({
      ok: true,
      data: {
        task: {
          task_id: expect.any(String),
          student_id: "ST009",
          coach_id: "C02",
          reason: "mentor_change",
        },
      },
    });

    const entries = actionLogRepository.getEntries();

    expect(entries).toHaveLength(1);

    expect(entries[0]).toMatchObject({
      tool: "escalate_to_coach",
      caller_id: "P009",
      role: "parent",
      student_id: "ST009",
      timestamp: "2026-12-21T10:00:00+05:30",
      args: validRequest.args,
      result: response.body.data,
    });
  });

  it("should allow the assigned coach to escalate", async () => {
    const response = await request(app)
      .post(endpoint)
      .send({
        ...validRequest,
        caller_id: "C02",
        role: "coach",
      });

    expect(response.status).toBe(200);
    expect(actionLogRepository.getEntries()).toHaveLength(1);
  });

  it("should allow a paused student to request support", async () => {
    const response = await request(app)
      .post(endpoint)
      .send({
        caller_id: "ST013",
        role: "teen",
        args: {
          student_id: "ST013",
          reason: "programme_support",
          summary: "I need help resuming my programme.",
        },
      });

    expect(response.status).toBe(200);
    expect(response.body.data.task.coach_id).toBe("C03");
    expect(actionLogRepository.getEntries()).toHaveLength(1);
  });

  it("should reject an unauthorized parent without logging an action", async () => {
    const response = await request(app)
      .post(endpoint)
      .send({
        ...validRequest,
        caller_id: "P001",
      });

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("forbidden");
    expect(actionLogRepository.getEntries()).toHaveLength(0);
  });

  it.each(["reason", "summary"] as const)("should reject a blank %s", async (field) => {
    const response = await request(app)
      .post(endpoint)
      .send({
        ...validRequest,
        args: {
          ...validRequest.args,
          [field]: "   ",
        },
      });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("invalid_request");
    expect(actionLogRepository.getEntries()).toHaveLength(0);
  });

  it("should generate unique task IDs", async () => {
    const first = await request(app).post(endpoint).send(validRequest);

    const second = await request(app).post(endpoint).send(validRequest);

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);

    expect(first.body.data.task.task_id).not.toBe(second.body.data.task.task_id);

    expect(actionLogRepository.getEntries()).toHaveLength(2);
  });

  it("should refuse escalation when the assigned coach is missing", async () => {
    jest.spyOn(dataRepository, "getCoachById").mockReturnValue(undefined);

    const response = await request(app).post(endpoint).send(validRequest);

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("needs_clarification");
    expect(actionLogRepository.getEntries()).toHaveLength(0);
  });
});
