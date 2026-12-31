const request = require("supertest");
const bcrypt = require("bcrypt");
const app = require("../app");
const pool = require("../config/db");

const user = {
    name: "Test User",
    email: "auth@example.com",
    password: "Test@12345"
};

let token;

beforeAll(async () => {
    await pool.query(
        "TRUNCATE readings, users RESTART IDENTITY CASCADE"
    );
});

afterAll(async () => {
    await pool.end();
});

describe("Authentication API", () => {

    test("Registers a new user successfully", async () => {
        const res = await request(app)
            .post("/api/auth/register")
            .send(user);

        expect(res.statusCode).toBe(201);
    });

    test("Stores a hashed password instead of plain text", async () => {
        const result = await pool.query(
            "SELECT password_hash FROM users WHERE email = $1",
            [user.email]
        );

        const hash = result.rows[0].password_hash;

        expect(hash).not.toBe(user.password);

        expect(
            await bcrypt.compare(user.password, hash)
        ).toBe(true);
    });

    test("Rejects duplicate email registration", async () => {
        const res = await request(app)
            .post("/api/auth/register")
            .send(user);

        expect(res.statusCode).toBe(409);
    });

    test("Rejects missing name", async () => {
        const res = await request(app)
            .post("/api/auth/register")
            .send({
                email: "missing@example.com",
                password: "Test@12345"
            });

        expect(res.statusCode).toBe(400);
    });

    test("Rejects invalid email", async () => {
        const res = await request(app)
            .post("/api/auth/register")
            .send({
                ...user,
                email: "invalid-email"
            });

        expect(res.statusCode).toBe(400);
    });

    test("Rejects weak password", async () => {
        const res = await request(app)
            .post("/api/auth/register")
            .send({
                ...user,
                email: "weak@example.com",
                password: "123"
            });

        expect(res.statusCode).toBe(400);
    });

    test("Logs in with valid credentials", async () => {
        const res = await request(app)
            .post("/api/auth/login")
            .send({
                email: user.email,
                password: user.password
            });

        expect(res.statusCode).toBe(200);
        expect(res.body.token).toBeDefined();

        token = res.body.token;
    });

    test("Rejects incorrect password", async () => {
        const res = await request(app)
            .post("/api/auth/login")
            .send({
                email: user.email,
                password: "WrongPassword123"
            });

        expect(res.statusCode).toBe(401);
    });

    test("Rejects an unregistered email", async () => {
        const res = await request(app)
            .post("/api/auth/login")
            .send({
                email: "unknown@example.com",
                password: user.password
            });

        expect(res.statusCode).toBe(401);
    });

    test("Allows authenticated profile access", async () => {
        const res = await request(app)
            .get("/api/auth/me")
            .set("Authorization", `Bearer ${token}`);

        expect(res.statusCode).toBe(200);
    });

    test("Rejects requests without JWT token", async () => {
        const res = await request(app)
            .get("/api/auth/me");

        expect(res.statusCode).toBe(401);
    });

    test("Rejects invalid JWT token", async () => {
        const res = await request(app)
            .get("/api/auth/me")
            .set("Authorization", "Bearer invalid-token");

        expect(res.statusCode).toBe(401);
    });

});