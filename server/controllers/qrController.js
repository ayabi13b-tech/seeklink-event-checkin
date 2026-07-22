const { pool } = require("../config/db");
const { generateQRCodeFile } = require("../utils/generateQR");

// POST /generate-qr
// Body: {} -> generates for all attendees missing a QR file
// Body: { attendeeId } -> regenerates for a single attendee
async function generateQR(req, res) {
  try {
    const { attendeeId } = req.body || {};

    let attendees;
    if (attendeeId) {
      const [rows] = await pool.query(
        "SELECT id, qr_token FROM attendees WHERE id = ? OR registration_id = ? LIMIT 1",
        [attendeeId, attendeeId]
      );
      if (rows.length === 0) {
        return res.status(404).json({ message: "Attendee not found." });
      }
      attendees = rows;
    } else {
      const [rows] = await pool.query(
        "SELECT id, qr_token FROM attendees WHERE qr_generated = FALSE"
      );
      attendees = rows;
    }

    let generatedCount = 0;
    for (const attendee of attendees) {
      await generateQRCodeFile(attendee.qr_token);
      await pool.query("UPDATE attendees SET qr_generated = TRUE WHERE id = ?", [
        attendee.id
      ]);
      generatedCount += 1;
    }

    res.json({
      message: attendeeId
        ? "QR code regenerated successfully."
        : `${generatedCount} QR code(s) generated successfully.`,
      generatedCount
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to generate QR code(s).", error: err.message });
  }
}

module.exports = { generateQR };
