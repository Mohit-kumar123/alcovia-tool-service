
import {
  toolRequestSchema,
  TOOL_ARGUMENT_SCHEMAS,
} from "../../src/schemas/tool.schemas";
import { validateSchema } from "../../src/utils/validation";

describe("Request validation", () => {
  it("should accept a valid tool request", () => {
    const request = validateSchema(toolRequestSchema, {
      caller_id: " P001 ",
      role: "parent",
      args: {},
    });

    expect(request.caller_id).toBe("P001");
  });

  it.each([
    { role: "teen", args: {} },
    { caller_id: "P001", role: "admin", args: {} },
    { caller_id: "P001", role: "parent", args: [] },
  ])("should reject an invalid request %#", (input) => {
    expect(() => validateSchema(toolRequestSchema, input)).toThrow(
      expect.objectContaining({ code: "invalid_request" }),
    );
  });

  it("should reject unsupported arguments", () => {
    expect(() =>
      validateSchema(TOOL_ARGUMENT_SCHEMAS.list_students, {
        include_private_data: true,
      }),
    ).toThrow();
  });

  it("should reject invalid session statuses", () => {
    expect(() =>
      validateSchema(TOOL_ARGUMENT_SCHEMAS.list_sessions, {
        student_id: "ST001",
        status: "unknown",
      }),
    ).toThrow();
  });

  it("should reject empty FAQ queries", () => {
    expect(() =>
      validateSchema(TOOL_ARGUMENT_SCHEMAS.search_faqs, {
        query: "   ",
      }),
    ).toThrow();
  });

  it("should reject invalid calendar dates", () => {
    expect(() =>
      validateSchema(TOOL_ARGUMENT_SCHEMAS.get_progress, {
        student_id: "ST001",
        from: "2026-02-30",
      }),
    ).toThrow();
  });

  it("should reject rescheduling timestamps without timezone", () => {
    expect(() =>
      validateSchema(TOOL_ARGUMENT_SCHEMAS.reschedule_session, {
        session_id: "S001",
        new_datetime: "2026-12-28T17:30:00",
      }),
    ).toThrow();
  });

  it("should reject blank feedback", () => {
    expect(() =>
      validateSchema(TOOL_ARGUMENT_SCHEMAS.log_feedback, {
        student_id: "ST001",
        text: "   ",
      }),
    ).toThrow();
  });
});
