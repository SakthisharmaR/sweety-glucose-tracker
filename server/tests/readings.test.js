const request = require("supertest");
const app = require("../app");
const pool = require("../config/db");

let token;
let secondToken;
let readingId;

const date = "2026-11-15";

const reading = {
    reading_date: date,
    slot: "morning",
    value: 95
};

async function createUser(email) {
    const user = {
        name: "Test User",
        email,
        password: "Test@12345"
    };

    const registration = await request(app)
        .post("/api/auth/register")
        .send(user);

    expect(registration.statusCode).toBe(201);

    const login = await request(app)
        .post("/api/auth/login")
        .send({
            email: user.email,
            password: user.password
        });

    expect(login.statusCode).toBe(200);

    return login.body.token;
}

beforeAll(async () => {
    await pool.query(
        "TRUNCATE readings, users RESTART IDENTITY CASCADE"
    );

    token = await createUser("readings@example.com");

    secondToken = await createUser("second@example.com");
});

afterAll(async () => {
    await pool.end();
});

describe("Glucose Readings API", () => {

    test("Creates a valid glucose reading", async () => {
        const res = await request(app)
            .post("/api/readings")
            .set("Authorization", `Bearer ${token}`)
            .send(reading);

        expect(res.statusCode).toBe(201);

        readingId = res.body.reading.id;
    });

    test("Retrieves readings for selected date", async () => {
        const res = await request(app)
            .get(`/api/readings?date=${date}`)
            .set("Authorization", `Bearer ${token}`);

        expect(res.statusCode).toBe(200);
        expect(res.body.readings).toHaveLength(1);
        expect(res.body.readings[0].value).toBe(95);
    });

    test("Retrieves an individual reading", async () => {
        const res = await request(app)
            .get(`/api/readings/${readingId}`)
            .set("Authorization", `Bearer ${token}`);

        expect(res.statusCode).toBe(200);
        expect(res.body.reading.id).toBe(readingId);
    });

    test("Rejects duplicate date and slot", async () => {
        const res = await request(app)
            .post("/api/readings")
            .set("Authorization", `Bearer ${token}`)
            .send(reading);

        expect(res.statusCode).toBe(409);
    });

    test.each([
        39,
        601,
        95.5,
        -10,
        "",
        null,
        "invalid"
    ])("Rejects invalid glucose value: %p", async (value) => {
        const res = await request(app)
            .post("/api/readings")
            .set("Authorization", `Bearer ${token}`)
            .send({
                ...reading,
                slot: "after_breakfast",
                value
            });

        expect(res.statusCode).toBe(400);
    });

    test("Rejects missing glucose value", async () => {
        const res = await request(app)
            .post("/api/readings")
            .set("Authorization", `Bearer ${token}`)
            .send({
                reading_date: date,
                slot: "after_breakfast"
            });

        expect(res.statusCode).toBe(400);
    });

    test("Rejects invalid time slot", async () => {
        const res = await request(app)
            .post("/api/readings")
            .set("Authorization", `Bearer ${token}`)
            .send({
                ...reading,
                slot: "midnight"
            });

        expect(res.statusCode).toBe(400);
    });

    test("Rejects future dates", async () => {
        const res = await request(app)
            .post("/api/readings")
            .set("Authorization", `Bearer ${token}`)
            .send({
                ...reading,
                reading_date: "2999-01-01"
            });

        expect(res.statusCode).toBe(400);
    });

    test("Rejects invalid calendar dates", async () => {
        const res = await request(app)
            .post("/api/readings")
            .set("Authorization", `Bearer ${token}`)
            .send({
                ...reading,
                reading_date: "2026-02-30"
            });

        expect(res.statusCode).toBe(400);
    });

    test("Updates an existing reading", async () => {
        const res = await request(app)
            .put(`/api/readings/${readingId}`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                ...reading,
                value: 110
            });

        expect(res.statusCode).toBe(200);
        expect(res.body.reading.value).toBe(110);
    });

    test("Accepts remaining three daily slots", async () => {
        const slots = [
            "after_breakfast",
            "after_lunch",
            "after_dinner"
        ];

        for (const slot of slots) {
            const res = await request(app)
                .post("/api/readings")
                .set("Authorization", `Bearer ${token}`)
                .send({
                    ...reading,
                    slot,
                    value: 130
                });

            expect(res.statusCode).toBe(201);
        }
    });

    test("Prevents more than four daily readings", async () => {
        const res = await request(app)
            .post("/api/readings")
            .set("Authorization", `Bearer ${token}`)
            .send(reading);

        expect(res.statusCode).toBe(409);

        const result = await request(app)
            .get(`/api/readings?date=${date}`)
            .set("Authorization", `Bearer ${token}`);

        expect(result.body.readings).toHaveLength(4);
    });

    test("Accepts minimum glucose boundary of 40", async () => {
        const res = await request(app)
            .post("/api/readings")
            .set("Authorization", `Bearer ${token}`)
            .send({
                ...reading,
                reading_date: "2026-11-16",
                value: 40
            });

        expect(res.statusCode).toBe(201);
    });

    test("Accepts maximum glucose boundary of 600", async () => {
        const res = await request(app)
            .post("/api/readings")
            .set("Authorization", `Bearer ${token}`)
            .send({
                ...reading,
                reading_date: "2026-11-17",
                value: 600
            });

        expect(res.statusCode).toBe(201);
    });

    test("Prevents users from viewing other users' readings", async () => {
        const res = await request(app)
            .get(`/api/readings?date=${date}`)
            .set("Authorization", `Bearer ${secondToken}`);

        expect(res.statusCode).toBe(200);
        expect(res.body.readings).toHaveLength(0);
    });

    test("Prevents access to another user's reading ID", async () => {
        const res = await request(app)
            .get(`/api/readings/${readingId}`)
            .set("Authorization", `Bearer ${secondToken}`);

        expect(res.statusCode).toBe(404);
    });

    test("Prevents editing another user's reading", async () => {
        const res = await request(app)
            .put(`/api/readings/${readingId}`)
            .set("Authorization", `Bearer ${secondToken}`)
            .send({
                ...reading,
                value: 200
            });

        expect(res.statusCode).toBe(404);
    });

    test("Prevents deleting another user's reading", async () => {
        const res = await request(app)
            .delete(`/api/readings/${readingId}`)
            .set("Authorization", `Bearer ${secondToken}`);

        expect(res.statusCode).toBe(404);
    });

    test("Deletes an owned reading successfully", async () => {
        const res = await request(app)
            .delete(`/api/readings/${readingId}`)
            .set("Authorization", `Bearer ${token}`);

        expect(res.statusCode).toBe(200);
    });

    test("Returns 404 for deleted reading", async () => {
        const res = await request(app)
            .get(`/api/readings/${readingId}`)
            .set("Authorization", `Bearer ${token}`);

        expect(res.statusCode).toBe(404);
    });

    test("Rejects unauthenticated reading requests", async () => {
        const res = await request(app)
            .get("/api/readings");

        expect(res.statusCode).toBe(401);
    });

});