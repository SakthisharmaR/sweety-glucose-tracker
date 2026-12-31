import { useEffect, useState } from "react";

import {
    Activity,
    TrendingUp,
    TrendingDown,
    ClipboardCheck,
    CalendarDays,
    ChartNoAxesCombined,
    LoaderCircle
} from "lucide-react";

import DashboardLayout from "../layouts/DashboardLayout";
import StatCard from "../components/StatCard";
import GlucoseChart from "../components/GlucoseChart";
import EmptyState from "../components/EmptyState";

import { SLOTS } from "../utils/constants";
import { getToday, formatDate } from "../utils/dateUtils";
import api from "../services/api";

const periods = [
    {
        key: "daily",
        label: "Daily",
        description: "Readings for your selected day."
    },
    {
        key: "mtd",
        label: "Month-to-date",
        description: "From the first day of the month to your selected date."
    },
    {
        key: "monthly",
        label: "Monthly",
        description: "Your complete previous calendar month."
    }
];

export default function Reports() {
    const [period, setPeriod] = useState("daily");
    const [date, setDate] = useState(getToday);
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retry, setRetry] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        async function fetchReport() {
            setLoading(true);
            setError("");
            setReport(null);

            try {
                const response = await api.get(
                    `/reports/${period}`,
                    {
                        params: { date },
                        signal: controller.signal
                    }
                );

                if (!controller.signal.aborted) {
                    setReport(response.data);
                }

            } catch (err) {
                if (!controller.signal.aborted) {
                    setError(
                        err.response?.data?.message ||
                        "Unable to load your report."
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        fetchReport();

        return () => controller.abort();

    }, [period, date, retry]);

    const currentPeriod = periods.find(
        (item) => item.key === period
    );

    const hasReadings = Number(report?.count) > 0;

    const summary = [
        {
            label: "Highest",
            value: report?.highest,
            color: "#D6A28A"
        },
        {
            label: "Average",
            value: report?.average,
            color: "#23856D"
        },
        {
            label: "Lowest",
            value: report?.lowest,
            color: "#8CAFA1"
        }
    ];

    return (
        <DashboardLayout>

            {/* Hero section */}

            <section className="relative overflow-hidden
                rounded-[30px] bg-forest p-7 text-white
                lg:p-10">

                <div className="absolute -right-16 -top-20
                    h-80 w-80 rounded-full bg-white/5" />

                <ChartNoAxesCombined
                    size={150}
                    strokeWidth={1}
                    className="absolute right-12 top-8
                    hidden text-white/10 lg:block"
                />

                <div className="relative">

                    <p className="text-xs font-semibold
                        tracking-[0.2em] text-mint">
                        YOUR HEALTH INSIGHTS
                    </p>

                    <h1 className="mt-4 text-3xl
                        font-extrabold lg:text-4xl">
                        Glucose reports
                    </h1>

                    <p className="mt-3 max-w-lg text-sm
                        leading-relaxed text-white/70">
                        Understand your patterns.
                        Celebrate your progress.
                        Explore your personal glucose history.
                    </p>

                </div>
            </section>

            {/* Report filters */}

            <section className="mt-7 rounded-[28px]
                border border-[#E6EBE3] bg-white p-5
                lg:p-6">

                <div className="flex flex-wrap items-center
                    justify-between gap-4">

                    <div>
                        <h2 className="text-lg font-bold text-forest">
                            Reporting period
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Choose how you want to view your readings.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">

                        <CalendarDays
                            size={21}
                            className="text-emerald"
                        />

                        <input
                            type="date"
                            aria-label="Select report date"
                            value={date}
                            max={getToday()}
                            onChange={(event) => {
                                if (event.target.value &&
                                    event.target.value <= getToday()) {
                                    setDate(event.target.value);
                                }
                            }}
                            className="rounded-xl border
                            border-[#DDE5DD] bg-ivory
                            px-4 py-3 text-sm text-forest"
                        />

                    </div>

                </div>

                <div className="mt-6 grid grid-cols-3
                    gap-1 rounded-2xl bg-ivory p-1.5">

                    {periods.map((item) => (
                        <button
                            key={item.key}
                            aria-pressed={period === item.key}
                            onClick={() => setPeriod(item.key)}
                            className={`rounded-xl px-2 py-3
                                text-xs font-semibold
                                transition-all sm:text-sm ${
                                    period === item.key
                                        ? "bg-forest text-white shadow-sm"
                                        : "text-gray-500 hover:bg-mint"
                                }`}
                        >
                            {item.label}
                        </button>
                    ))}

                </div>

                <p className="mt-4 text-sm text-gray-500">
                    {currentPeriod.description}
                </p>

            </section>

            {/* Loading and error states */}

            {loading ? (
                <div className="flex min-h-64 items-center
                    justify-center gap-3 text-emerald">

                    <LoaderCircle className="animate-spin" />
                    Preparing your report...

                </div>

            ) : error ? (
                <div role="alert" className="mt-6 rounded-2xl
                    bg-red-50 p-5 text-red-700">

                    <p>{error}</p>

                    <button
                        onClick={() => setRetry((n) => n + 1)}
                        className="mt-3 font-semibold underline"
                    >
                        Try again
                    </button>

                </div>

            ) : report && (
                <>

                    {/* Date range */}

                    <div className="mb-5 mt-8">

                        <h2 className="text-2xl font-bold text-forest">
                            {currentPeriod.label} summary
                        </h2>

                        <p className="mt-2 text-sm text-gray-500">

                            {report.startDate === report.endDate
                                ? formatDate(report.startDate)
                                : `${formatDate(report.startDate)} – ${
                                    formatDate(report.endDate)
                                }`}

                        </p>

                    </div>

                    {/* Statistics */}

                    <div className="grid grid-cols-2
                        gap-4 xl:grid-cols-4">

                        <StatCard
                            title="Average glucose"
                            value={hasReadings
                                ? Number(report.average).toFixed(1)
                                : null}
                            unit="mg/dL"
                            icon={Activity}
                        />

                        <StatCard
                            title="Highest reading"
                            value={hasReadings
                                ? report.highest
                                : null}
                            unit="mg/dL"
                            icon={TrendingUp}
                            color="#FBE4D6"
                        />

                        <StatCard
                            title="Lowest reading"
                            value={hasReadings
                                ? report.lowest
                                : null}
                            unit="mg/dL"
                            icon={TrendingDown}
                            color="#E4E8F3"
                        />

                        <StatCard
                            title="Total readings"
                            value={report.count ?? 0}
                            unit="readings"
                            icon={ClipboardCheck}
                            color="#F3EBCF"
                        />

                    </div>

                    {/* Empty report */}

                    {!hasReadings ? (
                        <div className="mt-6">
                            <EmptyState
                                title="No readings for this period"
                                message={report.message ||
                                    "Try selecting a different date."}
                            />
                        </div>

                    ) : (
                        <>

                            {/* Summary visualization */}

                            <section className="mt-6
                                rounded-[28px] border
                                border-[#E6EBE3] bg-white p-6">

                                <h2 className="text-xl
                                    font-bold text-forest">
                                    Glucose summary
                                </h2>

                                <p className="mt-1 text-sm
                                    text-gray-500">
                                    Compare your recorded glucose values.
                                </p>

                                <div className="mt-8 space-y-6">

                                    {summary.map((item) => (
                                        <div key={item.label}>

                                            <div className="mb-3 flex
                                                justify-between gap-3">

                                                <span className="text-sm
                                                    font-medium text-gray-500">
                                                    {item.label}
                                                </span>

                                                <span className="text-sm
                                                    font-bold text-forest">

                                                    {item.label === "Average"
                                                        ? Number(item.value)
                                                            .toFixed(1)
                                                        : item.value} mg/dL

                                                </span>

                                            </div>

                                            <div className="h-4
                                                overflow-hidden
                                                rounded-full bg-ivory">

                                                <div
                                                    style={{
                                                        width: `${
                                                            Number(item.value) /
                                                            Number(report.highest)
                                                            * 100
                                                        }%`,
                                                        backgroundColor: item.color
                                                    }}
                                                    className="h-full
                                                    rounded-full transition-all
                                                    duration-500"
                                                />

                                            </div>

                                        </div>
                                    ))}

                                </div>

                            </section>

                            {/* Daily chart */}

                            {period === "daily" && (
                                <div className="mt-6">
                                    <GlucoseChart
                                        readings={report.readings || []}
                                    />
                                </div>
                            )}

                        </>
                    )}

                    {/* Daily slot details */}

                    {period === "daily" && (
                        <section className="mt-6 rounded-[28px]
                            border border-[#E6EBE3] bg-white p-6">

                            <h2 className="text-xl
                                font-bold text-forest">
                                Daily reading breakdown
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                Your four daily glucose slots.
                            </p>

                            <div className="mt-5 divide-y
                                divide-[#EDF0EA]">

                                {SLOTS.map((slot) => {
                                    const Icon = slot.icon;

                                    const reading =
                                        report.readings?.find(
                                            (item) =>
                                                item.slot === slot.key
                                        );

                                    return (
                                        <div
                                            key={slot.key}
                                            className="flex items-center
                                            gap-4 py-5"
                                        >

                                            <div
                                                style={{
                                                    backgroundColor: slot.color
                                                }}
                                                className="flex h-12 w-12
                                                shrink-0 items-center
                                                justify-center rounded-xl
                                                text-forest"
                                            >
                                                <Icon size={23} />
                                            </div>

                                            <div className="flex-1">
                                                <p className="text-sm
                                                    font-semibold text-forest">
                                                    {slot.label}
                                                </p>

                                                <p className="mt-1 text-xs
                                                    text-gray-500">
                                                    {reading
                                                        ? "Recorded"
                                                        : "Not recorded"}
                                                </p>
                                            </div>

                                            <div className="text-right">

                                                <p className="text-xl
                                                    font-bold text-forest">
                                                    {reading?.value ?? "—"}
                                                </p>

                                                {reading && (
                                                    <p className="text-xs
                                                        text-gray-500">
                                                        mg/dL
                                                    </p>
                                                )}

                                            </div>

                                        </div>
                                    );
                                })}

                            </div>

                        </section>
                    )}

                </>
            )}

            <p className="mt-8 text-center
                text-xs text-gray-500">
                Sweety is a personal tracking tool,
                not a substitute for medical advice.
            </p>

        </DashboardLayout>
    );
}