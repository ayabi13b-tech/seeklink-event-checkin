const express = require("express");
const router = express.Router();
const { requireAuth } = require("../middleware/auth");
const { checkin, manualCheckin } = require("../controllers/checkinController");

// Scanner check-in is intentionally NOT behind requireAuth so that
// a scanning volunteer's phone doesn't need to hold an admin token,
// but manual check-in (done from the admin dashboard) is protected.
router.post("/checkin", checkin);
router.post("/manual-checkin", requireAuth, manualCheckin);

module.exports = router;
