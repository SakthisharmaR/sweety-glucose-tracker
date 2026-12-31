import { useEffect, useRef, useState } from "react";

import {
    Droplets,
    X,
    LoaderCircle,
    Check
} from "lucide-react";

import {
    SLOTS,
    MIN_GLUCOSE,
    MAX_GLUCOSE
} from "../utils/constants";

import { getToday } from "../utils/dateUtils";
import api from "../services/api";

export default function ReadingForm({
    reading,
    selectedDate,
    initialSlot,
    onClose,
    onSuccess
}) {
    const dialogRef = useRef(null);

    const [date, setDate] = useState(
        reading?.reading_date || selectedDate
    );

    const [slot, setSlot] = useState(
        reading?.slot || initialSlot || ""
    );

    const [value, setValue] = useState(
        reading?.value?.toString() || ""
    );

    const [occupiedSlots, setOccupiedSlots] = useState([]);
    const [checking, setChecking] = useState(true);
    const [availabilityError, setAvailabilityError] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const isEditing = Boolean(reading);

    useEffect(() => {
        const dialog = dialogRef.current;

        if (dialog && !dialog.open) {
            dialog.showModal();
        }

        return () => {
            if (dialog?.open) dialog.close();
        };
    }, []);

    useEffect(() => {
        const controller = new AbortController();

        async function checkSlots() {
            setChecking(true);
            setAvailabilityError("");

            try {
                const response = await api.get("/readings", {
                    params: { date },
                    signal: controller.signal
                });

                if (!controller.signal.aborted) {
                    const occupied = response.data.readings
                        .filter((item) => item.id !== reading?.id)
                        .map((item) => item.slot);

                    setOccupiedSlots(occupied);

                    setSlot((current) =>
                        occupied.includes(current) ? "" : current
                    );
                }

            } catch (err) {
                if (!controller.signal.aborted) {
                    setAvailabilityError(
                        err.response?.data?.message ||
                        "Unable to check available slots."
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setChecking(false);
                }
            }
        }

        checkSlots();

        return () => controller.abort();

    }, [date, reading?.id]);

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        if (!date || date > getToday()) {
            setError("Please select a valid date. Future dates are not allowed.");
            return;
        }

        if (!slot || occupiedSlots.includes(slot)) {
            setError("Please select an available time slot.");
            return;
        }

        if (!value.trim()) {
            setError("Please enter a glucose value.");
            return;
        }

        const glucose = Number(value);

        if (
            !/^\d+$/.test(value.trim()) ||
            !Number.isInteger(glucose) ||
            glucose < MIN_GLUCOSE ||
            glucose > MAX_GLUCOSE
        ) {
            setError("Glucose must be a whole number between 40 and 600 mg/dL.");
            return;
        }

        setLoading(true);

        try {
            const payload = {
                reading_date: date,
                slot,
                value: glucose
            };

            if (isEditing) {
                await api.put(`/readings/${reading.id}`, payload);
            } else {
                await api.post("/readings", payload);
            }

            onSuccess(date, isEditing);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save reading. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="reading-form-title"
            onCancel={(event) => {
                event.preventDefault();
                if (!loading) onClose();
            }}
            className="sweety-dialog"
        >
            <div className="p-6 sm:p-8">

                <div className="flex items-center justify-between">

                    <div className="rounded-2xl bg-mint
                        p-4 text-emerald">
                        <Droplets size={27} />
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        aria-label="Close reading form"
                        className="rounded-xl p-2 text-gray-500
                        hover:bg-ivory"
                    >
                        <X size={23} />
                    </button>

                </div>

                <h2
                    id="reading-form-title"
                    className="mt-5 text-2xl font-extrabold
                    text-forest"
                >
                    {isEditing
                        ? "Edit glucose reading"
                        : "Add glucose reading"}
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                    Record your measurement for the selected day.
                </p>

                <form
                    onSubmit={handleSubmit}
                    className="mt-6 space-y-5"
                >
                    {(error || availabilityError) && (
                        <div role="alert" className="rounded-xl
                            bg-red-50 p-4 text-sm text-red-700">
                            {error || availabilityError}
                        </div>
                    )}

                    <div>
                        <label
                            htmlFor="reading-date"
                            className="form-label"
                        >
                            Reading date
                        </label>

                        <input
                            id="reading-date"
                            type="date"
                            value={date}
                            max={getToday()}
                            disabled={loading}
                            onChange={(event) => {
                                if (event.target.value) {
                                    setDate(event.target.value);
                                    setChecking(true);
                                    setError("");
                                }
                            }}
                            className="reading-input"
                            required
                        />
                    </div>

                    <fieldset disabled={checking || loading ||
                        Boolean(availabilityError)}>

                        <legend className="form-label">
                            Select time slot
                        </legend>

                        {checking && (
                            <p className="mb-3 text-xs text-gray-500">
                                Checking available slots...
                            </p>
                        )}

                        <div className="grid grid-cols-2 gap-3">

                            {SLOTS.map((item) => {
                                const Icon = item.icon;

                                const occupied =
                                    occupiedSlots.includes(item.key);

                                const selected = slot === item.key;

                                return (
                                    <button
                                        key={item.key}
                                        type="button"
                                        disabled={occupied}
                                        aria-pressed={selected}
                                        onClick={() => {
                                            setSlot(item.key);
                                            setError("");
                                        }}
                                        className={`rounded-2xl border
                                            p-4 text-left transition-all ${
                                                selected
                                                    ? "border-emerald bg-mint"
                                                    : "border-[#E3E9E1] bg-ivory"
                                            } ${
                                                occupied
                                                    ? "opacity-45"
                                                    : "hover:border-emerald"
                                            }`}
                                    >
                                        <div className="flex
                                            justify-between text-emerald">

                                            <Icon size={22} />

                                            {selected && (
                                                <Check size={18} />
                                            )}

                                        </div>

                                        <p className="mt-3 text-sm
                                            font-semibold text-forest">
                                            {item.label}
                                        </p>

                                        {occupied && (
                                            <p className="mt-1 text-xs
                                                text-gray-500">
                                                Already recorded
                                            </p>
                                        )}

                                    </button>
                                );
                            })}

                        </div>

                    </fieldset>

                    {!checking && occupiedSlots.length === 4 && (
                        <p className="rounded-xl bg-mint
                            p-3 text-sm text-forest">
                            All four slots are already recorded
                            for this date.
                        </p>
                    )}

                    <div>
                        <label
                            htmlFor="glucose-value"
                            className="form-label"
                        >
                            Glucose value
                        </label>

                        <div className="input-wrapper">

                            <input
                                id="glucose-value"
                                type="text"
                                inputMode="numeric"
                                value={value}
                                placeholder="e.g. 95"
                                disabled={loading}
                                onChange={(event) =>
                                    setValue(event.target.value)}
                                required
                            />

                            <span className="shrink-0 text-sm">
                                mg/dL
                            </span>

                        </div>

                        <p className="mt-2 text-xs text-gray-500">
                            Enter a whole number between 40 and 600.
                        </p>
                    </div>

                    <button
                        type="submit"
                        disabled={
                            loading ||
                            checking ||
                            !slot ||
                            Boolean(availabilityError)
                        }
                        className="primary-button"
                    >
                        {loading ? (
                            <>
                                <LoaderCircle
                                    size={20}
                                    className="animate-spin"
                                />
                                Saving...
                            </>
                        ) : (
                            isEditing
                                ? "Update reading"
                                : "Save reading"
                        )}
                    </button>

                </form>
            </div>
        </dialog>
    );
}