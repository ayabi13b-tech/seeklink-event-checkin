const QRCode = require("qrcode");
const path = require("path");
const fs = require("fs");
require("dotenv").config();

const QR_DIR = path.join(__dirname, "..", "..", "qr");

if (!fs.existsSync(QR_DIR)) {
  fs.mkdirSync(QR_DIR, { recursive: true });
}

// Creates a PNG QR code encoding {APP_BASE_URL}/checkin/{token}
// and saves it as qr/{token}.png. Returns the file path.
async function generateQRCodeFile(qrToken) {
  const checkinUrl = `${process.env.APP_BASE_URL}/checkin/${qrToken}`;
  const filePath = path.join(QR_DIR, `${qrToken}.png`);

  await QRCode.toFile(filePath, checkinUrl, {
    width: 400,
    margin: 2,
    color: {
      dark: "#111827",
      light: "#FFFFFF"
    }
  });

  return filePath;
}

// Returns the QR code as a base64 data URL (useful for embedding
// directly in emails or sending straight to the frontend).
async function generateQRCodeDataUrl(qrToken) {
  const checkinUrl = `${process.env.APP_BASE_URL}/checkin/${qrToken}`;
  return QRCode.toDataURL(checkinUrl, { width: 400, margin: 2 });
}

module.exports = { generateQRCodeFile, generateQRCodeDataUrl, QR_DIR };
