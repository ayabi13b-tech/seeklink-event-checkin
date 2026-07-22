const { pool } = require("../config/db");
const { sendPassEmail } = require("../utils/mailer");
const { generateQRCodeFile } = require("../utils/generateQR");
const path = require("path");
const fs = require("fs");

const QR_DIR = path.join(__dirname, "..", "..", "qr");

// POST /send-emails
// Body: {}                 -> sends to every attendee who hasn't received one yet
// Body: { attendeeIds: [] } -> sends only to the specified attendees
async function sendEmails(req, res) {
  try {
    const { attendeeIds } = req.body || {};

    let attendees;
    if (Array.isArray(attendeeIds) && attendeeIds.length > 0) {
      const placeholders = attendeeIds.map(() => "?").join(",");
      const [rows] = await pool.query(
        `SELECT * FROM attendees WHERE id IN (${placeholders})`,
        attendeeIds
      );
      attendees = rows;
    } else {
      const [rows] = await pool.query(
        "SELECT * FROM attendees WHERE email_sent = FALSE"
      );
      attendees = rows;
    }

    const results = { sent: 0, failed: [] };

    for (const attendee of attendees) {
      try {
        let qrFilePath = path.join(QR_DIR, `${attendee.qr_token}.png`);

        if (!fs.existsSync(qrFilePath)) {
          qrFilePath = await generateQRCodeFile(attendee.qr_token);
          await pool.query("UPDATE attendees SET qr_generated = TRUE WHERE id = ?", [
            attendee.id
          ]);
        }

        await sendPassEmail({
          toEmail: attendee.email,
          fullname: attendee.fullname,
          registrationId: attendee.registration_id,
          qrFilePath
        });

        await pool.query("UPDATE attendees SET email_sent = TRUE WHERE id = ?", [
          attendee.id
        ]);

        results.sent += 1;
      } catch (innerErr) {
        console.error(`Failed to email ${attendee.email}:`, innerErr.message);
        results.failed.push({ email: attendee.email, reason: innerErr.message });
      }
    }

    res.json({
      message: `Emails processed. ${results.sent} sent, ${results.failed.length} failed.`,
      ...results
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to send emails.", error: err.message });
  }
}

module.exports = { sendEmails };
