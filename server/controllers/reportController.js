const {
    generateReport
} = require("../services/reportService");

const {
    getToday,
    isValidDate
} = require("../services/readingValidation");

function createReportHandler(type) {
    return async (req, res) => {
        try {
            const selectedDate = req.query.date === undefined
                ? getToday()
                : req.query.date;

            if (!isValidDate(selectedDate)) {
                return res.status(400).json({
                    message: "Please enter a valid date."
                });
            }

            if (selectedDate > getToday()) {
                return res.status(400).json({
                    message: "Date cannot be in the future."
                });
            }

            const report = await generateReport(
                req.user.id,
                type,
                selectedDate
            );

            return res.status(200).json(report);

        } catch (error) {
            console.error("Report error:", error.message);

            return res.status(500).json({
                message: "Internal server error."
            });
        }
    };
}

const getDailyReport = createReportHandler("daily");

const getMonthToDateReport = createReportHandler("mtd");

const getMonthlyReport = createReportHandler("monthly");

module.exports = {
    getDailyReport,
    getMonthToDateReport,
    getMonthlyReport
};