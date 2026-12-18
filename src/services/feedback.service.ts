import { randomUUID } from "node:crypto";
import { ICallerContext } from "../interfaces/caller.interface";
import { actionLogRepository } from "../repositories/action-log.repository";
import { ToolArgs } from "../schemas/tool.schemas";
import { requireStudentAccess } from "./authorization.service";

export function logFeedback(caller: ICallerContext, args: ToolArgs<"log_feedback">) {
  const student = requireStudentAccess(caller, args.student_id);

  const data = {
    feedback: {
      feedback_id: `FB-${randomUUID()}`,
      student_id: student.student_id,
    },
  };

  actionLogRepository.append("log_feedback", caller, student.student_id, args, data);

  return data;
}
