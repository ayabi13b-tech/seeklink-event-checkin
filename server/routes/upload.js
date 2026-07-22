const express = require("express");
const router = express.Router();
const upload = require("../middleware/upload");
const { requireAuth } = require("../middleware/auth");
const { uploadExcel } = require("../controllers/uploadController");

router.post("/upload-excel", requireAuth, upload.single("file"), uploadExcel);

module.exports = router;
