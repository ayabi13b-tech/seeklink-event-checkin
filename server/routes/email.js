const express = require("express");
const router = express.Router();
const { requireAuth } = require("../middleware/auth");
const { sendEmails } = require("../controllers/emailController");

router.post("/send-emails", requireAuth, sendEmails);

module.exports = router;
