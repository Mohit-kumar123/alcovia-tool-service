import { ICallerContext } from "../interfaces/caller.interface";
import { dataRepository } from "../repositories/data.repository";
import { ToolArgs } from "../schemas/tool.schemas";
import { ToolError } from "../utils/tool-error";
import { requireStudentAccess } from "./authorization.service";

export function getProgress(caller: ICallerContext, args: ToolArgs<"get_progress">) {
  const student = requireStudentAccess(caller, args.student_id);
  const { from, to } = args;

  if (from && to && from > to) {
    throw new ToolError("invalid_request", "The from date must not be after the to date.");
  }

  const entries = dataRepository
    .getProgressByStudentId(student.student_id)
    .filter((entry) => {
      if (from && entry.date < from) {
        return false;
      }

      if (to && entry.date > to) {
        return false;
      }

      return true;
    })
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((entry) => ({
      log_id: entry.log_id,
      student_id: entry.student_id,
      date: entry.date,
      text: entry.text,
    }));

  return { entries };
}
