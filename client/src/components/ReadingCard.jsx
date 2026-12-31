
import { motion } from "motion/react";
import {
    Pencil,
    Trash2,
    Plus,
    CheckCircle2
} from "lucide-react";

export default function ReadingCard({
    slot,
    reading,
    onAdd,
    onEdit,
    onDelete
}) {
    const Icon = slot.icon;

    return (
        <motion.article
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-[28px] border border-[#E6EBE3]
            bg-white p-6 shadow-sm transition-shadow
            hover:shadow-md"
        >
            <div className="flex items-center justify-between">
                <div
                    style={{ backgroundColor: slot.color }}
                    className="flex h-14 w-14 items-center
                    justify-center rounded-2xl text-forest"
                >
                    <Icon size={27} strokeWidth={1.8} />
                </div>

                {reading && (
                    <div className="flex gap-2">
                        <button
                            onClick={() => onEdit(reading)}
                            aria-label={`Edit ${slot.label}`}
                            title="Edit reading"
                            className="rounded-xl bg-ivory p-3
                            text-emerald hover:bg-mint"
                        >
                            <Pencil size={17} />
                        </button>

                        <button
                            onClick={() => onDelete(reading)}
                            aria-label={`Delete ${slot.label}`}
                            title="Delete reading"
                            className="rounded-xl bg-red-50 p-3
                            text-red-500 hover:bg-red-100"
                        >
                            <Trash2 size={17} />
                        </button>
                    </div>
                )}
            </div>

            <h3 className="mt-6 text-base font-semibold text-forest">
                {slot.label}
            </h3>

            {reading ? (
                <>
                    <div className="mt-3 flex items-baseline gap-2">
                        <span className="font-heading text-4xl
                            font-extrabold tracking-tight text-forest">
                            {reading.value}
                        </span>

                        <span className="text-sm text-gray-500">
                            mg/dL
                        </span>
                    </div>

                    <div className="mt-5 flex items-center gap-2
                        text-sm font-medium text-emerald">
                        <CheckCircle2 size={17} />
                        Recorded
                    </div>
                </>
            ) : (
                <>
                    <p className="mt-4 text-sm text-gray-500">
                        No reading recorded for this slot.
                    </p>

                    <button
                        onClick={() => onAdd(slot.key)}
                        className="mt-5 inline-flex items-center
                        gap-2 rounded-xl border border-[#DDE5DD]
                        px-4 py-3 text-sm font-semibold
                        text-emerald hover:bg-mint"
                    >
                        <Plus size={18} />
                        Add reading
                    </button>
                </>
            )}
        </motion.article>
    );
}
