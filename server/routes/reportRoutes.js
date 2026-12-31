const express = require("express");

const authenticate = require(
    "../middleware/authMiddleware"
);

const {
    getDailyReport,
    getMonthToDateReport,
    getMonthlyReport
} = require("../controllers/reportController");

const router = express.Router();

router.use(authenticate);

router.get("/daily", getDailyReport);
router.get("/mtd", getMonthToDateReport);
router.get("/monthly", getMonthlyReport);

module.exports = router;