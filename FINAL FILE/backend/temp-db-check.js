import db from './config/db.js';

db.query("SELECT * FROM Admin;", (err, results) => {
  console.log("Admin:", results);
  
  db.query("SELECT * FROM Employee;", (err, results2) => {
    console.log("Employee:", results2);
    process.exit(0);
  });
});
