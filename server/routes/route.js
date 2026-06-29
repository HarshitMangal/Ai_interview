import express from "express";
import multer from "multer";
import { signup, login } from "../controllers/auth-controller.js";
import { uploadResume } from "../controllers/resume-controller.js";
import { startInterview, submitAnswer, getSessionDetails } from "../controllers/interview-controller.js";
import { authenticateToken } from "../middleware/auth-middleware.js";

const router = express.Router();

// Multer memory storage setup (Saves file in buffer memory instead of local disk)
const upload = multer({ storage: multer.memoryStorage() });

// Public Authentication Routes
router.post("/auth/signup", signup);
router.post("/auth/login", login);

// Protected Resume Upload and Parsing
router.post("/resume/upload", authenticateToken, upload.single("resume"), uploadResume);

// Protected Interview Workflow Routes
router.post("/interview/start", authenticateToken, startInterview);
router.post("/interview/answer", authenticateToken, submitAnswer);
router.get("/interview/session/:id", authenticateToken, getSessionDetails);

export default router;
