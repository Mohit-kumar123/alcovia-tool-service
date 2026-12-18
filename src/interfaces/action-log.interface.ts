import { ActionToolName, Role } from "../types/tool.types";

export interface IActionLogEntry {
  tool: ActionToolName;
  timestamp: string;
  caller_id: string;
  role: Role;
  student_id: string;
  args: Record<string, unknown>;
  result: Record<string, unknown>;
}
