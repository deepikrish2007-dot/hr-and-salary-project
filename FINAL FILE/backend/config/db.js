import mysql from "mysql2";

const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "root",
  port: 3306,
  database: "hr_management",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  foundRows: true
});

db.getConnection((err, connection) => {
  if (err) {
    console.error("❌ MySQL Connection Failed:", err.message);
    console.error("Please make sure MySQL is running and the credentials/database exist.");
  } else {
    console.log("✅ MySQL Connected Successfully via Connection Pool!");
    connection.release();
  }
});

export default db;
