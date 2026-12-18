
import { readFileSync } from "node:fs";
import path from "node:path";

import { IDataset } from "../interfaces/dataset.interface";

const DATA_DIR = path.resolve(__dirname, "../../data");

function readJson<T>(filename: string): T {
  const filePath = path.join(DATA_DIR, filename);
  const content = readFileSync(filePath, "utf-8");

  return JSON.parse(content) as T;
}

export function loadDataset(): IDataset {
  return {
    students: readJson<IDataset["students"]>("students.json"),
    parents: readJson<IDataset["parents"]>("parents.json"),
    coaches: readJson<IDataset["coaches"]>("coaches.json"),
    roadmaps: readJson<IDataset["roadmaps"]>("roadmaps.json"),
    sessions: readJson<IDataset["sessions"]>("sessions.json"),
    progressLogs: readJson<IDataset["progressLogs"]>("progress_logs.json"),
    faqs: readJson<IDataset["faqs"]>("faqs.json"),
    meta: readJson<IDataset["meta"]>("meta.json"),
  };
}
