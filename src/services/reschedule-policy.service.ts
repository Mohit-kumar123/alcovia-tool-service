import { DateTime } from "luxon";

import {
  MAX_RESCHEDULES_PER_MONTH,
  MIN_RESCHEDULE_NOTICE_HOURS,
} from "../config/scheduling.config";
import { IStudent } from "../interfaces/people.interface";
import { ISession } from "../interfaces/session.interface";
import { actionLogRepository } from "../repositories/action-log.repository";
import { dataRepository } from "../repositories/data.repository";
import { getNow } from "../utils/clock";
import { intervalsOverlap, isWinterBreak } from "../utils/scheduling";
import { ToolError } from "../utils/tool-error";
import { getSessionStartMillis } from "./session.service";

export function validateReschedulePolicy(
  student: IStudent,
  session: ISession,
  newDatetime: string,
): void {
  const now = getNow();
  const nowMillis = now.toMillis();
  const originalStart = getSessionStartMillis(session);

  const requested = DateTime.fromISO(newDatetime, { setZone: true });

  if (!requested.isValid) {
    throw new ToolError("invalid_request", "Invalid requested datetime.");
  }

  const newStart = requested.toMillis();
  const newEnd = newStart + session.duration_min * 60_000;

  if (student.status !== "active") {
    throw new ToolError("forbidden", "Inactive students cannot reschedule sessions.");
  }

  if (session.status !== "scheduled" || originalStart <= nowMillis) {
    throw new ToolError("forbidden", "Only future scheduled sessions can be rescheduled.");
  }

  if (newStart <= nowMillis) {
    throw new ToolError("invalid_request", "The requested datetime must be in the future.");
  }

  if (newStart === originalStart) {
    throw new ToolError("invalid_request", "The requested datetime is unchanged.");
  }

  const noticeDeadline = now.plus({ hours: MIN_RESCHEDULE_NOTICE_HOURS }).toMillis();

  if (originalStart < noticeDeadline || newStart < noticeDeadline) {
    throw new ToolError("forbidden", "Rescheduling requires at least 12 hours' notice.");
  }

  const currentMonth = now.toFormat("yyyy-MM");

  const rescheduleCount = actionLogRepository
    .getEntries()
    .filter(
      (entry) =>
        entry.tool === "reschedule_session" &&
        entry.student_id === student.student_id &&
        entry.timestamp.startsWith(currentMonth),
    ).length;

  if (rescheduleCount >= MAX_RESCHEDULES_PER_MONTH) {
    throw new ToolError("forbidden", "The student has reached the monthly rescheduling limit.");
  }

  const localStart = requested.setZone(now.zone);
  const localEnd = localStart.plus({ minutes: session.duration_min }).minus({ milliseconds: 1 });

  if (isWinterBreak(localStart) || isWinterBreak(localEnd)) {
    throw new ToolError("forbidden", "Sessions cannot be scheduled during the winter break.");
  }

  const hasConflict = dataRepository.getAllSessions().some((existing) => {
    if (existing.session_id === session.session_id || existing.status !== "scheduled") {
      return false;
    }

    const sameStudent = existing.student_id === session.student_id;
    const sameMentor = existing.mentor_id === session.mentor_id;

    if (!sameStudent && !sameMentor) {
      return false;
    }

    const existingStart = getSessionStartMillis(existing);
    const existingEnd = existingStart + existing.duration_min * 60_000;

    return intervalsOverlap(newStart, newEnd, existingStart, existingEnd);
  });

  if (hasConflict) {
    throw new ToolError("forbidden", "The requested time overlaps an existing appointment.");
  }
}
