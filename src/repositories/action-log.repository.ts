import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import { IActionLogEntry } from "../interfaces/action-log.interface";
import { ICallerContext } from "../interfaces/caller.interface";
import { ActionToolName } from "../types/tool.types";
import { getNowISO } from "../utils/clock";

export class ActionLogRepository {
  constructor(
    private readonly filePath: string = path.resolve(__dirname, "../../actions_log.jsonl"),
  ) {}

  append(
    tool: ActionToolName,
    caller: ICallerContext,
    studentId: string,
    args: Record<string, unknown>,
    result: Record<string, unknown>,
  ): void {
    const entry: IActionLogEntry = {
      tool,
      timestamp: getNowISO(),
      caller_id: caller.callerId,
      role: caller.role,
      student_id: studentId,
      args,
      result,
    };

    appendFileSync(this.filePath, `${JSON.stringify(entry)}\n`, "utf-8");
  }

  getEntries(): IActionLogEntry[] {
    if (!existsSync(this.filePath)) {
      return [];
    }

    const content = readFileSync(this.filePath, "utf-8");

    return content
      .split(/\r?\n/)
      .filter((line) => line.trim().length > 0)
      .map((line) => JSON.parse(line) as IActionLogEntry);
  }

  clear(): void {
    writeFileSync(this.filePath, "", "utf-8");
  }
}

export const actionLogRepository = new ActionLogRepository();
