import { motion } from "motion/react";

export default function StatCard({
    title,
    value,
    unit,
    icon: Icon,
    color = "#DDF4E7"
}) {
    return (
        <motion.article
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-[24px] border border-[#E6EBE3]
            bg-white p-5 shadow-sm transition-shadow
            hover:shadow-md"
        >
            <div
                style={{ backgroundColor: color }}
                className="mb-5 flex h-12 w-12 items-center
                justify-center rounded-2xl text-forest"
            >
                <Icon size={23} strokeWidth={1.8} />
            </div>

            <p className="text-sm font-medium text-gray-500">
                {title}
            </p>

            <div className="mt-2 flex flex-wrap
                items-baseline gap-2">

                <h3 className="text-3xl font-extrabold
                    tracking-tight text-forest">
                    {value ?? "—"}
                </h3>

                <span className="text-xs text-gray-500">
                    {unit}
                </span>
            </div>
        </motion.article>
    );
}