import { ICallerContext } from "../interfaces/caller.interface";
import { actionLogRepository } from "../repositories/action-log.repository";
import { dataRepository } from "../repositories/data.repository";
import { ToolArgs } from "../schemas/tool.schemas";
import { ToolError } from "../utils/tool-error";
import { requireStudentAccess } from "./authorization.service";
import { validateReschedulePolicy } from "./reschedule-policy.service";
import { toPublicSession } from "./session.service";

export function rescheduleSession(caller: ICallerContext, args: ToolArgs<"reschedule_session">) {
  const session = dataRepository.getSessionById(args.session_id);

  if (!session || !caller.allowedStudentIds.includes(session.student_id)) {
    throw new ToolError("forbidden", "Session is unavailable or inaccessible.");
  }

  const student = requireStudentAccess(caller, session.student_id);

  validateReschedulePolicy(student, session, args.new_datetime);

  const updatedSession = {
    ...session,
    start: args.new_datetime,
  };

  const data = {
    session: toPublicSession(updatedSession),
  };

  actionLogRepository.append("reschedule_session", caller, student.student_id, args, {
    ...data,
    previous_start: session.start,
  });

  dataRepository.updateSessionStart(session.session_id, args.new_datetime);

  return data;
}
