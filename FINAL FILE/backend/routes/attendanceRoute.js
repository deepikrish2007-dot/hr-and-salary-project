import express from "express";
import { markAttendance, getMyAttendance, getAllAttendance, getAttendanceSummary, checkTodayAttendance } from "../controllers/attendanceController.js";
import { verifyToken, requireHR } from "../middleware/auth.js";

const router = express.Router();

router.post("/mark", verifyToken, markAttendance);
router.get("/my", verifyToken, getMyAttendance);
router.get("/today", verifyToken, checkTodayAttendance);
router.get("/all", verifyToken, requireHR, getAllAttendance);
router.get("/summary", verifyToken, requireHR, getAttendanceSummary);

export default router;
