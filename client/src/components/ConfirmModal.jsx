import { useEffect, useRef } from "react";

import {
    Trash2,
    LoaderCircle
} from "lucide-react";

export default function ConfirmModal({
    onClose,
    onConfirm,
    loading,
    error
}) {
    const dialogRef = useRef(null);

    useEffect(() => {
        const dialog = dialogRef.current;

        if (dialog && !dialog.open) {
            dialog.showModal();
        }

        return () => {
            if (dialog?.open) dialog.close();
        };
    }, []);

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="delete-title"
            onCancel={(event) => {
                event.preventDefault();
                if (!loading) onClose();
            }}
            className="sweety-dialog max-w-md"
        >
            <div className="p-8 text-center">

                <div className="mx-auto flex h-16 w-16
                    items-center justify-center rounded-full
                    bg-red-50 text-red-500">

                    <Trash2 size={28} />

                </div>

                <h2
                    id="delete-title"
                    className="mt-5 text-2xl font-bold text-forest"
                >
                    Delete reading?
                </h2>

                <p className="mt-3 text-sm leading-relaxed
                    text-gray-500">
                    This glucose reading will be permanently
                    removed. This action cannot be undone.
                </p>

                {error && (
                    <p role="alert" className="mt-4 rounded-xl
                        bg-red-50 p-3 text-sm text-red-700">
                        {error}
                    </p>
                )}

                <div className="mt-7 grid grid-cols-2 gap-3">

                    <button
                        onClick={onClose}
                        disabled={loading}
                        autoFocus
                        className="rounded-xl border
                        border-[#DDE5DD] px-4 py-3
                        font-semibold text-forest hover:bg-ivory"
                    >
                        Cancel
                    </button>

                    <button
                        onClick={onConfirm}
                        disabled={loading}
                        className="flex items-center justify-center
                        gap-2 rounded-xl bg-red-600 px-4 py-3
                        font-semibold text-white hover:bg-red-700
                        disabled:opacity-60"
                    >
                        {loading ? (
                            <LoaderCircle
                                size={19}
                                className="animate-spin"
                            />
                        ) : (
                            "Delete"
                        )}
                    </button>

                </div>
            </div>
        </dialog>
    );
}