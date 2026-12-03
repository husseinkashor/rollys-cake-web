import mysql from "mysql2/promise";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, ".env") });

async function initDb() {
  const host = process.env.DB_HOST || process.env.MYSQLHOST || "localhost";
  const port = parseInt(process.env.DB_PORT || process.env.MYSQLPORT || "3306", 10);
  const user = process.env.DB_USER || process.env.MYSQLUSER || "root";
  const password = process.env.DB_PASSWORD || process.env.MYSQLPASSWORD || "";
  const databaseName = process.env.DB_NAME || "rollys_cake_db";

  console.log("--------------------------------------------------");
  console.log("🌀 Starting Rolly's Cake Database Initialization...");
  console.log(`📍 Host: ${host}:${port}`);
  console.log(`👤 User: ${user}`);
  console.log(`📂 Target Database: ${databaseName}`);
  console.log("--------------------------------------------------");

  let connection;
  try {
    // 1. First connect without selecting a database (to create it if it doesn't exist)
    connection = await mysql.createConnection({
      host,
      port,
      user,
      password,
      multipleStatements: true,
    });
    console.log("✅ Connected to MySQL Server.");
  } catch (error) {
    console.error("❌ Failed to connect to MySQL Server:");
    console.error(`   Error message: ${error.message}`);
    console.log("\n💡 Please check that your MySQL server is running and the credentials in backend/.env are correct.");
    process.exit(1);
  }

  try {
    // 2. Read database.sql and seed.sql
    const schemaPath = path.join(__dirname, "../database.sql");
    const seedPath = path.join(__dirname, "../seed.sql");

    if (!fs.existsSync(schemaPath)) {
      throw new Error(`Schema file not found at ${schemaPath}`);
    }
    if (!fs.existsSync(seedPath)) {
      throw new Error(`Seed file not found at ${seedPath}`);
    }

    let schemaSql = fs.readFileSync(schemaPath, "utf8");
    let seedSql = fs.readFileSync(seedPath, "utf8");

    // Clean up DELIMITER statements for raw node-mysql execution
    const cleanSqlForNode = (sql) => {
      return sql
        .replace(/DELIMITER\s+\$\$/g, "")
        .replace(/DELIMITER\s+;/g, "")
        .replace(/\$\$/g, ";");
    };

    schemaSql = cleanSqlForNode(schemaSql);
    seedSql = cleanSqlForNode(seedSql);

    console.log("⏳ Executing database schema (database.sql)...");
    await connection.query(schemaSql);
    console.log("✅ Database schema and structures created successfully!");

    console.log("⏳ Seeding initial database data (seed.sql)...");
    await connection.query(seedSql);
    console.log("✅ Seed data populated successfully!");

    console.log("\n🎉 Database initialization completed successfully!");
    console.log(`🚀 Default Admin Email: admin@rollyscake.com`);
    console.log(`🔑 Default Admin Password: admin123`);
  } catch (error) {
    console.error("❌ Error during database setup:", error.message);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

initDb();
