const mysql = require("mysql2/promise");
require("dotenv").config();

// A connection pool is used instead of a single connection so the
// server can handle many requests at once (e.g. many phones scanning
// QR codes at the same time on event day) without waiting for one
// connection to free up.
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: true
});

async function testConnection() {
  try {
    const conn = await pool.getConnection();
    console.log("MySQL connected successfully.");
    conn.release();
  } catch (err) {
    console.error("MySQL connection failed:", err.message);
    process.exit(1);
  }
}

module.exports = { pool, testConnection };
