import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import {
    Plus,
    CalendarDays,
    LoaderCircle,
    CheckCircle2
} from "lucide-react";

import toast from "react-hot-toast";

import DashboardLayout from "../layouts/DashboardLayout";
import ReadingCard from "../components/ReadingCard";
import ReadingForm from "../components/ReadingForm";
import ConfirmModal from "../components/ConfirmModal";

import { SLOTS } from "../utils/constants";
import { getToday, formatDate } from "../utils/dateUtils";
import api from "../services/api";

function validDate(date) {
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return false;
    }

    const parsed = new Date(`${date}T00:00:00Z`);

    return !Number.isNaN(parsed.getTime()) &&
        parsed.toISOString().slice(0, 10) === date &&
        date <= getToday();
}

export default function Readings() {
    const [searchParams] = useSearchParams();

    const queryDate = searchParams.get("date");
    const querySlot = searchParams.get("slot");

    const [date, setDate] = useState(
        validDate(queryDate) ? queryDate : getToday()
    );

    const [readings, setReadings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [refresh, setRefresh] = useState(0);

    const [form, setForm] = useState(() =>
        SLOTS.some((item) => item.key === querySlot)
            ? { reading: null, slot: querySlot }
            : queryDate
                ? { reading: null, slot: "" }
                : null
    );

    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState("");

    useEffect(() => {
        const controller = new AbortController();

        async function fetchReadings() {
            setLoading(true);
            setError("");
            setReadings([]);

            try {
                const response = await api.get("/readings", {
                    params: { date },
                    signal: controller.signal
                });

                if (!controller.signal.aborted) {
                    setReadings(response.data.readings);
                }

            } catch (err) {
                if (!controller.signal.aborted) {
                    setError(
                        err.response?.data?.message ||
                        "Unable to load readings."
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        fetchReadings();

        return () => controller.abort();

    }, [date, refresh]);

    function openAdd(slot = "") {
        setForm({
            reading: null,
            slot
        });
    }

    function openEdit(reading) {
        setForm({
            reading,
            slot: reading.slot
        });
    }

    function handleSuccess(savedDate, isEditing) {
        setForm(null);
        setDate(savedDate);
        setRefresh((previous) => previous + 1);

        toast.success(
            isEditing
                ? "Reading updated successfully!"
                : "Reading added successfully!"
        );
    }

    function openDelete(reading) {
        setDeleteError("");
        setDeleteTarget(reading);
    }

    async function handleDelete() {
        if (!deleteTarget) return;

        setDeleting(true);
        setDeleteError("");

        try {
            await api.delete(`/readings/${deleteTarget.id}`);

            setDeleteTarget(null);
            setRefresh((previous) => previous + 1);

            toast.success("Reading deleted successfully!");

        } catch (err) {
            setDeleteError(
                err.response?.data?.message ||
                "Unable to delete reading."
            );
        } finally {
            setDeleting(false);
        }
    }

    const count = readings.length;
    const percentage = (count / 4) * 100;

    return (
        <DashboardLayout>

            <div className="flex flex-wrap items-center
                justify-between gap-4">

                <div>
                    <p className="text-xs font-bold
                        tracking-[0.2em] text-emerald">
                        YOUR HEALTH JOURNAL
                    </p>

                    <h1 className="mt-3 text-3xl font-extrabold
                        tracking-tight text-forest">
                        Your readings
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        Every reading is a step towards
                        better awareness.
                    </p>
                </div>

                <button
                    onClick={() => openAdd()}
                    disabled={loading || Boolean(error) || count >= 4}
                    className="inline-flex items-center gap-2
                    rounded-xl bg-forest px-5 py-3.5
                    text-sm font-semibold text-white
                    hover:bg-emerald disabled:opacity-50"
                >
                    <Plus size={20} />
                    Add reading
                </button>

            </div>

            <section className="mt-7 flex flex-wrap items-center
                justify-between gap-4 rounded-[24px]
                border border-[#E6EBE3] bg-white p-5">

                <div className="flex items-center gap-3">

                    <div className="rounded-xl bg-mint
                        p-3 text-emerald">

                        <CalendarDays size={23} />

                    </div>

                    <div>
                        <p className="text-xs text-gray-500">
                            Selected date
                        </p>

                        <p className="mt-1 font-semibold text-forest">
                            {formatDate(date)}
                        </p>
                    </div>

                </div>

                <div className="flex flex-wrap gap-2">

                    <button
                        onClick={() => setDate(getToday())}
                        className="rounded-xl bg-ivory px-4 py-3
                        text-sm font-semibold text-emerald
                        hover:bg-mint"
                    >
                        Today
                    </button>

                    <input
                        type="date"
                        aria-label="Filter readings by date"
                        value={date}
                        max={getToday()}
                        onChange={(event) => {
                            if (validDate(event.target.value)) {
                                setDate(event.target.value);
                            }
                        }}
                        className="rounded-xl border border-[#DDE5DD]
                        bg-white px-4 py-3 text-sm text-forest"
                    />

                </div>

            </section>

            {loading ? (
                <div className="flex min-h-64 items-center
                    justify-center gap-3 text-emerald">

                    <LoaderCircle className="animate-spin" />
                    Loading readings...

                </div>
            ) : error ? (
                <div role="alert" className="mt-6 rounded-2xl
                    bg-red-50 p-5 text-red-700">

                    <p>{error}</p>

                    <button
                        onClick={() => setRefresh((n) => n + 1)}
                        className="mt-3 font-semibold underline"
                    >
                        Try again
                    </button>

                </div>
            ) : (
                <>
                    <div className="mt-6 grid gap-5
                        sm:grid-cols-2 2xl:grid-cols-4">

                        {SLOTS.map((slot) => (
                            <ReadingCard
                                key={slot.key}
                                slot={slot}
                                reading={readings.find(
                                    (item) => item.slot === slot.key
                                )}
                                onAdd={openAdd}
                                onEdit={openEdit}
                                onDelete={openDelete}
                            />
                        ))}

                    </div>

                    <section className="mt-6 rounded-[28px]
                        border border-[#E6EBE3] bg-white p-6">

                        <div className="flex items-center
                            justify-between gap-3">

                            <div>
                                <h2 className="text-lg
                                    font-bold text-forest">
                                    Daily completion
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    Your glucose recording progress
                                </p>
                            </div>

                            <span className="font-heading text-2xl
                                font-extrabold text-emerald">
                                {count}/4
                            </span>

                        </div>

                        <div
                            role="progressbar"
                            aria-label="Daily reading completion"
                            aria-valuenow={count}
                            aria-valuemin={0}
                            aria-valuemax={4}
                            className="mt-5 h-3 overflow-hidden
                            rounded-full bg-[#E5EEE8]"
                        >
                            <div
                                style={{ width: `${percentage}%` }}
                                className="h-full rounded-full
                                bg-emerald transition-all duration-500"
                            />
                        </div>

                        <div className="mt-4 flex items-center
                            gap-2 text-sm text-gray-500">

                            {count === 4 && (
                                <CheckCircle2
                                    size={18}
                                    className="text-emerald"
                                />
                            )}

                            {count === 4
                                ? "All four daily readings recorded."
                                : count === 0
                                    ? "No readings recorded for this date."
                                    : `${4 - count} recording slots remaining.`}

                        </div>

                    </section>
                </>
            )}

            {form && (
                <ReadingForm
                    reading={form.reading}
                    initialSlot={form.slot}
                    selectedDate={date}
                    onClose={() => setForm(null)}
                    onSuccess={handleSuccess}
                />
            )}

            {deleteTarget && (
                <ConfirmModal
                    loading={deleting}
                    error={deleteError}
                    onClose={() => setDeleteTarget(null)}
                    onConfirm={handleDelete}
                />
            )}

        </DashboardLayout>
    );
}