const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const { testConnection } = require("./config/db");

const authRoutes = require("./routes/auth");
const uploadRoutes = require("./routes/upload");
const attendeeRoutes = require("./routes/attendees");
const qrRoutes = require("./routes/qr");
const checkinRoutes = require("./routes/checkin");
const emailRoutes = require("./routes/email");

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173"
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve generated QR code images statically so the frontend can
// display them, e.g. http://localhost:5000/qr/<token>.png
app.use("/qr", express.static(path.join(__dirname, "..", "qr")));

app.get("/", (req, res) => {
  res.json({ message: "Opportunity Connect 2026 API is running." });
});

app.use("/api", authRoutes);
app.use("/api", uploadRoutes);
app.use("/api", attendeeRoutes);
app.use("/api", qrRoutes);
app.use("/api", checkinRoutes);
app.use("/api", emailRoutes);

// Generic error handler (e.g. catches multer file-type errors)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || "Server error." });
});

const PORT = process.env.PORT || 5000;

testConnection().then(() => {
  app.listen(PORT, () => {
    console.log(`Opportunity Connect 2026 API running on http://localhost:${PORT}`);
  });
});
