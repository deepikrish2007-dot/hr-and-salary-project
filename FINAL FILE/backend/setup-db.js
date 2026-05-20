import mysql from "mysql2/promise";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const config = {
  host: "localhost",
  user: "root",
  password: "root",
  multipleStatements: true,
};

async function setup() {
  console.log("🚀 Starting database schema update...");
  let connection;
  try {
    connection = await mysql.createConnection(config);
    
    const schemaPath = path.join(__dirname, "..", "database", "schema.sql");
    console.log(`📖 Reading schema from: ${schemaPath}`);
    const schema = fs.readFileSync(schemaPath, "utf8");

    console.log("🧹 Dropping and recreating tables...");
    // We run the schema.sql which includes CREATE DATABASE, USE, and CREATE TABLE IF NOT EXISTS.
    // However, to ensure a clean slate as discussed, we'll drop the database first.
    await connection.query("DROP DATABASE IF EXISTS hr_management;");
    await connection.query(schema);

    console.log("✅ Database schema updated successfully!");
  } catch (err) {
    console.error("❌ Database setup failed!");
    console.error(err);
  } finally {
    if (connection) await connection.end();
  }
}

setup();
