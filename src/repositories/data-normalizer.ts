
import { IDataset } from "../interfaces/dataset.interface";
import { ISession } from "../interfaces/session.interface";
import { normalizeDate, normalizeId } from "../utils/normalization";

function normalizeSessions(sessions: ISession[]): ISession[] {
  const uniqueSessions = new Map<string, ISession>();

  for (const session of sessions) {
    const normalized: ISession = {
      ...session,
      session_id: normalizeId(session.session_id),
      student_id: normalizeId(session.student_id),
      mentor_id: normalizeId(session.mentor_id),
    };

    const existing = uniqueSessions.get(normalized.session_id);

    if (existing) {
      if (JSON.stringify(existing) !== JSON.stringify(normalized)) {
        throw new Error(
          `Conflicting session records: ${normalized.session_id}`,
        );
      }

      continue;
    }

    uniqueSessions.set(normalized.session_id, normalized);
  }

  return Array.from(uniqueSessions.values());
}

export function normalizeDataset(dataset: IDataset): IDataset {
  return {
    ...dataset,

    students: dataset.students.map((student) => ({
      ...student,
      student_id: normalizeId(student.student_id),
      name: student.name.trim(),
      coach_id: normalizeId(student.coach_id),
      parent_ids: student.parent_ids.map(normalizeId),
    })),

    parents: dataset.parents.map((parent) => ({
      ...parent,
      parent_id: normalizeId(parent.parent_id),
      student_ids: parent.student_ids.map(normalizeId),
    })),

    coaches: dataset.coaches.map((coach) => ({
      ...coach,
      coach_id: normalizeId(coach.coach_id),
      student_ids: coach.student_ids.map(normalizeId),
    })),

    roadmaps: dataset.roadmaps.map((roadmap) => ({
      ...roadmap,
      student_id: normalizeId(roadmap.student_id),
    })),

    sessions: normalizeSessions(dataset.sessions),

    progressLogs: dataset.progressLogs.map((entry) => ({
      ...entry,
      student_id: normalizeId(entry.student_id),
      date: normalizeDate(entry.date),
    })),
  };
}
