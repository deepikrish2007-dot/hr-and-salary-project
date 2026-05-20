import db from "../config/db.js";
import { generatePayslipPDF } from "../utils/pdfGenerator.js";

// Get all payroll records (HR)
export const getAllPayroll = (req, res) => {
  const sql = `SELECT p.*, e.name, e.department, e.designation 
               FROM payroll p JOIN employee e ON p.emp_id = e.emp_id 
               ORDER BY p.pay_date DESC`;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ message: "Database error.", error: err.message });
    res.json(results);
  });
};

// Get payroll for a specific employee (HR or self)
export const getEmployeePayroll = (req, res) => {
  const { emp_id } = req.params;
  const requesterId = req.user.id;
  const requesterRole = req.user.role;

  if (requesterRole !== "admin" && requesterId !== emp_id) {
    return res.status(403).json({ message: "Access denied." });
  }

  const sql = `SELECT p.*, e.name, e.department, e.designation 
               FROM payroll p JOIN employee e ON p.emp_id = e.emp_id 
               WHERE p.emp_id = ? ORDER BY p.pay_date DESC`;
  db.query(sql, [emp_id], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error.", error: err.message });
    res.json(results);
  });
};

// Get own payroll (Employee)
export const getMyPayroll = (req, res) => {
  const emp_id = req.user.id;
  const sql = `SELECT p.*, e.name, e.department, e.designation 
               FROM payroll p JOIN employee e ON p.emp_id = e.emp_id 
               WHERE p.emp_id = ? ORDER BY p.pay_date DESC`;
  db.query(sql, [emp_id], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error.", error: err.message });
    res.json(results);
  });
};

// Add payroll record (HR)
export const addPayroll = (req, res) => {
  const { emp_id, basic_salary, bonus, deductions, pay_date, month_year } = req.body;

  if (!emp_id || !basic_salary || !pay_date) {
    return res.status(400).json({ message: "emp_id, basic_salary, and pay_date are required." });
  }

  const sql = "INSERT INTO payroll (emp_id, basic_salary, bonus, deductions, pay_date, month_year) VALUES (?, ?, ?, ?, ?, ?)";
  db.query(sql, [emp_id, basic_salary, bonus || 0, deductions || 0, pay_date, month_year], (err) => {
    if (err) return res.status(500).json({ message: "Database error.", error: err.message });
    res.status(201).json({ message: "Payroll record added successfully." });
  });
};

// Update payroll record (HR)
export const updatePayroll = (req, res) => {
  const { payroll_id } = req.params;
  const { basic_salary, bonus, deductions, pay_date, month_year } = req.body;

  const sql = "UPDATE payroll SET basic_salary=?, bonus=?, deductions=?, pay_date=?, month_year=? WHERE payroll_id=?";
  db.query(sql, [basic_salary, bonus || 0, deductions || 0, pay_date, month_year, payroll_id], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error.", error: err.message });
    if (result.affectedRows === 0) return res.status(404).json({ message: "Payroll record not found." });
    res.json({ message: "Payroll updated successfully." });
  });
};

// Delete payroll record (HR)
export const deletePayroll = (req, res) => {
  const { payroll_id } = req.params;
  db.query("DELETE FROM payroll WHERE payroll_id=?", [payroll_id], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error.", error: err.message });
    if (result.affectedRows === 0) return res.status(404).json({ message: "Payroll record not found." });
    res.json({ message: "Payroll deleted successfully." });
  });
};

// Download payslip PDF
export const downloadPayslip = (req, res) => {
  const { payroll_id } = req.params;
  const requesterId = req.user.id;
  const requesterRole = req.user.role;

  const sql = `SELECT p.*, e.name, e.department, e.designation, e.email 
               FROM payroll p JOIN employee e ON p.emp_id = e.emp_id 
               WHERE p.payroll_id = ?`;
  db.query(sql, [payroll_id], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error.", error: err.message });
    if (results.length === 0) return res.status(404).json({ message: "Payroll record not found." });

    const record = results[0];

    if (requesterRole !== "admin" && requesterId !== record.emp_id) {
      return res.status(403).json({ message: "Access denied." });
    }

    generatePayslipPDF(record, res);
  });
};
