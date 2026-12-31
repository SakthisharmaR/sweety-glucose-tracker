import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from "recharts";

import { Activity } from "lucide-react";

const labels = {
    morning: "Fasting",
    after_breakfast: "Breakfast",
    after_lunch: "Lunch",
    after_dinner: "Dinner"
};

export default function GlucoseChart({ readings = [] }) {
    const data = readings.map((reading) => ({
        slot: labels[reading.slot],
        glucose: reading.value
    }));

    return (
        <section className="rounded-[28px] border
            border-[#E6EBE3] bg-white p-6 shadow-sm">

            <h2 className="text-xl font-bold text-forest">
                Glucose trends
            </h2>

            <p className="mt-1 text-sm text-gray-500">
                Your readings throughout the selected day
            </p>

            {data.length === 0 ? (
                <div className="flex h-[280px] flex-col
                    items-center justify-center text-gray-500">

                    <Activity size={40} className="mb-4 text-emerald" />

                    <p className="font-semibold">
                        No glucose readings yet
                    </p>

                    <p className="mt-1 text-sm">
                        Add a reading to see your chart.
                    </p>
                </div>
            ) : (
                <div className="mt-8 h-[280px] min-w-0">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={data}>
                            <defs>
                                <linearGradient
                                    id="glucoseGradient"
                                    x1="0" y1="0"
                                    x2="0" y2="1"
                                >
                                    <stop offset="5%"
                                        stopColor="#23856D"
                                        stopOpacity={0.28} />

                                    <stop offset="95%"
                                        stopColor="#23856D"
                                        stopOpacity={0.02} />
                                </linearGradient>
                            </defs>

                            <CartesianGrid
                                strokeDasharray="4 4"
                                vertical={false}
                                stroke="#E6EBE3"
                            />

                            <XAxis
                                dataKey="slot"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fontSize: 12 }}
                            />

                            <YAxis
                                domain={[0, "auto"]}
                                axisLine={false}
                                tickLine={false}
                                tick={{ fontSize: 12 }}
                            />

                            <Tooltip
                                formatter={(value) => [
                                    `${value} mg/dL`,
                                    "Glucose"
                                ]}
                                contentStyle={{
                                    borderRadius: "16px",
                                    border: "1px solid #DDE5DD"
                                }}
                            />

                            <Area
                                type="linear"
                                dataKey="glucose"
                                stroke="#23856D"
                                strokeWidth={3}
                                fill="url(#glucoseGradient)"
                                dot={{
                                    r: 5,
                                    fill: "#23856D",
                                    stroke: "#FFFFFF",
                                    strokeWidth: 2
                                }}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            )}
        </section>
    );
}