
import { z } from "zod";
import { ToolError } from "./tool-error";

export function validateSchema<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);

  if (!result.success) {
    const message = result.error.issues
      .map((issue) => {
        const field = issue.path.join(".");
        return field ? `${field}: ${issue.message}` : issue.message;
      })
      .join("; ");

    throw new ToolError("invalid_request", message);
  }

  return result.data;
}
