import { DateTime } from "luxon";

import { ICallerContext } from "../interfaces/caller.interface";
import { ISession } from "../interfaces/session.interface";
import { dataRepository } from "../repositories/data.repository";
import { ToolArgs } from "../schemas/tool.schemas";
import { getNow } from "../utils/clock";
import { ToolError } from "../utils/tool-error";
import { requireStudentAccess } from "./authorization.service";

export function getSessionStartMillis(session: ISession): number {
  const start = DateTime.fromISO(session.start, { setZone: true });

  if (!start.isValid || !/(Z|[+-]\d{2}:\d{2})$/.test(session.start)) {
    throw new ToolError("needs_clarification", "Session time is unavailable or invalid.");
  }

  return start.toMillis();
}

export function toPublicSession(session: ISession) {
  return {
    session_id: session.session_id,
    student_id: session.student_id,
    type: session.type,
    mentor_name: session.mentor_name,
    start: session.start,
    duration_min: session.duration_min,
    status: session.status,
    summary: session.summary_for_family?.trim() || null,
  };
}

export function listSessions(caller: ICallerContext, args: ToolArgs<"list_sessions">) {
  const student = requireStudentAccess(caller, args.student_id);
  const now = getNow().toMillis();

  const sessions = dataRepository
    .getSessionsByStudentId(student.student_id)
    .map((session) => ({
      session,
      startMillis: getSessionStartMillis(session),
    }))
    .filter(({ session, startMillis }) => {
      if (args.status === "upcoming") {
        return startMillis > now && session.status === "scheduled";
      }

      if (args.status === "past") {
        return startMillis < now;
      }

      return true;
    })
    .sort((a, b) => a.startMillis - b.startMillis)
    .map(({ session }) => toPublicSession(session));

  return { sessions };
}
