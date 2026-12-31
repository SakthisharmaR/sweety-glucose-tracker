import {
    HeartPulse,
    LayoutDashboard,
    NotebookPen,
    ChartNoAxesCombined,
    LogOut
} from "lucide-react";

import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const links = [
    {
        name: "Overview",
        path: "/dashboard",
        icon: LayoutDashboard
    },
    {
        name: "Readings",
        path: "/readings",
        icon: NotebookPen
    },
    {
        name: "Reports",
        path: "/reports",
        icon: ChartNoAxesCombined
    }
];

export default function Sidebar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    function handleLogout() {
        logout();
        navigate("/login", { replace: true });
    }

    return (
        <aside className="hidden lg:flex fixed left-0 top-0
            h-screen w-64 flex-col bg-forest p-6 text-white">

            <div className="flex items-center gap-3 px-2 py-4">
                <HeartPulse size={32} className="text-mint" />

                <span className="font-heading text-3xl
                    font-extrabold tracking-tight">
                    sweety.
                </span>
            </div>

            <p className="mb-3 mt-12 px-3 text-[11px]
                font-semibold tracking-[0.2em] text-white/50">
                WORKSPACE
            </p>

            <nav className="space-y-2">
                {links.map(({ name, path, icon: Icon }) => (
                    <NavLink
                        key={path}
                        to={path}
                        className={({ isActive }) =>
                            `flex items-center gap-3 rounded-xl
                            px-4 py-3.5 text-sm font-medium
                            transition-colors ${
                                isActive
                                    ? "bg-mint text-forest"
                                    : "text-white/70 hover:bg-white/10"
                            }`
                        }
                    >
                        <Icon size={20} />
                        {name}
                    </NavLink>
                ))}
            </nav>

            <div className="mt-auto">
                <div className="mb-6 rounded-2xl bg-white/5
                    border border-white/10 p-5">

                    <HeartPulse className="mb-3 text-mint" />

                    <p className="font-heading font-bold">
                        Every reading matters.
                    </p>

                    <p className="mt-2 text-xs leading-relaxed
                        text-white/60">
                        Build a mindful routine, one day at a time.
                    </p>
                </div>

                <div className="flex items-center gap-3
                    border-t border-white/10 pt-5">

                    <div className="flex h-10 w-10 shrink-0
                        items-center justify-center rounded-full
                        bg-mint font-bold text-forest">
                        {user?.name?.charAt(0).toUpperCase()}
                    </div>

                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">
                            {user?.name}
                        </p>

                        <p className="text-xs text-white/50">
                            Personal account
                        </p>
                    </div>

                    <button
                        onClick={handleLogout}
                        aria-label="Sign out"
                        title="Sign out"
                        className="text-white/60 hover:text-white"
                    >
                        <LogOut size={19} />
                    </button>
                </div>
            </div>
        </aside>
    );
}