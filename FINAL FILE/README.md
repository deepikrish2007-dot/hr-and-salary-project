# Complete Full Stack HR Management System

This is a complete, ready-to-use Human Resource Management system built with React (Vite), Node.js, Express, and MySQL. It features two powerful portals: an **HR Admin Portal** for managing employees, attendance, payroll, and leave; and an **Employee Portal** where staff can log their daily attendance, view salary payslips, and apply for leave.

## 🚀 Key Features

*   **Role-Based Access Control:** Distinct views and authority for HR Admins vs. standard Employees via secure JWT authentication.
*   **Dual Dashboards:** Insightful dashboards showing real-time statistics (attendance today, pending leaves, total payroll).
*   **Live Attendance Tracking:** Employees can clock in daily; the system records the time and categorizes status (Present/Late) automatically.
*   **Leave Management:** Employees apply for leaves, HR approves/rejects them. Supports PDF receipt generation for approved leaves.
*   **Payroll Processing:** HR manages salary allocations (Basic, Bonus, Deductions), and the system dynamically calculates Net Salary.
*   **Automated PDF Generation:** Professional, downloadable payslips and approved leave receipts powered by `pdfkit` directly from the backend.
*   **Premium UI Design:** Dark mode, glassmorphism aesthetics, responsive layouts, data grids, and smooth animations fully independent of external component libraries.

---

## 🛠️ Technology Stack

*   **Frontend:** React 18 (Bootstrapped with Vite), React Router v6, Axios for API calls, Custom CSS for styling.
*   **Backend:** Node.js, Express.js.
*   **Database:** MySQL Server.
*   **Security:** `bcryptjs` for strong password hashing and `jsonwebtoken` (JWT) for route protection.

---

## ⚙️ Initial Setup Instructions

Follow these instructions strictly to run the application locally.

### 1. Database Configuration
Ensure you have MySQL Server installed and running locally.
1. Log in to your MySQL environment.
2. Execute the included SQL initialization script to build the architecture and seed the initial Admin account:
   * **File Location:** `database/schema.sql`
   * **Command:** `mysql -u root -p < database/schema.sql` (Or load the file explicitly through MySQL Workbench).
3. Ensure your MySQL credentials match what the application expects:
   * **Host:** `localhost`
   * **User:** `root`
   * **Password:** `root`
   * *(If your password is different, please update line 5 inside `backend/config/db.js` before proceeding).*

### 2. Backend Initialization
1. Open a terminal and navigate to the backend directory:
   ```bash
   cd backend
   ```
2. *(Optional since it may already be done)* Install the required packages:
   ```bash
   npm install
   ```
3. Start the Node.js API server (runs on `http://localhost:5000`):
   ```bash
   npm start
   ```

### 3. Frontend Initialization
1. Open a new, separate terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. *(Optional since it may already be done)* Install the React project dependencies:
   ```bash
   npm install
   ```
3. Boot up the Vite development server (runs precisely on `http://localhost:5173`):
   ```bash
   npm run dev
   ```

---

## 🔐 System Access Protocols

When accessing the app via `http://localhost:5173`, use these credentials to get started.

**HR Admin Login (Default seeded in SQL):**
*   **Role Setup:** Go to the "HR Admin" tab on the Login Screen.
*   **Username:** `admin`
*   **Password:** `admin123`

*(As the Admin, you can navigate to "Employee Management" to register new staff members and grant them system access).*

**Employee Login:**
*   **Role Setup:** Go to the "Employee" tab on the Login Screen.
*   **Credentials:** Employee ID (e.g., `EMP001`) and the password that the HR Administrator assigned when creating the account.
