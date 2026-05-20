import bcrypt from "bcryptjs";
import db from "../config/db.js";

// Get all employees
export const getAllEmployees = (req, res) => {
  const sql = "SELECT emp_id, name, email, role, department, designation, phone, address, join_date, created_at FROM employee ORDER BY created_at DESC";
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ message: "Database error.", error: err.message });
    res.json(results);
  });
};

// Get single employee
export const getEmployee = (req, res) => {
  const { emp_id } = req.params;
  const sql = "SELECT emp_id, name, email, role, department, designation, phone, address, join_date, created_at FROM employee WHERE emp_id = ?";
  db.query(sql, [emp_id], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error.", error: err.message });
    if (results.length === 0) return res.status(404).json({ message: "Employee not found." });
    res.json(results[0]);
  });
};

// Get own profile (for employee)
export const getMyProfile = (req, res) => {
  const emp_id = req.user.id;
  const sql = "SELECT emp_id, name, email, role, department, designation, phone, address, join_date, created_at FROM employee WHERE emp_id = ?";
  db.query(sql, [emp_id], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error.", error: err.message });
    if (results.length === 0) return res.status(404).json({ message: "Employee not found." });
    res.json(results[0]);
  });
};

// Add new employee (HR only)
export const addEmployee = async (req, res) => {
  const { emp_id, name, email, password, department, designation, phone, address, join_date } = req.body;

  if (!emp_id || !name || !email || !password) {
    return res.status(400).json({ message: "emp_id, name, email, and password are required." });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Sanitize optional fields: convert empty strings to null
    const sanitizedData = {
      department: department || null,
      designation: designation || null,
      phone: phone || null,
      address: address || null,
      join_date: join_date || null
    };

    const sql = "INSERT INTO employee (emp_id, name, email, password, department, designation, phone, address, join_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";
    db.query(sql, [
      emp_id, 
      name, 
      email, 
      hashedPassword, 
      sanitizedData.department, 
      sanitizedData.designation, 
      sanitizedData.phone, 
      sanitizedData.address, 
      sanitizedData.join_date
    ], (err) => {
      if (err) {
        if (err.code === "ER_DUP_ENTRY") return res.status(409).json({ message: "Employee ID or Email already exists." });
        return res.status(500).json({ message: "Database error.", error: err.message });
      }
      res.status(201).json({ message: "Employee added successfully." });
    });
  } catch (error) {
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};

// Update employee (HR only)
export const updateEmployee = async (req, res) => {
  const { emp_id } = req.params;
  const { name, email, department, designation, phone, address, join_date, password } = req.body;

  // Sanitize optional fields: convert empty strings to null
  const sanitizedData = {
    name,
    email,
    department: department || null,
    designation: designation || null,
    phone: phone || null,
    address: address || null,
    join_date: join_date || null
  };

  let sql, params;
  if (password) {
    const hashedPassword = await bcrypt.hash(password, 10);
    sql = "UPDATE employee SET name=?, email=?, department=?, designation=?, phone=?, address=?, join_date=?, password=? WHERE emp_id=?";
    params = [sanitizedData.name, sanitizedData.email, sanitizedData.department, sanitizedData.designation, sanitizedData.phone, sanitizedData.address, sanitizedData.join_date, hashedPassword, emp_id];
  } else {
    sql = "UPDATE employee SET name=?, email=?, department=?, designation=?, phone=?, address=?, join_date=? WHERE emp_id=?";
    params = [sanitizedData.name, sanitizedData.email, sanitizedData.department, sanitizedData.designation, sanitizedData.phone, sanitizedData.address, sanitizedData.join_date, emp_id];
  }

  db.query(sql, params, (err, result) => {
    if (err) return res.status(500).json({ message: `Database error: ${err.message}` });
    if (result.affectedRows === 0) return res.status(404).json({ message: "Employee not found." });
    res.json({ message: "Employee updated successfully." });
  });
};

// Delete employee (HR only)
export const deleteEmployee = (req, res) => {
  const { emp_id } = req.params;

  // Manually delete related records first in case the database lacks ON DELETE CASCADE constraints
  const queries = [
    { sql: "DELETE FROM payroll WHERE emp_id = ?", params: [emp_id] },
    { sql: "DELETE FROM leaverequest WHERE emp_id = ?", params: [emp_id] },
    { sql: "DELETE FROM attendance WHERE emp_id = ?", params: [emp_id] },
    { sql: "DELETE FROM employee WHERE emp_id = ?", params: [emp_id] }
  ];

  // Execute sequentially using callbacks to match current codebase pattern
  db.query(queries[0].sql, queries[0].params, (err) => {
    if (err) console.error("Error deleting payrolls:", err);
    
    db.query(queries[1].sql, queries[1].params, (err) => {
      if (err) console.error("Error deleting leaves:", err);
      
      db.query(queries[2].sql, queries[2].params, (err) => {
        if (err) console.error("Error deleting attendance:", err);
        
        db.query(queries[3].sql, queries[3].params, (err, result) => {
          if (err) return res.status(500).json({ message: "Database error.", error: err.message });
          if (result.affectedRows === 0) return res.status(404).json({ message: "Employee not found." });
          res.json({ message: "Employee and related records deleted successfully." });
        });
      });
    });
  });
};
