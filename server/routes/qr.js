const express = require("express");
const router = express.Router();
const { requireAuth } = require("../middleware/auth");
const { generateQR } = require("../controllers/qrController");

router.post("/generate-qr", requireAuth, generateQR);

module.exports = router;
