import db from "../config/db.js";

// Mark attendance (Employee)
export const markAttendance = (req, res) => {
  const emp_id = req.user.id;
  const today = new Date().toISOString().split("T")[0];
  const now = new Date().toTimeString().split(" ")[0];

  const hour = new Date().getHours();
  const status = hour < 9 ? "Present" : hour < 10 ? "Late" : "Late";

  const checkSql = "SELECT * FROM attendance WHERE emp_id = ? AND date = ?";
  db.query(checkSql, [emp_id, today], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error.", error: err.message });
    if (results.length > 0) {
      return res.status(409).json({ message: "Attendance already marked for today.", attendance: results[0] });
    }

    const sql = "INSERT INTO attendance (emp_id, date, check_in_time, status) VALUES (?, ?, ?, ?)";
    db.query(sql, [emp_id, today, now, status], (err) => {
      if (err) return res.status(500).json({ message: "Database error.", error: err.message });
      res.status(201).json({ message: `Attendance marked as ${status}.`, status, check_in_time: now, date: today });
    });
  });
};

// Get own attendance (Employee)
export const getMyAttendance = (req, res) => {
  const emp_id = req.user.id;
  const sql = "SELECT * FROM attendance WHERE emp_id = ? ORDER BY date DESC";
  db.query(sql, [emp_id], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error.", error: err.message });
    res.json(results);
  });
};

// Get all attendance (HR)
export const getAllAttendance = (req, res) => {
  const { emp_id, date, month } = req.query;
  let sql = `SELECT a.*, e.name, e.department FROM attendance a 
             JOIN employee e ON a.emp_id = e.emp_id WHERE 1=1`;
  const params = [];

  if (emp_id) { sql += " AND a.emp_id = ?"; params.push(emp_id); }
  if (date) { sql += " AND a.date = ?"; params.push(date); }
  if (month) { sql += " AND DATE_FORMAT(a.date, '%Y-%m') = ?"; params.push(month); }

  sql += " ORDER BY a.date DESC, e.name ASC";

  db.query(sql, params, (err, results) => {
    if (err) return res.status(500).json({ message: "Database error.", error: err.message });
    res.json(results);
  });
};

// Get attendance summary per employee (HR)
export const getAttendanceSummary = (req, res) => {
  const { month } = req.query;
  let sql = `SELECT a.emp_id, e.name, e.department,
             COUNT(*) as total_days,
             SUM(CASE WHEN a.status='Present' THEN 1 ELSE 0 END) as present_days,
             SUM(CASE WHEN a.status='Late' THEN 1 ELSE 0 END) as late_days,
             SUM(CASE WHEN a.status='Absent' THEN 1 ELSE 0 END) as absent_days
             FROM attendance a JOIN employee e ON a.emp_id = e.emp_id`;

  const params = [];
  if (month) { sql += " WHERE DATE_FORMAT(a.date, '%Y-%m') = ?"; params.push(month); }
  sql += " GROUP BY a.emp_id, e.name, e.department ORDER BY e.name";

  db.query(sql, params, (err, results) => {
    if (err) return res.status(500).json({ message: "Database error.", error: err.message });
    res.json(results);
  });
};

// Check today's attendance status
export const checkTodayAttendance = (req, res) => {
  const emp_id = req.user.id;
  const today = new Date().toISOString().split("T")[0];
  db.query("SELECT * FROM attendance WHERE emp_id = ? AND date = ?", [emp_id, today], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error.", error: err.message });
    res.json({ marked: results.length > 0, attendance: results[0] || null });
  });
};
