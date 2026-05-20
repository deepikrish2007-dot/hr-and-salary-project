import mysql from "mysql2/promise";
import fs from "fs";

// Read config directly to test
const config = {
  host: "localhost",
  user: "root",
  password: "root",
  port: 3306,
  database: "hr_management",
};

async function verify() {
  console.log("🔍 Testing connection to MySQL with user 'root' and password 'root'...");
  try {
    const connection = await mysql.createConnection(config);
    console.log("✅ Successfully connected to MySQL!");
    
    const [rows] = await connection.execute("SHOW TABLES;");
    console.log("📋 Found tables:", rows.map(r => Object.values(r)[0]).join(", ") || "None (Database is empty)");
    
    await connection.end();
  } catch (err) {
    console.error("❌ Connection failed!");
    console.error("Error code:", err.code);
    console.error("Error message:", err.message);
    
    if (err.code === 'ER_ACCESS_DENIED_ERROR') {
      console.log("\n💡 Suggestion: Your MySQL password might not be 'root'. Try checking if it should be empty or a different password.");
    } else if (err.code === 'ER_BAD_DB_ERROR') {
      console.log("\n💡 Suggestion: The database 'hr_management' does not exist. You may need to create it first.");
    } else if (err.code === 'ECONNREFUSED') {
      console.log("\n💡 Suggestion: MySQL is not running. Please start your MySQL server (XAMPP, WAMP, or MySQL Service).");
    }
  }
}

verify();
