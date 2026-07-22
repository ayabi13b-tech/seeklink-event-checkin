// Run this once after setting up the database:
//   npm run seed:admin
// It reads ADMIN_USERNAME and ADMIN_PASSWORD from server/.env,
// hashes the password with bcrypt, and inserts (or updates) the
// single admin account in the "admins" table.

const bcrypt = require("bcryptjs");
const { pool } = require("../config/db");
require("dotenv").config();

async function seedAdmin() {
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;

  if (!username || !password) {
    console.error("ADMIN_USERNAME and ADMIN_PASSWORD must be set in server/.env");
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(password, 10);

  await pool.query(
    `INSERT INTO admins (username, password_hash)
     VALUES (?, ?)
     ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)`,
    [username, passwordHash]
  );

  console.log(`Admin account ready. Username: "${username}"`);
  console.log("You can now log in with the password set in server/.env");
  process.exit(0);
}

seedAdmin().catch((err) => {
  console.error("Failed to seed admin:", err.message);
  process.exit(1);
});
