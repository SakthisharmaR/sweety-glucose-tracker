const path = require("path");

require("dotenv").config({
    path: path.resolve(__dirname, "../.env.test"),
    override: true
});

if (
    process.env.NODE_ENV !== "test" ||
    process.env.DB_NAME !== "sweety_test_db"
) {
    throw new Error(
        "Safety check failed: Tests must use sweety_test_db."
    );
}