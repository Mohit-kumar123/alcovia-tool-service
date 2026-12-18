import { Router } from "express";

import { createToolHandler } from "../controllers/tool.controller";
import { TOOL_ARGUMENT_SCHEMAS } from "../schemas/tool.schemas";
import { listStudents } from "../services/student.service";
import { getRoadmap } from "../services/roadmap.service";
import { listSessions } from "../services/session.service";
import { getProgress } from "../services/progress.service";
import { searchFaqs } from "../services/faq.service";
import { rescheduleSession } from "../services/reschedule.service";
import { escalateToCoach } from "../services/escalation.service";
import { logFeedback } from "../services/feedback.service";
import { getToolDefinitions } from "../services/tool-registry.service";

const router = Router();

router.post("/list_students", createToolHandler(TOOL_ARGUMENT_SCHEMAS.list_students, listStudents));
router.post("/get_roadmap", createToolHandler(TOOL_ARGUMENT_SCHEMAS.get_roadmap, getRoadmap));
router.post("/list_sessions", createToolHandler(TOOL_ARGUMENT_SCHEMAS.list_sessions, listSessions));
router.post("/get_progress", createToolHandler(TOOL_ARGUMENT_SCHEMAS.get_progress, getProgress));
router.post("/search_faqs", createToolHandler(TOOL_ARGUMENT_SCHEMAS.search_faqs, searchFaqs));
router.post(
  "/reschedule_session",
  createToolHandler(TOOL_ARGUMENT_SCHEMAS.reschedule_session, rescheduleSession),
);
router.post(
  "/escalate_to_coach",
  createToolHandler(TOOL_ARGUMENT_SCHEMAS.escalate_to_coach, escalateToCoach),
);
router.post("/log_feedback", createToolHandler(TOOL_ARGUMENT_SCHEMAS.log_feedback, logFeedback));
router.get("/", (_req, res) => {
  res.status(200).json(getToolDefinitions());
});

export default router;
