const request = require("supertest");
const app = require("../app");
const pool = require("../config/db");

let token;
let secondToken;

async function createUser(email) {
    const registration = await request(app)
        .post("/api/auth/register")
        .send({
            name: "Report Test User",
            email,
            password: "Test@12345"
        });

    expect(registration.statusCode).toBe(201);

    const login = await request(app)
        .post("/api/auth/login")
        .send({
            email,
            password: "Test@12345"
        });

    expect(login.statusCode).toBe(200);

    return login.body.token;
}

beforeAll(async () => {
    await pool.query(
        "TRUNCATE readings, users RESTART IDENTITY CASCADE"
    );

    token = await createUser("reports@example.com");

    secondToken = await createUser("other@example.com");

    const readings = [
        ["2026-11-10", "morning", 80],
        ["2026-11-15", "morning", 95],
        ["2026-11-15", "after_breakfast", 135],
        ["2026-11-15", "after_lunch", 148],
        ["2026-11-15", "after_dinner", 120],
        ["2026-11-20", "morning", 160],
        ["2026-12-01", "morning", 100]
    ];

    for (const [reading_date, slot, value] of readings) {
        const res = await request(app)
            .post("/api/readings")
            .set("Authorization", `Bearer ${token}`)
            .send({
                reading_date,
                slot,
                value
            });

        expect(res.statusCode).toBe(201);
    }
});

afterAll(async () => {
    await pool.end();
});

describe("Reports API", () => {

    test("Returns correct daily reading count", async () => {
        const res = await request(app)
            .get("/api/reports/daily?date=2026-11-15")
            .set("Authorization", `Bearer ${token}`);

        expect(res.statusCode).toBe(200);
        expect(Number(res.body.count)).toBe(4);
    });

    test("Calculates daily average correctly", async () => {
        const res = await request(app)
            .get("/api/reports/daily?date=2026-11-15")
            .set("Authorization", `Bearer ${token}`);

        expect(Number(res.body.average)).toBe(124.5);
    });

    test("Calculates highest and lowest correctly", async () => {
        const res = await request(app)
            .get("/api/reports/daily?date=2026-11-15")
            .set("Authorization", `Bearer ${token}`);

        expect(Number(res.body.highest)).toBe(148);
        expect(Number(res.body.lowest)).toBe(95);
    });

    test("Returns daily slot readings", async () => {
        const res = await request(app)
            .get("/api/reports/daily?date=2026-11-15")
            .set("Authorization", `Bearer ${token}`);

        expect(res.body.readings).toHaveLength(4);
    });

    test("MTD includes only dates up to selected date", async () => {
        const res = await request(app)
            .get("/api/reports/mtd?date=2026-11-15")
            .set("Authorization", `Bearer ${token}`);

        expect(res.statusCode).toBe(200);
        expect(Number(res.body.count)).toBe(5);
        expect(Number(res.body.average)).toBe(115.6);
        expect(Number(res.body.highest)).toBe(148);
        expect(Number(res.body.lowest)).toBe(80);
    });

    test("Monthly report includes complete previous month", async () => {
        const res = await request(app)
            .get("/api/reports/monthly?date=2026-12-15")
            .set("Authorization", `Bearer ${token}`);

        expect(res.statusCode).toBe(200);
        expect(Number(res.body.count)).toBe(6);
        expect(Number(res.body.average)).toBe(123);
        expect(Number(res.body.highest)).toBe(160);
        expect(Number(res.body.lowest)).toBe(80);
    });

    test("Handles an empty report correctly", async () => {
        const res = await request(app)
            .get("/api/reports/daily?date=2026-10-01")
            .set("Authorization", `Bearer ${token}`);

        expect(res.statusCode).toBe(200);
        expect(Number(res.body.count)).toBe(0);
        expect(res.body.average).toBeNull();
    });

    test("Reports exclude other users' data", async () => {
        const res = await request(app)
            .get("/api/reports/daily?date=2026-11-15")
            .set("Authorization", `Bearer ${secondToken}`);

        expect(res.statusCode).toBe(200);
        expect(Number(res.body.count)).toBe(0);
    });

    test("Rejects invalid report date", async () => {
        const res = await request(app)
            .get("/api/reports/daily?date=invalid")
            .set("Authorization", `Bearer ${token}`);

        expect(res.statusCode).toBe(400);
    });

    test("Rejects unauthenticated report requests", async () => {
        const res = await request(app)
            .get("/api/reports/daily?date=2026-11-15");

        expect(res.statusCode).toBe(401);
    });

});