import db from './config/db.js';
import bcrypt from 'bcryptjs';

async function updatePasswords() {
  console.log("Starting password hash update...");
  
  // Update Admins
  db.query("SELECT * FROM Admin", async (err, admins) => {
    if (err) throw err;
    for (let admin of admins) {
      if (!admin.password.startsWith('$2')) {
        const hashed = await bcrypt.hash(admin.password, 10);
        db.query("UPDATE Admin SET password = ? WHERE admin_id = ?", [hashed, admin.admin_id]);
        console.log(`Updated admin ${admin.username}`);
      }
    }
  });

  // Update Employees
  db.query("SELECT * FROM Employee", async (err, employees) => {
    if (err) throw err;
    for (let emp of employees) {
      if (!emp.password.startsWith('$2')) {
        const hashed = await bcrypt.hash(emp.password, 10);
        db.query("UPDATE Employee SET password = ? WHERE emp_id = ?", [hashed, emp.emp_id]);
        console.log(`Updated employee ${emp.name}`);
      }
    }
    
    // Give it a moment to finish async queries
    setTimeout(() => {
      console.log("Password hashing complete. Exiting...");
      process.exit(0);
    }, 1000);
  });
}

updatePasswords();
