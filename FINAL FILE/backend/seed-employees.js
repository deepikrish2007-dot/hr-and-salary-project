import db from './config/db.js';
import bcrypt from 'bcryptjs';

const departments = ['IT', 'HR', 'Marketing', 'Sales', 'Finance'];
const designations = ['Software Engineer', 'HR Executive', 'Marketing Manager', 'Sales Representative', 'Financial Analyst', 'QA Engineer', 'Product Manager', 'Data Scientist', 'UI/UX Designer', 'Accountant'];
const names = ['Amit Kumar', 'Priya Sharma', 'Rahul Singh', 'Neha Gupta', 'Vikram Patel', 'Anjali Desai', 'Rohan Verma', 'Kavita Reddy', 'Anand Joshi', 'Sneha Iyer', 'Rajesh Nair', 'Meera Menon', 'Sanjay Bhat', 'Pooja Kulkarni', 'Karan Mehta', 'Divya Ahuja', 'Suresh Pillai', 'Ritu Das', 'Arjun Kapoor', 'Swati Sen'];

async function seedEmployees() {
  console.log("Starting to add 20 employees...");
  
  try {
    const passwordHash = await bcrypt.hash('password123', 10);
    let count = 0;

    for (let i = 0; i < 20; i++) {
        const emp_id = 200 + i;
        const name = names[i];
        const email = name.toLowerCase().replace(' ', '.') + '@gmail.com';
        const department = departments[Math.floor(Math.random() * departments.length)];
        const designation = designations[Math.floor(Math.random() * designations.length)];
        const phone = '987654' + (3000 + i);
        const address = `Block ${String.fromCharCode(65 + (i % 5))}, City Center`;
        const join_date = new Date().toISOString().split("T")[0];

        const sql = `INSERT INTO employee 
                     (emp_id, name, email, password, role) 
                     VALUES (?, ?, ?, ?, 'employee')`;
        
        await new Promise((resolve, reject) => {
            db.query(sql, [emp_id, name, email, passwordHash], (err) => {
                if (err) {
                    if (err.code === "ER_DUP_ENTRY") {
                        console.log(`Employee ID ${emp_id} or email already exists. Skipping.`);
                        resolve();
                    } else {
                        reject(err);
                    }
                } else {
                    console.log(`Added employee: ${name} (${emp_id})`);
                    count++;
                    resolve();
                }
            });
        });
    }

    console.log(`\n✅ Successfully added ${count} new employees.`);
  } catch (error) {
    console.error("❌ Error seeding employees:", error);
  } finally {
    process.exit(0);
  }
}

seedEmployees();
