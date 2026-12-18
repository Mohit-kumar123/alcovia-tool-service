
export interface IStudent {
  student_id: string;
  name: string;
  grade: number;
  coach_id: string;
  parent_ids: string[];
  status: "active" | "paused";
  joined_on: string;
  phone: string;
}

export interface IParent {
  parent_id: string;
  name: string;
  student_ids: string[];
  phone: string;
  email: string;
}

export interface ICoach {
  coach_id: string;
  name: string;
  email: string;
  student_ids: string[];
}
