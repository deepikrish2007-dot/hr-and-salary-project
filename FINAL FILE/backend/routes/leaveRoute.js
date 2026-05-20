import express from "express";
import { applyLeave, getMyLeaves, getAllLeaves, updateLeaveStatus, downloadLeaveReceipt } from "../controllers/leaveController.js";
import { verifyToken, requireHR } from "../middleware/auth.js";

const router = express.Router();

router.post("/apply", verifyToken, applyLeave);
router.get("/my", verifyToken, getMyLeaves);
router.get("/all", verifyToken, requireHR, getAllLeaves);
router.put("/:leave_id/status", verifyToken, requireHR, updateLeaveStatus);
router.get("/receipt/:leave_id", verifyToken, downloadLeaveReceipt);

export default router;
