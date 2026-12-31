import { ClipboardList } from "lucide-react";

export default function EmptyState({
    title = "No readings yet",
    message = "Start recording your glucose readings.",
    action,
    actionLabel = "Add reading"
}) {
    return (
        <div className="rounded-[28px] border border-dashed
            border-[#CCDCD0] bg-white p-10 text-center">

            <div className="mx-auto flex h-16 w-16
                items-center justify-center rounded-2xl
                bg-mint text-emerald">

                <ClipboardList size={30} />

            </div>

            <h3 className="mt-5 text-xl font-bold text-forest">
                {title}
            </h3>

            <p className="mt-2 text-sm text-gray-500">
                {message}
            </p>

            {action && (
                <button
                    onClick={action}
                    className="mt-5 rounded-xl bg-forest
                    px-5 py-3 text-sm font-semibold
                    text-white hover:bg-emerald"
                >
                    {actionLabel}
                </button>
            )}

        </div>
    );
}