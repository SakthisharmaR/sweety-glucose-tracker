const pool = require("../config/db");

function getDateRange(type, selectedDate) {
    const monthStart = `${selectedDate.slice(0, 7)}-01`;

    if (type === "daily") {
        return {
            startDate: selectedDate,
            endDate: selectedDate
        };
    }

    if (type === "mtd") {
        return {
            startDate: monthStart,
            endDate: selectedDate
        };
    }

    if (type === "monthly") {
        const previousMonthEnd = new Date(
            `${monthStart}T00:00:00Z`
        );

        previousMonthEnd.setUTCDate(0);

        const endDate = previousMonthEnd
            .toISOString()
            .slice(0, 10);

        return {
            startDate: `${endDate.slice(0, 7)}-01`,
            endDate
        };
    }

    throw new Error("Invalid report type.");
}

async function generateReport(userId, type, selectedDate) {
    const { startDate, endDate } = getDateRange(
        type,
        selectedDate
    );

    const result = await pool.query(
        `SELECT
            MAX(value) AS highest,
            MIN(value) AS lowest,
            ROUND(AVG(value), 1) AS average,
            COUNT(*)::integer AS count
         FROM readings
         WHERE user_id = $1
         AND reading_date BETWEEN $2 AND $3`,
        [userId, startDate, endDate]
    );

    const stats = result.rows[0];

    const report = {
        type,
        selectedDate,
        startDate,
        endDate,
        highest: stats.highest,
        lowest: stats.lowest,
        average: stats.average === null
            ? null
            : Number(stats.average),
        count: stats.count,
        message: stats.count === 0
            ? "No readings found for this period."
            : "Report generated successfully."
    };

    if (type === "daily") {
        const readings = await pool.query(
            `SELECT
                id,
                reading_date::text AS reading_date,
                slot,
                value
             FROM readings
             WHERE user_id = $1
             AND reading_date = $2
             ORDER BY CASE slot
                WHEN 'morning' THEN 1
                WHEN 'after_breakfast' THEN 2
                WHEN 'after_lunch' THEN 3
                WHEN 'after_dinner' THEN 4
             END`,
            [userId, selectedDate]
        );

        report.readings = readings.rows;
    }

    return report;
}

module.exports = {
    getDateRange,
    generateReport
};