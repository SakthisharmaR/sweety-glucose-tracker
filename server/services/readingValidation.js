const SLOTS = {
    morning: "Morning (fasting)",
    after_breakfast: "After breakfast",
    after_lunch: "After lunch",
    after_dinner: "After dinner"
};

function getToday() {
    const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());

    const get = (type) =>
        parts.find((part) => part.type === type).value;

    return `${get("year")}-${get("month")}-${get("day")}`;
}

function isValidDate(date) {
    if (
        typeof date !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        date.startsWith("0000")
    ) {
        return false;
    }

    const parsed = new Date(`${date}T00:00:00Z`);

    return (
        !Number.isNaN(parsed.getTime()) &&
        parsed.toISOString().slice(0, 10) === date
    );
}

function validateReading(data = {}) {
    const { reading_date, slot, value } = data;

    if (
        value === undefined ||
        value === null ||
        (typeof value === "string" && !value.trim())
    ) {
        return "Please enter a glucose value.";
    }

    if (
        (typeof value !== "number" &&
            typeof value !== "string") ||
        (typeof value === "string" &&
            !/^\d+$/.test(value.trim())) ||
        !Number.isInteger(Number(value)) ||
        Number(value) < 40 ||
        Number(value) > 600
    ) {
        return "Value must be a whole number between 40 and 600 mg/dl.";
    }

    if (!isValidDate(reading_date)) {
        return "Please enter a valid date.";
    }

    if (reading_date > getToday()) {
        return "Date cannot be in the future.";
    }

    if (!Object.hasOwn(SLOTS, slot)) {
        return "Please select a valid time slot.";
    }

    return null;
}

module.exports = {
    SLOTS,
    getToday,
    isValidDate,
    validateReading
};