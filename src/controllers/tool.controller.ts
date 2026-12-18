import { RequestHandler } from "express";
import { z } from "zod";

import { ICallerContext } from "../interfaces/caller.interface";
import { toolRequestSchema } from "../schemas/tool.schemas";
import { resolveCaller } from "../services/authorization.service";
import { validateSchema } from "../utils/validation";

export function createToolHandler<TArgs, TResult>(
  schema: z.ZodType<TArgs>,
  execute: (caller: ICallerContext, args: TArgs) => TResult,
): RequestHandler {
  return (req, res) => {
    const request = validateSchema(toolRequestSchema, req.body);

    const caller = resolveCaller(request.caller_id, request.role);

    const args = validateSchema(schema, request.args);

    const data = execute(caller, args);

    res.status(200).json({
      ok: true,
      data,
    });
  };
}
