const xlsx = require("xlsx");
const fs = require("fs");
const { v4: uuidv4 } = require("uuid");
const { pool } = require("../config/db");
const { getNextRegistrationId } = require("../utils/generateRegId");

// Accepts a variety of likely column header names (Google Forms
// exports often vary slightly in wording/casing) and normalizes
// them into a single shape.
function normalizeRow(row) {
  const get = (...keys) => {
    for (const key of Object.keys(row)) {
      const normalizedKey = key.trim().toLowerCase();
      if (keys.includes(normalizedKey)) {
        return String(row[key]).trim();
      }
    }
    return null;
  };

  return {
    fullname: get("full name", "fullname", "name"),
    email: get("email", "email address"),
    phone: get("phone number", "phone", "phone no", "mobile number"),
    gender: get("gender", "sex"),
    institution: get("institution", "school", "organization", "organisation")
  };
}

async function uploadExcel(req, res) {
  if (!req.file) {
    return res.status(400).json({ message: "No file uploaded." });
  }

  const filePath = req.file.path;

  try {
    const workbook = xlsx.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rawRows = xlsx.utils.sheet_to_json(sheet, { defval: "" });

    if (rawRows.length === 0) {
      return res.status(400).json({ message: "The uploaded file has no data rows." });
    }

    const results = {
      imported: 0,
      skippedDuplicates: [],
      skippedInvalid: []
    };

    const connection = await pool.getConnection();

    try {
      for (const rawRow of rawRows) {
        const row = normalizeRow(rawRow);

        if (!row.fullname || !row.email) {
          results.skippedInvalid.push(rawRow);
          continue;
        }

        const email = row.email.toLowerCase();

        const [existing] = await connection.query(
          "SELECT id FROM attendees WHERE email = ? LIMIT 1",
          [email]
        );

        if (existing.length > 0) {
          results.skippedDuplicates.push(email);
          continue;
        }

        await connection.beginTransaction();
        try {
          const registrationId = await getNextRegistrationId(connection);
          const qrToken = uuidv4();

          await connection.query(
            `INSERT INTO attendees
              (registration_id, fullname, email, phone, gender, institution, qr_token)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
              registrationId,
              row.fullname,
              email,
              row.phone || null,
              row.gender || null,
              row.institution || null,
              qrToken
            ]
          );

          await connection.commit();
          results.imported += 1;
        } catch (innerErr) {
          await connection.rollback();
          throw innerErr;
        }
      }
    } finally {
      connection.release();
    }

    res.json({
      message: "Excel file processed.",
      ...results,
      skippedDuplicateCount: results.skippedDuplicates.length,
      skippedInvalidCount: results.skippedInvalid.length
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to process Excel file.", error: err.message });
  } finally {
    // Clean up the temporary uploaded file
    fs.unlink(filePath, () => {});
  }
}

module.exports = { uploadExcel };
