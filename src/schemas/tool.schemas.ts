
import { z } from "zod";
import { TOOL_ROLES } from "../types/tool.types";

const nonEmptyString = z.string().trim().min(1);

export const toolRequestSchema = z.strictObject({
  caller_id: nonEmptyString,
  role: z.enum(TOOL_ROLES),
  args: z.record(z.string(), z.unknown()),
});

const studentIdSchema = z.strictObject({
  student_id: nonEmptyString,
});

export const TOOL_ARGUMENT_SCHEMAS = {
  list_students: z.strictObject({
    name: nonEmptyString.optional(),
  }),

  get_roadmap: studentIdSchema,

  list_sessions: z.strictObject({
    student_id: nonEmptyString,
    status: z.enum(["upcoming", "past"]).optional(),
  }),

  get_progress: z.strictObject({
    student_id: nonEmptyString,
    from: z.iso.date().optional(),
    to: z.iso.date().optional(),
  }),

  search_faqs: z.strictObject({
    query: nonEmptyString,
  }),

  reschedule_session: z.strictObject({
    session_id: nonEmptyString,
    new_datetime: z.iso.datetime({ offset: true }),
  }),

  escalate_to_coach: z.strictObject({
    student_id: nonEmptyString,
    reason: nonEmptyString,
    summary: nonEmptyString,
  }),

  log_feedback: z.strictObject({
    student_id: nonEmptyString,
    text: nonEmptyString,
  }),
};

export type ToolRequest = z.infer<typeof toolRequestSchema>;

export type ToolName = keyof typeof TOOL_ARGUMENT_SCHEMAS;

export type ToolArgs<T extends ToolName> = z.infer<
  (typeof TOOL_ARGUMENT_SCHEMAS)[T]
>;
