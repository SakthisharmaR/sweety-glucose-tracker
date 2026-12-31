export function getToday() {
    const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());

    const date = Object.fromEntries(
        parts.map(({ type, value }) => [type, value])
    );

    return `${date.year}-${date.month}-${date.day}`;
}

export function formatDate(date) {
    return new Date(`${date}T00:00:00Z`)
        .toLocaleDateString("en-GB", {
            day: "numeric",
            month: "long",
            year: "numeric",
            timeZone: "UTC"
        });
}