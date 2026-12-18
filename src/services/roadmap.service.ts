import { ICallerContext } from "../interfaces/caller.interface";
import { dataRepository } from "../repositories/data.repository";
import { ToolArgs } from "../schemas/tool.schemas";
import { ToolError } from "../utils/tool-error";
import { getNowISO } from "../utils/clock";
import { requireStudentAccess } from "./authorization.service";

export function getRoadmap(caller: ICallerContext, args: ToolArgs<"get_roadmap">) {
  const student = requireStudentAccess(caller, args.student_id);

  const roadmap = dataRepository.getRoadmapByStudentId(student.student_id);

  if (!roadmap) {
    throw new ToolError("not_found", "No roadmap is available for this student.");
  }

  const today = getNowISO().slice(0, 10);

  const recentProgress = dataRepository
    .getProgressByStudentId(student.student_id)
    .filter((entry) => entry.date > roadmap.updated_at && entry.date <= today);

  for (const goal of roadmap.goals) {
    for (const milestone of goal.milestones) {
      if (milestone.status !== "done") {
        continue;
      }

      const title = milestone.title.toLowerCase();

      const conflictingEntry = recentProgress.find((entry) => {
        const text = entry.text.toLowerCase();
        const titleIndex = text.indexOf(title);

        if (titleIndex === -1) {
          return false;
        }

        const statement = text.slice(titleIndex + title.length);

        return /^\s*['"’”]?\s*(?:is\s+)?(?:still\s+pending|not\s+(?:yet\s+)?(?:submitted|completed|done))\b/.test(
          statement,
        );
      });

      if (conflictingEntry) {
        throw new ToolError(
          "needs_clarification",
          `The roadmap and progress entry dated ${conflictingEntry.date} disagree about the completion of "${milestone.title}". Please verify its status with the assigned coach.`,
        );
      }
    }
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
