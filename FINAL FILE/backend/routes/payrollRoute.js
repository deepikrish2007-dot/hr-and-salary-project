import express from "express";
import { getAllPayroll, getEmployeePayroll, getMyPayroll, addPayroll, updatePayroll, deletePayroll, downloadPayslip } from "../controllers/payrollController.js";
import { verifyToken, requireHR } from "../middleware/auth.js";

const router = express.Router();

router.get("/", verifyToken, requireHR, getAllPayroll);
router.get("/my", verifyToken, getMyPayroll);
router.get("/employee/:emp_id", verifyToken, getEmployeePayroll);
router.get("/payslip/:payroll_id", verifyToken, downloadPayslip);
router.post("/", verifyToken, requireHR, addPayroll);
router.put("/:payroll_id", verifyToken, requireHR, updatePayroll);
router.delete("/:payroll_id", verifyToken, requireHR, deletePayroll);

export default router;
