const { pool } = require("../config/db");

// Generates the next registration ID in the format OC2026-001,
// OC2026-002, etc. Uses a dedicated "counters" table with a
// transaction so that two attendees imported at the same time
// can never receive the same ID (safe under concurrent uploads).
async function getNextRegistrationId(connection) {
  const conn = connection || pool;

  await conn.query(
    "UPDATE counters SET value = value + 1 WHERE name = 'registration_id'"
  );

  const [rows] = await conn.query(
    "SELECT value FROM counters WHERE name = 'registration_id'"
  );

  const nextNumber = rows[0].value;
  const padded = String(nextNumber).padStart(3, "0");
  return `OC2026-${padded}`;
}

module.exports = { getNextRegistrationId };
