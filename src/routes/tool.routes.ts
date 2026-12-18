import { Router } from "express";

import { createToolHandler } from "../controllers/tool.controller";
import { TOOL_ARGUMENT_SCHEMAS } from "../schemas/tool.schemas";
import { listStudents } from "../services/student.service";
import { getRoadmap } from "../services/roadmap.service";
import { listSessions } from "../services/session.service";
import { getProgress } from "../services/progress.service";

const router = Router();

router.post("/list_students", createToolHandler(TOOL_ARGUMENT_SCHEMAS.list_students, listStudents));
router.post("/get_roadmap", createToolHandler(TOOL_ARGUMENT_SCHEMAS.get_roadmap, getRoadmap));
router.post("/list_sessions", createToolHandler(TOOL_ARGUMENT_SCHEMAS.list_sessions, listSessions));
router.post("/get_progress", createToolHandler(TOOL_ARGUMENT_SCHEMAS.get_progress, getProgress));

export default router;
