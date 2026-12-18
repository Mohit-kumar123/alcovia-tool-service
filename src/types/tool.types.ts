export const TOOL_ROLES = ["teen", "parent", "coach"] as const;

export type Role = (typeof TOOL_ROLES)[number];

export type ToolErrorCode = "forbidden" | "not_found" | "invalid_request" | "needs_clarification";
export type ActionToolName = "reschedule_session" | "escalate_to_coach" | "log_feedback";
