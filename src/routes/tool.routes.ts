import { Router } from "express";

import { createToolHandler } from "../controllers/tool.controller";
import { TOOL_ARGUMENT_SCHEMAS } from "../schemas/tool.schemas";
import { listStudents } from "../services/student.service";

const router = Router();

router.post("/list_students", createToolHandler(TOOL_ARGUMENT_SCHEMAS.list_students, listStudents));

export default router;
