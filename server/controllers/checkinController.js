const { pool } = require("../config/db");

// POST /checkin
// Body: { qrToken }  (the {uuid} portion scanned from /checkin/{uuid})
async function checkin(req, res) {
  try {
    const { qrToken } = req.body;

    if (!qrToken) {
      return res.status(400).json({ message: "qrToken is required." });
    }

    const [rows] = await pool.query(
      "SELECT * FROM attendees WHERE qr_token = ? LIMIT 1",
      [qrToken]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        status: "invalid",
        message: "This QR code does not match any registered attendee."
      });
    }

    const attendee = rows[0];

    if (attendee.checked_in) {
      return res.status(200).json({
        status: "already-checked-in",
        message: "Attendee already checked in.",
        attendee: {
          fullname: attendee.fullname,
          registrationId: attendee.registration_id,
          email: attendee.email,
          checkedInTime: attendee.checked_in_time
        }
      });
    }

    const now = new Date();
    await pool.query(
      "UPDATE attendees SET checked_in = TRUE, checked_in_time = ? WHERE id = ?",
      [now, attendee.id]
    );

    res.status(200).json({
      status: "success",
      message: "Check-in successful.",
      attendee: {
        fullname: attendee.fullname,
        registrationId: attendee.registration_id,
        email: attendee.email,
        checkedInTime: now
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error during check-in." });
  }
}

// POST /manual-checkin
// Body: { query }  matches name, email, or registration ID
async function manualCheckin(req, res) {
  try {
    const { query } = req.body;

    if (!query) {
      return res.status(400).json({ message: "Search query is required." });
    }

    const [rows] = await pool.query(
      `SELECT * FROM attendees
       WHERE email = ? OR registration_id = ? OR fullname LIKE ?
       LIMIT 5`,
      [query, query, `%${query}%`]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "No matching attendee found." });
    }

    if (rows.length > 1) {
      return res.status(200).json({
        status: "multiple-matches",
        message: "Multiple attendees matched. Please select one.",
        matches: rows.map((r) => ({
          id: r.id,
          fullname: r.fullname,
          email: r.email,
          registrationId: r.registration_id,
          checkedIn: r.checked_in
        }))
      });
    }

    const attendee = rows[0];

    if (attendee.checked_in) {
      return res.status(200).json({
        status: "already-checked-in",
        message: "Attendee already checked in.",
        attendee: {
          fullname: attendee.fullname,
          registrationId: attendee.registration_id,
          email: attendee.email,
          checkedInTime: attendee.checked_in_time
        }
      });
    }

    const now = new Date();
    await pool.query(
      "UPDATE attendees SET checked_in = TRUE, checked_in_time = ? WHERE id = ?",
      [now, attendee.id]
    );

    res.status(200).json({
      status: "success",
      message: "Check-in successful.",
      attendee: {
        fullname: attendee.fullname,
        registrationId: attendee.registration_id,
        email: attendee.email,
        checkedInTime: now
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error during manual check-in." });
  }
}

module.exports = { checkin, manualCheckin };
