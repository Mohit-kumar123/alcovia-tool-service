import { z } from "zod";
import { TOOL_ARGUMENT_SCHEMAS, ToolName } from "../schemas/tool.schemas";

const TOOL_DESCRIPTIONS: Record<ToolName, string> = {
  list_students:
    "List only the students the authenticated caller is authorized to act for. " +
    "Optionally filter by student name using case-insensitive partial matching. " +
    "Use this tool to resolve student IDs before calling student-specific tools. " +
    "If multiple students match, ask the user to identify the correct student. " +
    "Never assume or guess a student ID.",

  get_roadmap:
    "A needs_clarification error indicates conflicting recorded milestone information; use get_progress and ask the assigned coach to verify the status. " +
    "Retrieve the goals, milestones, due dates and recorded statuses for an authorized student. " +
    "Use the student's exact ID obtained from list_students. " +
    "Roadmap statuses represent the stored roadmap snapshot. " +
    "Cross-check recent progress entries when milestone completion is uncertain. " +
    "If roadmap and progress information conflict, explain the discrepancy instead of guessing. " +
    "A not_found error means no roadmap is available.",

  list_sessions:
    "Retrieve sessions for an authorized student, sorted by start time. " +
    "Use upcoming to retrieve future scheduled sessions, past to retrieve sessions whose start time has passed, " +
    "or omit status to retrieve all sessions. " +
    "Check the recorded session status before describing it as completed or confirmed. " +
    "Use this tool to obtain the exact session ID before requesting a reschedule. " +
    "Only family-visible summaries are returned.",

  get_progress:
    "Retrieve progress entries for an authorized student, sorted chronologically. " +
    "Optional from and to arguments must use YYYY-MM-DD format and are inclusive. " +
    "Omit either boundary when an open-ended date range is required. " +
    "An empty result means no recorded progress entries match the requested range. " +
    "Do not interpret missing entries as evidence that the student made no progress.",

  search_faqs:
    "Search current programme FAQs using a clear question or relevant keywords. " +
    "Returns relevant FAQs ordered by match quality, using the latest applicable policy versions. " +
    "Internal FAQs are restricted to authenticated coaches. " +
    "If no relevant result is returned, state that the required information is unavailable. " +
    "Do not invent programme policies or rely on outdated information.",

  reschedule_session:
    "Move an authorized student's existing future scheduled session to a new date and time. " +
    "This is a state-changing action, so obtain clear user confirmation before calling it. " +
    "Resolve the exact session ID using list_sessions and provide a timezone-aware ISO 8601 datetime. " +
    "The student must be active, and both the existing and requested times must satisfy the 12-hour notice requirement. " +
    "A maximum of three successful reschedules per student per calendar month is allowed. " +
    "Conflicting bookings and winter-break dates are prohibited. " +
    "If the requested time or session is ambiguous, ask for clarification before calling. " +
    "A successful call updates the session and records the action but sends no notification.",

  escalate_to_coach:
    "Create a support task for an authorized student's assigned coach. " +
    "Use this when the user's request requires human assistance, such as a mentor change or unresolved concern. " +
    "Provide the exact student ID, a concise reason and an accurate summary of the user's request. " +
    "Do not invent information or include unrelated sensitive details. " +
    "If the student's assigned coach cannot be verified, request clarification. " +
    "This action records a task and returns its ID without contacting the coach directly.",

  log_feedback:
    "Record feedback or a complaint from an authenticated teen, parent or coach for an authorized student. " +
    "Provide the exact student ID and non-empty feedback text that accurately represents the user's intended feedback. " +
    "Use only when the user intends to submit feedback. " +
    "This action records feedback and returns a unique feedback ID. " +
    "It does not contact anyone or guarantee that the issue has been resolved.",
};

export function getToolDefinitions() {
  const toolNames = Object.keys(TOOL_ARGUMENT_SCHEMAS) as ToolName[];

  return toolNames.map((name) => ({
    name,
    description: TOOL_DESCRIPTIONS[name],
    parameters: z.toJSONSchema(TOOL_ARGUMENT_SCHEMAS[name], {
      io: "input",
    }),
  }));
}
