const nodemailer = require("nodemailer");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD
  }
});

const templatePath = path.join(__dirname, "..", "..", "emails", "templates", "pass.html");

function buildEmailHtml({ fullname, registrationId }) {
  let html = fs.readFileSync(templatePath, "utf-8");
  html = html
    .replaceAll("{{FULLNAME}}", fullname)
    .replaceAll("{{REGISTRATION_ID}}", registrationId);
  return html;
}

// Sends the digital pass email with the QR code attached inline
// (embedded via Content-ID so it displays directly in the email
// body instead of as a separate attachment).
async function sendPassEmail({ toEmail, fullname, registrationId, qrFilePath }) {
  const html = buildEmailHtml({ fullname, registrationId });

  await transporter.sendMail({
    from: `"${process.env.EMAIL_FROM_NAME}" <${process.env.EMAIL_FROM_ADDRESS}>`,
    to: toEmail,
    subject: "Your Opportunity Connect 2026 Digital Pass",
    html,
    attachments: [
      {
        filename: "qrcode.png",
        path: qrFilePath,
        cid: "qrcode"
      }
    ]
  });
}

module.exports = { sendPassEmail, transporter };
