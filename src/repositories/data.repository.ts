import { IDataset } from "../interfaces/dataset.interface";
import { normalizeId } from "../utils/normalization";
import { loadDataset } from "./data-loader";
import { normalizeDataset } from "./data-normalizer";

export class DataRepository {
  private dataset: IDataset;

  constructor() {
    this.dataset = normalizeDataset(loadDataset());
  }

  getStudents() {
    return structuredClone(this.dataset.students);
  }

  getStudentById(studentId: string) {
    return structuredClone(
      this.dataset.students.find((student) => student.student_id === normalizeId(studentId)),
    );
  }

  getParentById(parentId: string) {
    return structuredClone(
      this.dataset.parents.find((parent) => parent.parent_id === normalizeId(parentId)),
    );
  }

  getCoachById(coachId: string) {
    return structuredClone(
      this.dataset.coaches.find((coach) => coach.coach_id === normalizeId(coachId)),
    );
  }

  getRoadmapByStudentId(studentId: string) {
    return structuredClone(
      this.dataset.roadmaps.find((roadmap) => roadmap.student_id === normalizeId(studentId)),
    );
  }

  getAllSessions() {
    return structuredClone(this.dataset.sessions);
  }

  getSessionsByStudentId(studentId: string) {
    return structuredClone(
      this.dataset.sessions.filter((session) => session.student_id === normalizeId(studentId)),
    );
  }

  getSessionById(sessionId: string) {
    return structuredClone(
      this.dataset.sessions.find((session) => session.session_id === normalizeId(sessionId)),
    );
  }

  getProgressByStudentId(studentId: string) {
    return structuredClone(
      this.dataset.progressLogs.filter((entry) => entry.student_id === normalizeId(studentId)),
    );
  }

  getFaqs() {
    return structuredClone(this.dataset.faqs);
  }

  getMeta() {
    return structuredClone(this.dataset.meta);
  }

  updateSessionStart(sessionId: string, newStart: string) {
    const session = this.dataset.sessions.find(
      (item) => item.session_id === normalizeId(sessionId),
    );

    if (!session) {
      return undefined;
    }

    session.start = newStart;

    return structuredClone(session);
  }

  reset(): void {
    this.dataset = normalizeDataset(loadDataset());
  }
}

export const dataRepository = new DataRepository();
