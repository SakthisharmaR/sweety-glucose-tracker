require("dotenv").config();

const bcrypt = require("bcrypt");
const pool = require("../config/db");

const demoUser = {
    name: "Demo User",
    email: "demo@example.com",
    password: "Demo@12345"
};

const slots = [
    "morning",
    "after_breakfast",
    "after_lunch",
    "after_dinner"
];

function getDate(daysAgo) {
    const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(new Date());

    const date = new Date(`${today}T00:00:00Z`);

    date.setUTCDate(date.getUTCDate() - daysAgo);

    return date.toISOString().slice(0, 10);
}

async function seedDatabase() {
    let client;

    try {
        client = await pool.connect();

        await client.query("BEGIN");

        const passwordHash = await bcrypt.hash(
            demoUser.password,
            12
        );

        const result = await client.query(
            `INSERT INTO users (name, email, password_hash)
             VALUES ($1, $2, $3)
             ON CONFLICT (email) DO NOTHING
             RETURNING id`,
            [
                demoUser.name,
                demoUser.email,
                passwordHash
            ]
        );

        let userId;

        if (result.rows.length > 0) {
            userId = result.rows[0].id;
        } else {
            const existingUser = await client.query(
                `SELECT id, password_hash FROM users
                 WHERE email = $1`,
                [demoUser.email]
            );

            const matches = await bcrypt.compare(
                demoUser.password,
                existingUser.rows[0].password_hash
            );

            if (!matches) {
                throw new Error(
                    "Demo email already exists with a different password."
                );
            }

            userId = existingUser.rows[0].id;
        }

        let inserted = 0;

        for (let day = 0; day < 60; day++) {
            const readingDate = getDate(day);

            const values = [
                85 + (day * 7) % 25,
                115 + (day * 11) % 40,
                125 + (day * 13) % 45,
                105 + (day * 9) % 35
            ];

            for (let i = 0; i < slots.length; i++) {
                const reading = await client.query(
                    `INSERT INTO readings
                     (user_id, reading_date, slot, value)
                     VALUES ($1, $2, $3, $4)
                     ON CONFLICT
                     (user_id, reading_date, slot)
                     DO NOTHING`,
                    [
                        userId,
                        readingDate,
                        slots[i],
                        values[i]
                    ]
                );

                inserted += reading.rowCount;
            }
        }

        await client.query("COMMIT");

        console.log("Database seeded successfully!");
        console.log(`New readings inserted: ${inserted}`);
        console.log("Demo email:", demoUser.email);
        console.log("Demo password:", demoUser.password);

    } catch (error) {
        if (client) {
            await client.query("ROLLBACK");
        }

        console.error("Seeding failed:", error.message);
        process.exitCode = 1;

    } finally {
        if (client) {
            client.release();
        }

        await pool.end();
    }
}

seedDatabase();