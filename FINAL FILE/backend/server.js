import express from "express";
import cors from "cors";
import authRoute from "./routes/authRoute.js";
import employeeRoute from "./routes/employeeRoute.js";
import payrollRoute from "./routes/payrollRoute.js";
import attendanceRoute from "./routes/attendanceRoute.js";
import leaveRoute from "./routes/leaveRoute.js";
import "./config/db.js";

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/auth", authRoute);
app.use("/api/employees", employeeRoute);
app.use("/api/payroll", payrollRoute);
app.use("/api/attendance", attendanceRoute);
app.use("/api/leave", leaveRoute);

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", message: "HR Management API is running.", timestamp: new Date() });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Route not found." });
});

// Error handler
app.use((err, req, res, next) => {
  console.error("Server Error:", err.stack);
  res.status(500).json({ message: "Internal server error.", error: err.message });
});

app.listen(PORT, () => {
  console.log(`🚀 HR Management Server running on http://localhost:${PORT}`);
});
