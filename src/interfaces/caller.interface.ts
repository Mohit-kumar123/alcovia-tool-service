
import { Role } from "../types/tool.types";

export interface ICallerContext {
  callerId: string;
  role: Role;
  allowedStudentIds: readonly string[];
}
