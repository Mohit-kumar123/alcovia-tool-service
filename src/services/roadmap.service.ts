import { ICallerContext } from "../interfaces/caller.interface";
import { dataRepository } from "../repositories/data.repository";
import { ToolArgs } from "../schemas/tool.schemas";
import { ToolError } from "../utils/tool-error";
import { requireStudentAccess } from "./authorization.service";

export function getRoadmap(caller: ICallerContext, args: ToolArgs<"get_roadmap">) {
  const student = requireStudentAccess(caller, args.student_id);

  const roadmap = dataRepository.getRoadmapByStudentId(student.student_id);

  if (!roadmap) {
    throw new ToolError("not_found", "No roadmap is available for this student.");
  }

  return {
    student_id: roadmap.student_id,
    updated_at: roadmap.updated_at,
    goals: roadmap.goals.map((goal) => ({
      goal_id: goal.goal_id,
      title: goal.title,
      milestones: goal.milestones.map((milestone) => ({
        milestone_id: milestone.milestone_id,
        title: milestone.title,
        status: milestone.status,
        due_date: milestone.due_date,
      })),
    })),
  };
}
