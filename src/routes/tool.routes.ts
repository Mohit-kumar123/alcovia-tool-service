import { Router } from "express";

import { createToolHandler } from "../controllers/tool.controller";
import { TOOL_ARGUMENT_SCHEMAS } from "../schemas/tool.schemas";
import { listStudents } from "../services/student.service";
import { getRoadmap } from "../services/roadmap.service";

const router = Router();

router.post("/list_students", createToolHandler(TOOL_ARGUMENT_SCHEMAS.list_students, listStudents));
router.post("/get_roadmap", createToolHandler(TOOL_ARGUMENT_SCHEMAS.get_roadmap, getRoadmap));

export default router;
