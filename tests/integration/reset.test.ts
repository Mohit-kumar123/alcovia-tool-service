import request from "supertest";
import app from "../../src/app";
import { dataRepository } from "../../src/repositories/data.repository";
import { actionLogRepository } from "../../src/repositories/action-log.repository";

describe("POST /reset", () => {
  const sessionRequest = {
    caller_id: "P014",
    role: "parent",
    args: {
      student_id: "ST014",
      status: "upcoming",
    },
  };

  const rescheduleRequest = {
    caller_id: "P014",
    role: "parent",
    args: {
      session_id: "S005",
      new_datetime: "2026-12-28T17:30:00+05:30",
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

  it("should reset successfully and safely support repeated calls", async () => {
    const first = await request(app).post("/reset");
    const second = await request(app).post("/reset");

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);

    expect(second.body).toEqual({
      ok: true,
      data: {
        reset: true,
      },
    });

    expect(actionLogRepository.getEntries()).toHaveLength(0);
  });

  it("should restore the original session state after rescheduling", async () => {
    const original = await request(app).post("/tools/list_sessions").send(sessionRequest);

    expect(original.status).toBe(200);

    const rescheduled = await request(app)
      .post("/tools/reschedule_session")
      .send(rescheduleRequest);

    expect(rescheduled.status).toBe(200);

    const modified = await request(app).post("/tools/list_sessions").send(sessionRequest);

    expect(modified.status).toBe(200);
    expect(modified.body.data.sessions).not.toEqual(original.body.data.sessions);

    const reset = await request(app).post("/reset");

    expect(reset.status).toBe(200);

    const restored = await request(app).post("/tools/list_sessions").send(sessionRequest);

    expect(restored.status).toBe(200);
    expect(restored.body).toEqual(original.body);
  });

  it("should clear records from all three action tools", async () => {
    const rescheduled = await request(app)
      .post("/tools/reschedule_session")
      .send(rescheduleRequest);

    const escalated = await request(app)
      .post("/tools/escalate_to_coach")
      .send({
        caller_id: "P009",
        role: "parent",
        args: {
          student_id: "ST009",
          reason: "mentor_change",
          summary: "Requesting a mentor change.",
        },
      });

    const feedback = await request(app)
      .post("/tools/log_feedback")
      .send({
        caller_id: "ST010",
        role: "teen",
        args: {
          student_id: "ST010",
          text: "The workshop was useful.",
        },
      });

    expect(rescheduled.status).toBe(200);
    expect(escalated.status).toBe(200);
    expect(feedback.status).toBe(200);

    expect(actionLogRepository.getEntries()).toHaveLength(3);

    const reset = await request(app).post("/reset");

    expect(reset.status).toBe(200);
    expect(actionLogRepository.getEntries()).toHaveLength(0);
  });
});
