const express = require("express");
const router = express.Router();
const { requireAuth } = require("../middleware/auth");
const {
  getAttendees,
  getAttendeeById,
  getDashboardStats
} = require("../controllers/attendeeController");

router.get("/attendees", requireAuth, getAttendees);
router.get("/attendee/:id", requireAuth, getAttendeeById);
router.get("/dashboard-stats", requireAuth, getDashboardStats);

module.exports = router;
