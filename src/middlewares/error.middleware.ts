
import { ErrorRequestHandler, RequestHandler } from "express";
import { ToolErrorCode } from "../types/tool.types";
import { ToolError } from "../utils/tool-error";

const ERROR_STATUS_CODES: Record<ToolErrorCode, number> = {
  forbidden: 403,
  not_found: 404,
  invalid_request: 400,
  needs_clarification: 400,
};

export const notFoundHandler: RequestHandler = (_req, _res, next) => {
  next(new ToolError("not_found", "Requested endpoint was not found."));
};

export const errorHandler: ErrorRequestHandler = (
  error: unknown,
  _req,
  res,
  next,
) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof ToolError) {
    res.status(ERROR_STATUS_CODES[error.code]).json({
      ok: false,
      error: {
        code: error.code,
        message: error.message,
      },
    });

    return;
  }

  if (error instanceof Error && "type" in error) {
    if (error.type === "entity.parse.failed") {
      res.status(400).json({
        ok: false,
        error: {
          code: "invalid_request",
          message: "Malformed JSON request body.",
        },
      });

      return;
    }

    if (error.type === "entity.too.large") {
      res.status(413).json({
        ok: false,
        error: {
          code: "invalid_request",
          message: "Request body is too large.",
        },
      });

      return;
    }
  }

  console.error("Unexpected tool service error.");

  res.status(500).json({
    ok: false,
    error: {
      code: "invalid_request",
      message: "Unable to complete the request.",
    },
  });
};
