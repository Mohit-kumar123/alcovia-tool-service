
import { ICallerContext } from "../interfaces/caller.interface";
import { dataRepository } from "../repositories/data.repository";
import { Role } from "../types/tool.types";
import { normalizeId } from "../utils/normalization";
import { ToolError } from "../utils/tool-error";

export function resolveCaller(
  callerId: string,
  role: Role,
): ICallerContext {
  const id = normalizeId(callerId);
  const students = dataRepository.getStudents();

  if (role === "teen") {
    const student = dataRepository.getStudentById(id);

    if (!student) {
      throw new ToolError("forbidden", "Invalid caller identity or role.");
    }

    return {
      callerId: id,
      role,
      allowedStudentIds: [student.student_id],
    };
  }

  if (role === "parent") {
    const parent = dataRepository.getParentById(id);

    if (!parent) {
      throw new ToolError("forbidden", "Invalid caller identity or role.");
    }

    return {
      callerId: id,
      role,
      allowedStudentIds: students
        .filter(
          (student) =>
            parent.student_ids.includes(student.student_id) &&
            student.parent_ids.includes(id),
        )
        .map((student) => student.student_id),
    };
  }

  const coach = dataRepository.getCoachById(id);

  if (!coach) {
    throw new ToolError("forbidden", "Invalid caller identity or role.");
  }

  return {
    callerId: id,
    role,
    allowedStudentIds: students
      .filter(
        (student) =>
          coach.student_ids.includes(student.student_id) &&
          student.coach_id === id,
      )
      .map((student) => student.student_id),
  };
}

export function requireStudentAccess(
  caller: ICallerContext,
  studentId: string,
) {
  const id = normalizeId(studentId);

  if (!caller.allowedStudentIds.includes(id)) {
    throw new ToolError(
      "forbidden",
      "You are not authorized to access this student.",
    );
  }

  const student = dataRepository.getStudentById(id);

  if (!student) {
    throw new ToolError("not_found", "Student record is unavailable.");
  }

  return student;
}

export function getAuthorizedStudents(caller: ICallerContext) {
  return dataRepository
    .getStudents()
    .filter((student) =>
      caller.allowedStudentIds.includes(student.student_id),
    );
}
