import { ICallerContext } from "../interfaces/caller.interface";
import { ToolArgs } from "../schemas/tool.schemas";
import { normalizeName } from "../utils/normalization";
import { getAuthorizedStudents } from "./authorization.service";

export function listStudents(caller: ICallerContext, args: ToolArgs<"list_students">) {
  const name = args.name ? normalizeName(args.name) : undefined;

  const students = getAuthorizedStudents(caller)
    .filter((student) => !name || normalizeName(student.name).includes(name))
    .map((student) => ({
      student_id: student.student_id,
      name: student.name,
      grade: student.grade,
      coach_id: student.coach_id,
      status: student.status,
    }));

  return { students };
}
