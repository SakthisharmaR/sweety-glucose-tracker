import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    Activity,
    TrendingUp,
    TrendingDown,
    ClipboardCheck,
    Plus,
    HeartPulse,
    Sunrise,
    Coffee,
    Sun,
    Moon,
    LoaderCircle
} from "lucide-react";

import DashboardLayout from "../layouts/DashboardLayout";
import StatCard from "../components/StatCard";
import GlucoseChart from "../components/GlucoseChart";

import { useAuth } from "../context/AuthContext";
import { getToday, formatDate } from "../utils/dateUtils";
import api from "../services/api";

const slots = [
    { key: "morning", label: "Morning (fasting)", icon: Sunrise },
    { key: "after_breakfast", label: "After breakfast", icon: Coffee },
    { key: "after_lunch", label: "After lunch", icon: Sun },
    { key: "after_dinner", label: "After dinner", icon: Moon }
];

export default function Dashboard() {
    const { user } = useAuth();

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
                const response = await api.get("/reports/daily", {
                    params: { date },
                    signal: controller.signal
                });

                if (!controller.signal.aborted) {
                    setReport(response.data);
                }
            } catch (err) {
                if (!controller.signal.aborted) {
                    setError(
                        err.response?.data?.message ||
                        "Unable to load your glucose readings."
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
    }, [date, retry]);

    const readings = report?.readings || [];

    return (
        <DashboardLayout>
            <section className="relative overflow-hidden
                rounded-[30px] bg-forest p-7 text-white
                lg:p-10">

                <div className="absolute -right-16 -top-20
                    h-80 w-80 rounded-full bg-white/5" />

                <div className="absolute right-12 top-12
                    hidden lg:block text-white/10">
                    <HeartPulse size={150} strokeWidth={1} />
                </div>

                <div className="relative">
                    <p className="text-xs font-semibold
                        tracking-[0.2em] text-mint">
                        YOUR PERSONAL HEALTH SPACE
                    </p>

                    <h1 className="mt-4 text-3xl font-extrabold
                        tracking-tight lg:text-4xl">
                        Hello, {user?.name?.split(" ")[0]}!
                    </h1>

                    <p className="mt-3 max-w-lg text-sm
                        leading-relaxed text-white/70">
                        Small steps today. A healthier tomorrow.
                        Keep track of your glucose, one reading at a time.
                    </p>

                    <Link
                        to={`/readings?date=${date}`}
                        className="mt-6 inline-flex items-center
                        gap-2 rounded-xl bg-mint px-5 py-3
                        text-sm font-bold text-forest
                        transition-colors hover:bg-white"
                    >
                        <Plus size={19} />
                        Add reading
                    </Link>
                </div>
            </section>

            <div className="mb-5 mt-9 flex flex-wrap
                items-center justify-between gap-4">

                <div>
                    <h2 className="text-2xl font-bold text-forest">
                        Your overview
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        {formatDate(date)}
                    </p>
                </div>

                <input
                    type="date"
                    aria-label="Select report date"
                    value={date}
                    max={getToday()}
                    onChange={(e) => {
                        if (e.target.value) {
                            setDate(e.target.value);
                        }
                    }}
                    className="rounded-xl border border-[#DDE5DD]
                    bg-white px-4 py-3 text-sm text-forest
                    outline-none focus:border-emerald"
                />
            </div>

            {loading ? (
                <div className="flex min-h-64 items-center
                    justify-center gap-3 text-emerald">
                    <LoaderCircle className="animate-spin" />
                    Loading your readings...
                </div>
            ) : error ? (
                <div role="alert" className="rounded-2xl
                    bg-red-50 p-5 text-red-700">

                    <p>{error}</p>

                    <button
                        onClick={() => setRetry((n) => n + 1)}
                        className="mt-3 font-semibold underline"
                    >
                        Try again
                    </button>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-2
                        gap-4 xl:grid-cols-4">

                        <StatCard
                            title="Average glucose"
                            value={report?.average == null
                                ? null
                                : Number(report.average).toFixed(1)}
                            unit="mg/dL"
                            icon={Activity}
                        />

                        <StatCard
                            title="Highest reading"
                            value={report?.highest}
                            unit="mg/dL"
                            icon={TrendingUp}
                            color="#FBE4D6"
                        />

                        <StatCard
                            title="Lowest reading"
                            value={report?.lowest}
                            unit="mg/dL"
                            icon={TrendingDown}
                            color="#E5EEE8"
                        />

                        <StatCard
                            title="Daily readings"
                            value={`${report?.count || 0}/4`}
                            unit="slots"
                            icon={ClipboardCheck}
                            color="#E8EADB"
                        />
                    </div>

                    <div className="mt-6 grid min-w-0
                        gap-6 xl:grid-cols-[1.5fr_1fr]">

                        <GlucoseChart readings={readings} />

                        <section className="rounded-[28px]
                            border border-[#E6EBE3]
                            bg-white p-6 shadow-sm">

                            <h2 className="text-xl font-bold text-forest">
                                Daily readings
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                Your four daily glucose slots
                            </p>

                            <div className="mt-5 divide-y
                                divide-[#EDF0EA]">

                                {slots.map(({ key, label, icon: Icon }) => {
                                    const reading = readings.find(
                                        (item) => item.slot === key
                                    );

                                    return (
                                        <div key={key}
                                            className="flex items-center
                                            gap-3 py-4">

                                            <div className="flex h-11 w-11
                                                shrink-0 items-center
                                                justify-center rounded-xl
                                                bg-mint text-forest">

                                                <Icon size={21} />
                                            </div>

                                            <div className="flex-1">
                                                <p className="text-sm
                                                    font-semibold">
                                                    {label}
                                                </p>

                                                <p className="mt-1 text-xs
                                                    text-gray-500">
                                                    {reading
                                                        ? "Recorded"
                                                        : "Not recorded"}
                                                </p>
                                            </div>

                                            {reading ? (
                                                <div className="text-right">
                                                    <p className="text-xl
                                                        font-bold text-forest">
                                                        {reading.value}
                                                    </p>

                                                    <p className="text-[10px]
                                                        text-gray-500">
                                                        mg/dL
                                                    </p>
                                                </div>
                                            ) : (
                                                <Link
                                                    to={`/readings?date=${date}&slot=${key}`}
                                                    aria-label={`Add ${label}`}
                                                    className="rounded-lg
                                                    bg-ivory p-2 text-emerald"
                                                >
                                                    <Plus size={19} />
                                                </Link>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </section>
                    </div>
                </>
            )}

            <p className="mt-8 text-center text-xs text-gray-500">
                Sweety is a personal tracking tool,
                not a substitute for medical advice.
            </p>
        </DashboardLayout>
    );
}