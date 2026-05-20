import db from "../config/db.js";
import { generateLeaveReceiptPDF } from "../utils/pdfGenerator.js";

// Apply for leave (Employee)
export const applyLeave = (req, res) => {
  const emp_id = req.user.id;
  const { from_date, to_date, reason } = req.body;

  if (!from_date || !to_date || !reason) {
    return res.status(400).json({ message: "from_date, to_date, and reason are required." });
  }

  const sql = "INSERT INTO leaverequest (emp_id, from_date, to_date, reason) VALUES (?, ?, ?, ?)";
  db.query(sql, [emp_id, from_date, to_date, reason], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error.", error: err.message });
    res.status(201).json({ message: "Leave request submitted successfully.", leave_id: result.insertId });
  });
};

// Get own leave requests (Employee)
export const getMyLeaves = (req, res) => {
  const emp_id = req.user.id;
  const sql = "SELECT * FROM leaverequest WHERE emp_id = ? ORDER BY created_at DESC";
  db.query(sql, [emp_id], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error.", error: err.message });
    res.json(results);
  });
};

// Get all leave requests (HR)
export const getAllLeaves = (req, res) => {
  const { status, emp_id } = req.query;
  let sql = `SELECT l.*, e.name, e.department FROM leaverequest l 
             JOIN employee e ON l.emp_id = e.emp_id WHERE 1=1`;
  const params = [];

  if (status) { sql += " AND l.status = ?"; params.push(status); }
  if (emp_id) { sql += " AND l.emp_id = ?"; params.push(emp_id); }

  sql += " ORDER BY l.created_at DESC";

  db.query(sql, params, (err, results) => {
    if (err) return res.status(500).json({ message: "Database error.", error: err.message });
    res.json(results);
  });
};

// Approve or Reject leave (HR)
export const updateLeaveStatus = (req, res) => {
  const { leave_id } = req.params;
  const { status } = req.body;
  const approved_by = req.user.username || "HR Admin";

  if (!["Approved", "Rejected"].includes(status)) {
    return res.status(400).json({ message: "Status must be 'Approved' or 'Rejected'." });
  }

  const sql = "UPDATE leaverequest SET status=?, approved_by=?, approval_date=NOW() WHERE leave_id=?";
  db.query(sql, [status, approved_by, leave_id], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error.", error: err.message });
    if (result.affectedRows === 0) return res.status(404).json({ message: "Leave request not found." });
    res.json({ message: `Leave ${status.toLowerCase()} successfully.` });
  });
};

// Download leave receipt PDF
export const downloadLeaveReceipt = (req, res) => {
  const { leave_id } = req.params;
  const requesterId = req.user.id;
  const requesterRole = req.user.role;

  const sql = `SELECT l.*, e.name FROM leaverequest l 
               JOIN employee e ON l.emp_id = e.emp_id 
               WHERE l.leave_id = ?`;
  db.query(sql, [leave_id], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error.", error: err.message });
    if (results.length === 0) return res.status(404).json({ message: "Leave request not found." });

    const record = results[0];

    if (requesterRole !== "admin" && requesterId !== record.emp_id) {
      return res.status(403).json({ message: "Access denied." });
    }

    if (record.status !== "Approved") {
      return res.status(400).json({ message: "Leave receipt is only available for approved leaves." });
    }

    generateLeaveReceiptPDF(record, res);
  });
};
