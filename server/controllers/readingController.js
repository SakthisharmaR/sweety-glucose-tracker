const pool = require("../config/db");

const {
    SLOTS,
    isValidDate,
    validateReading
} = require("../services/readingValidation");

const readingFields = `
    id,
    user_id,
    reading_date::text AS reading_date,
    slot,
    value,
    created_at,
    updated_at
`;

function handleError(res, error, slot) {
    if (error.code === "23505") {
        return res.status(409).json({
            message: `You already have an ${SLOTS[slot]} reading for this date.`
        });
    }

    console.error("Reading error:", error.message);

    return res.status(500).json({
        message: "Internal server error."
    });
}

// Check daily limit and duplicate slot
async function checkDailyLimit(
    userId,
    date,
    slot,
    excludeId = null
) {
    const result = await pool.query(
        `SELECT slot FROM readings
         WHERE user_id = $1
         AND reading_date = $2
         AND ($3::integer IS NULL OR id != $3)`,
        [userId, date, excludeId]
    );

    if (result.rows.length >= 4) {
        return "You can add only 4 readings per day.";
    }

    const duplicate = result.rows.some(
        (reading) => reading.slot === slot
    );

    if (duplicate) {
        return `You already have an ${SLOTS[slot]} reading for this date.`;
    }

    return null;
}

// CREATE
const addReading = async (req, res) => {
    const { reading_date, slot, value } = req.body || {};
    const userId = req.user.id;

    const validationError = validateReading(req.body || {});

    if (validationError) {
        return res.status(400).json({
            message: validationError
        });
    }

    try {
        const limitError = await checkDailyLimit(
            userId,
            reading_date,
            slot
        );

        if (limitError) {
            return res.status(409).json({
                message: limitError
            });
        }

        const result = await pool.query(
            `INSERT INTO readings
             (user_id, reading_date, slot, value)
             VALUES ($1, $2, $3, $4)
             RETURNING ${readingFields}`,
            [userId, reading_date, slot, Number(value)]
        );

        return res.status(201).json({
            message: "Reading added successfully.",
            reading: result.rows[0]
        });

    } catch (error) {
        return handleError(res, error, slot);
    }
};

// READ ALL
const getReadings = async (req, res) => {
    try {
        const userId = req.user.id;
        const { date } = req.query;

        let query = `
            SELECT ${readingFields}
            FROM readings
            WHERE user_id = $1
        `;

        const values = [userId];

        if (date !== undefined) {
            if (!isValidDate(date)) {
                return res.status(400).json({
                    message: "Please enter a valid date."
                });
            }

            query += " AND reading_date = $2";
            values.push(date);
        }

        query += `
            ORDER BY reading_date DESC,
            CASE slot
                WHEN 'morning' THEN 1
                WHEN 'after_breakfast' THEN 2
                WHEN 'after_lunch' THEN 3
                WHEN 'after_dinner' THEN 4
            END
        `;

        const result = await pool.query(query, values);

        return res.status(200).json({
            count: result.rows.length,
            readings: result.rows
        });

    } catch (error) {
        return handleError(res, error);
    }
};

function isValidId(id) {
    return /^\d+$/.test(id) &&
        Number(id) > 0 &&
        Number(id) <= 2147483647;
}

// READ ONE
const getReadingById = async (req, res) => {
    const { id } = req.params;

    if (!isValidId(id)) {
        return res.status(400).json({
            message: "Invalid reading ID."
        });
    }

    try {
        const result = await pool.query(
            `SELECT ${readingFields} FROM readings
             WHERE id = $1 AND user_id = $2`,
            [id, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found."
            });
        }

        return res.status(200).json({
            reading: result.rows[0]
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// UPDATE
const updateReading = async (req, res) => {
    const { id } = req.params;
    const { reading_date, slot, value } = req.body || {};
    const userId = req.user.id;

    if (!isValidId(id)) {
        return res.status(400).json({
            message: "Invalid reading ID."
        });
    }

    const validationError = validateReading(req.body || {});

    if (validationError) {
        return res.status(400).json({
            message: validationError
        });
    }

    try {
        const existing = await pool.query(
            `SELECT id FROM readings
             WHERE id = $1 AND user_id = $2`,
            [id, userId]
        );

        if (existing.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found."
            });
        }

        const limitError = await checkDailyLimit(
            userId,
            reading_date,
            slot,
            id
        );

        if (limitError) {
            return res.status(409).json({
                message: limitError
            });
        }

        const result = await pool.query(
            `UPDATE readings
             SET reading_date = $1,
                 slot = $2,
                 value = $3,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $4 AND user_id = $5
             RETURNING ${readingFields}`,
            [reading_date, slot, Number(value), id, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found."
            });
        }

        return res.status(200).json({
            message: "Reading updated successfully.",
            reading: result.rows[0]
        });

    } catch (error) {
        return handleError(res, error, slot);
    }
};

// DELETE
const deleteReading = async (req, res) => {
    const { id } = req.params;

    if (!isValidId(id)) {
        return res.status(400).json({
            message: "Invalid reading ID."
        });
    }

    try {
        const result = await pool.query(
            `DELETE FROM readings
             WHERE id = $1 AND user_id = $2
             RETURNING id`,
            [id, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found."
            });
        }

        return res.status(200).json({
            message: "Reading deleted successfully."
        });

    } catch (error) {
        return handleError(res, error);
    }
};

module.exports = {
    addReading,
    getReadings,
    getReadingById,
    updateReading,
    deleteReading
};