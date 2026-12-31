import { motion } from "motion/react";
import {
    HeartPulse,
    ShieldCheck,
    Activity,
    Droplets
} from "lucide-react";

export default function AuthLayout({ children }) {
    return (
        <main className="min-h-screen bg-ivory p-4 lg:p-6">
            <div className="mx-auto grid min-h-[calc(100vh-48px)]
                max-w-[1600px] lg:grid-cols-2 gap-6">

                <motion.section
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="relative hidden lg:flex flex-col
                    justify-between overflow-hidden rounded-[32px]
                    bg-forest p-12 text-white"
                >
                    <div className="absolute -right-32 -top-32
                        h-96 w-96 rounded-full bg-white/5" />

                    <div className="absolute -bottom-40 -left-40
                        h-[500px] w-[500px] rounded-full
                        border border-white/10" />

                    <div className="relative flex items-center gap-3">
                        <div className="rounded-2xl bg-white/10 p-3">
                            <HeartPulse size={30} />
                        </div>

                        <span className="font-heading text-3xl
                            font-extrabold tracking-tight">
                            sweety.
                        </span>
                    </div>

                    <div className="relative">
                        <p className="mb-5 text-xs font-semibold
                            tracking-[0.25em] text-mint">
                            A LITTLE CARE, EVERY DAY
                        </p>

                        <h1 className="max-w-lg text-5xl xl:text-6xl
                            font-bold leading-[1.15]">
                            Better health begins
                            <span className="text-[#A9DFC1]">
                                {" "}with you.
                            </span>
                        </h1>

                        <p className="mt-6 max-w-md text-lg
                            leading-relaxed text-white/65">
                            Understand your glucose. Build healthier
                            habits. One reading at a time.
                        </p>

                        <div className="relative mx-auto my-10 flex
                            h-52 w-52 items-center justify-center
                            rounded-full border border-white/15">

                            <div className="flex h-40 w-40
                                items-center justify-center rounded-full
                                bg-white/10">

                                <div className="rounded-full
                                    bg-mint p-8 text-forest">
                                    <HeartPulse size={64}
                                        strokeWidth={1.5} />
                                </div>
                            </div>

                            <div className="absolute -right-3 top-5
                                rounded-2xl bg-mint p-4 text-forest">
                                <Activity size={24} />
                            </div>

                            <div className="absolute -left-3 bottom-5
                                rounded-2xl bg-peach p-4 text-forest">
                                <Droplets size={24} />
                            </div>
                        </div>
                    </div>

                    <div className="relative flex items-center gap-3
                        rounded-2xl border border-white/10
                        bg-white/5 p-5">

                        <ShieldCheck className="text-mint" />

                        <div>
                            <p className="font-semibold">
                                Your daily wellness companion
                            </p>

                            <p className="text-sm text-white/60">
                                Personal. Simple. Mindful.
                            </p>
                        </div>
                    </div>
                </motion.section>

                <section className="flex flex-col items-center
                    justify-center px-4 py-10">

                    <div className="mb-10 flex items-center gap-2
                        text-forest lg:hidden">
                        <HeartPulse size={32} />

                        <span className="font-heading text-3xl
                            font-extrabold">
                            sweety.
                        </span>
                    </div>

                    <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="w-full max-w-md"
                    >
                        {children}
                    </motion.div>

                    <p className="mt-12 text-xs text-gray-500">
                        Sweety · Your personal glucose tracker
                    </p>
                </section>
            </div>
        </main>
    );
}