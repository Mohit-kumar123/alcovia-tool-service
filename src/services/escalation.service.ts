import { randomUUID } from "node:crypto";
import { ICallerContext } from "../interfaces/caller.interface";
import { dataRepository } from "../repositories/data.repository";
import { actionLogRepository } from "../repositories/action-log.repository";
import { ToolArgs } from "../schemas/tool.schemas";
import { ToolError } from "../utils/tool-error";
import { requireStudentAccess } from "./authorization.service";

export function escalateToCoach(caller: ICallerContext, args: ToolArgs<"escalate_to_coach">) {
  const student = requireStudentAccess(caller, args.student_id);

  const coach = dataRepository.getCoachById(student.coach_id);

  if (!coach || !coach.student_ids.includes(student.student_id)) {
    throw new ToolError(
      "needs_clarification",
      "The student's assigned coach could not be verified.",
    );
  }

  const data = {
    task: {
      task_id: `T-${randomUUID()}`,
      student_id: student.student_id,
      coach_id: coach.coach_id,
      reason: args.reason,
    },
  };

  actionLogRepository.append("escalate_to_coach", caller, student.student_id, args, data);

  return data;
}
