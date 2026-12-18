
import { IStudent, IParent, ICoach } from "./people.interface";
import { IRoadmap, IProgressLog } from "./learning.interface";
import { ISession } from "./session.interface";
import { IFaq } from "./faq.interface";
import { IMeta } from "./meta.interface";

export interface IDataset {
  students: IStudent[];
  parents: IParent[];
  coaches: ICoach[];
  roadmaps: IRoadmap[];
  sessions: ISession[];
  progressLogs: IProgressLog[];
  faqs: IFaq[];
  meta: IMeta;
}
