-- ============================================
-- HR Management System - Final Perfected Schema
-- ============================================

CREATE DATABASE IF NOT EXISTS hr_management;
USE hr_management;

-- ============================================
-- Admin Table (lowercase for consistency)
-- ============================================
CREATE TABLE IF NOT EXISTS admin (
  admin_id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================
-- Employee Table
-- ============================================
CREATE TABLE IF NOT EXISTS employee (
  emp_id VARCHAR(20) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('employee') DEFAULT 'employee',
  department VARCHAR(100),
  designation VARCHAR(100),
  phone VARCHAR(20),
  address TEXT,
  join_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================
-- Payroll Table
-- ============================================
CREATE TABLE IF NOT EXISTS payroll (
  payroll_id INT AUTO_INCREMENT PRIMARY KEY,
  emp_id VARCHAR(20) NOT NULL,
  basic_salary DECIMAL(10, 2) NOT NULL DEFAULT 0,
  bonus DECIMAL(10, 2) NOT NULL DEFAULT 0,
  deductions DECIMAL(10, 2) NOT NULL DEFAULT 0,
  net_salary DECIMAL(10, 2) GENERATED ALWAYS AS (basic_salary + bonus - deductions) STORED,
  pay_date DATE NOT NULL,
  month_year VARCHAR(10),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (emp_id) REFERENCES employee(emp_id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ============================================
-- Leave Request Table
-- ============================================
CREATE TABLE IF NOT EXISTS leaverequest (
  leave_id INT AUTO_INCREMENT PRIMARY KEY,
  emp_id VARCHAR(20) NOT NULL,
  from_date DATE NOT NULL,
  to_date DATE NOT NULL,
  reason TEXT NOT NULL,
  status ENUM('Pending', 'Approved', 'Rejected') DEFAULT 'Pending',
  approved_by VARCHAR(100),
  approval_date TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (emp_id) REFERENCES employee(emp_id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ============================================
-- Attendance Table
-- ============================================
CREATE TABLE IF NOT EXISTS attendance (
  attendance_id INT AUTO_INCREMENT PRIMARY KEY,
  emp_id VARCHAR(20) NOT NULL,
  date DATE NOT NULL,
  check_in_time TIME,
  status ENUM('Present', 'Absent', 'Late') DEFAULT 'Present',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_attendance (emp_id, date),
  FOREIGN KEY (emp_id) REFERENCES employee(emp_id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ============================================
-- Seed Initial HR Admin Account
-- ============================================
INSERT IGNORE INTO admin (username, password) VALUES (
  'admin',
  '$2b$10$rQZ9uAVLPNy9fGp2wT7QIuYV4bFJJXxPOe9M6EXBbLXcGe8yBWoNa'
);
