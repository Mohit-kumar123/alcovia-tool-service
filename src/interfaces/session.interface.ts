
export interface ISession {
  session_id: string;
  student_id: string;
  mentor_id: string;
  mentor_name: string;
  type: string;
  start: string;
  duration_min: number;
  status: "scheduled" | "completed" | "cancelled";
  internal_note: string | null;
  summary_for_family: string | null;
}
