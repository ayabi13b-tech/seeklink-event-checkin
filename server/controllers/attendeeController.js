const { pool } = require("../config/db");

// GET /attendees?search=&page=&limit=&status=
async function getAttendees(req, res) {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const offset = (page - 1) * limit;
    const search = (req.query.search || "").trim();
    const status = req.query.status; // "checked-in" | "not-checked-in" | undefined

    const whereClauses = [];
    const params = [];

    if (search) {
      whereClauses.push(
        "(fullname LIKE ? OR email LIKE ? OR registration_id LIKE ?)"
      );
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (status === "checked-in") {
      whereClauses.push("checked_in = TRUE");
    } else if (status === "not-checked-in") {
      whereClauses.push("checked_in = FALSE");
    }

    const whereSql = whereClauses.length ? `WHERE ${whereClauses.join(" AND ")}` : "";

    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total FROM attendees ${whereSql}`,
      params
    );
    const total = countRows[0].total;

    const [rows] = await pool.query(
      `SELECT id, registration_id, fullname, email, phone, gender, institution,
              qr_generated, email_sent, checked_in, checked_in_time, created_at
       FROM attendees
       ${whereSql}
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    res.json({
      data: rows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch attendees." });
  }
}

// GET /attendee/:id  (id can be numeric id, registration_id, or qr_token)
async function getAttendeeById(req, res) {
  try {
    const { id } = req.params;

    const [rows] = await pool.query(
      `SELECT * FROM attendees
       WHERE id = ? OR registration_id = ? OR qr_token = ?
       LIMIT 1`,
      [isNaN(Number(id)) ? -1 : Number(id), id, id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Attendee not found." });
    }

    res.json({ data: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch attendee." });
  }
}

// GET /dashboard-stats
async function getDashboardStats(req, res) {
  try {
    const [[{ total }]] = await pool.query("SELECT COUNT(*) AS total FROM attendees");
    const [[{ checkedIn }]] = await pool.query(
      "SELECT COUNT(*) AS checkedIn FROM attendees WHERE checked_in = TRUE"
    );

    res.json({
      totalRegistered: total,
      checkedIn,
      remaining: total - checkedIn
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch dashboard stats." });
  }
}

module.exports = { getAttendees, getAttendeeById, getDashboardStats };
