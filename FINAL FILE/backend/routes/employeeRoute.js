import express from "express";
import { getAllEmployees, getEmployee, getMyProfile, addEmployee, updateEmployee, deleteEmployee } from "../controllers/employeeController.js";
import { verifyToken, requireHR } from "../middleware/auth.js";

const router = express.Router();

router.get("/", verifyToken, requireHR, getAllEmployees);
router.get("/profile", verifyToken, getMyProfile);
router.get("/:emp_id", verifyToken, requireHR, getEmployee);
router.post("/", verifyToken, requireHR, addEmployee);
router.put("/:emp_id", verifyToken, requireHR, updateEmployee);
router.delete("/:emp_id", verifyToken, requireHR, deleteEmployee);

export default router;
