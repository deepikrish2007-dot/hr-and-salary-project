import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import db from "../config/db.js";
import { JWT_SECRET } from "../middleware/auth.js";

// HR Admin Login
export const adminLogin = (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required." });
  }

  const sql = "SELECT * FROM admin WHERE username = ?";
  db.query(sql, [username], async (err, results) => {
    if (err) return res.status(500).json({ message: "Database error.", error: err.message });
    if (results.length === 0) return res.status(401).json({ message: "Invalid credentials." });

    const admin = results[0];
    const isMatch = await bcrypt.compare(password, admin.password);

if (!isMatch) return res.status(401).json({ message: "Invalid credentials." });
    
 const token = jwt.sign(
      { id: admin.admin_id, username: admin.username, role: "admin" },
      JWT_SECRET,
      { expiresIn: "8h" }
    );

    res.json({
      message: "Login successful.",
      token,
      user: { id: admin.admin_id, username: admin.username, role: "admin" },
    });
  });
};

// Employee Login
export const employeeLogin = (req, res) => {
  const { emp_id, password } = req.body;

  if (!emp_id || !password) {
    return res.status(400).json({ message: "Employee ID and password are required." });
  }

  const sql = "SELECT * FROM employee WHERE emp_id = ?";
  db.query(sql, [emp_id], async (err, results) => {
    if (err) return res.status(500).json({ message: "Database error.", error: err.message });
    if (results.length === 0) return res.status(401).json({ message: "Invalid Employee ID or password." });

    const employee = results[0];
    const isMatch = await bcrypt.compare(password, employee.password);
    
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid Employee ID or password." });
    }
    const token = jwt.sign(
      { id: employee.emp_id, name: employee.name, role: "employee" },
      JWT_SECRET,
      { expiresIn: "8h" }
    );

    res.json({
      message: "Login successful.",
      token,
      user: {
        emp_id: employee.emp_id,
        name: employee.name,
        email: employee.email,
        department: employee.department,
        designation: employee.designation,
        role: "employee",
      },
    });
  });
};
