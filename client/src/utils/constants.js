import {
    Sunrise,
    Coffee,
    Sun,
    Moon
} from "lucide-react";

export const SLOTS = [
    {
        key: "morning",
        label: "Morning (fasting)",
        icon: Sunrise,
        color: "#DDF4E7"
    },
    {
        key: "after_breakfast",
        label: "After breakfast",
        icon: Coffee,
        color: "#FBE4D6"
    },
    {
        key: "after_lunch",
        label: "After lunch",
        icon: Sun,
        color: "#F3EBCF"
    },
    {
        key: "after_dinner",
        label: "After dinner",
        icon: Moon,
        color: "#E4E8F3"
    }
];

export const MIN_GLUCOSE = 40;
export const MAX_GLUCOSE = 600;