import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const connectionUrl = process.env.MYSQL_URL || process.env.DATABASE_URL;
const dbName = process.env.DB_NAME || process.env.MYSQLDATABASE || "rollys_cake_db";

const pool = connectionUrl
  ? mysql.createPool({
      uri: connectionUrl,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelay: 0
    })
  : mysql.createPool({
      host: process.env.DB_HOST || process.env.MYSQLHOST || "localhost",
      port: parseInt(process.env.DB_PORT || process.env.MYSQLPORT || "3306", 10),
      user: process.env.DB_USER || process.env.MYSQLUSER || "root",
      password: process.env.DB_PASSWORD || process.env.MYSQLPASSWORD || "",
      database: dbName,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelay: 0
    });

// Verify connection & ensure incremental schema migrations
(async () => {
  try {
    const connection = await pool.getConnection();
    console.log("🚀 MySQL Database connected successfully to:", dbName);
    try {
      const [cols] = await connection.query("SHOW COLUMNS FROM customers LIKE 'password_hash'");
      if (cols.length === 0) {
        await connection.query("ALTER TABLE customers ADD COLUMN password_hash VARCHAR(255) NULL AFTER address");
        console.log("✅ Added password_hash column to customers table.");
      }
    } catch (migrationErr) {
      // Ignore if customers table hasn't been created yet (before init-db)
    }
    connection.release();
  } catch (error) {
    console.error("❌ MySQL Connection Failed:", error.message);
  }
})();

export default pool;
