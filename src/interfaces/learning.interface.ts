
export interface IMilestone {
  milestone_id: string;
  title: string;
  status: "done" | "in_progress" | "not_started";
  due_date: string;
}

export interface IGoal {
  goal_id: string;
  title: string;
  milestones: IMilestone[];
}

export interface IRoadmap {
  student_id: string;
  updated_at: string;
  goals: IGoal[];
}

export interface IProgressLog {
  log_id: string;
  student_id: string;
  date: string;
  text: string;
  logged_by: string;
}
