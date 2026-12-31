import {
    HeartPulse,
    LayoutDashboard,
    NotebookPen,
    ChartNoAxesCombined,
    LogOut
} from "lucide-react";

import { NavLink, useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { useAuth } from "../context/AuthContext";

export default function DashboardLayout({ children }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const mobileLinks = [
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

    return (
        <div className="min-h-screen bg-ivory">
            <Sidebar />

            <div className="lg:ml-64">
                <header className="flex items-center
                    justify-between border-b border-[#E3E9E1]
                    px-5 py-5 lg:px-10">

                    <div className="flex items-center gap-2
                        text-forest lg:hidden">
                        <HeartPulse size={28} />

                        <span className="font-heading text-2xl
                            font-extrabold">
                            sweety.
                        </span>
                    </div>

                    <div className="hidden lg:block">
                        <p className="text-sm font-semibold text-forest">
                            Your wellness workspace
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                            Personal glucose monitoring
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <span className="hidden sm:block
                            text-sm font-medium">
                            {user?.name}
                        </span>

                        <div className="flex h-10 w-10 items-center
                            justify-center rounded-full bg-mint
                            font-bold text-forest">
                            {user?.name?.charAt(0).toUpperCase()}
                        </div>
                    </div>
                </header>

                <main className="mx-auto max-w-[1600px]
                    px-5 py-6 pb-28 lg:px-10 lg:py-8">
                    {children}
                </main>
            </div>

            <nav className="fixed bottom-0 left-0 right-0 z-40
                grid grid-cols-4 border-t border-gray-200
                bg-white p-2 lg:hidden">

                {mobileLinks.map(({ name, path, icon: Icon }) => (
                    <NavLink
                        key={path}
                        to={path}
                        className={({ isActive }) =>
                            `flex flex-col items-center gap-1
                            rounded-xl p-3 text-[11px] ${
                                isActive
                                    ? "bg-mint text-forest"
                                    : "text-gray-500"
                            }`
                        }
                    >
                        <Icon size={21} />
                        {name}
                    </NavLink>
                ))}

                <button
                    onClick={() => {
                        logout();
                        navigate("/login", { replace: true });
                    }}
                    className="flex flex-col items-center
                    gap-1 p-3 text-[11px] text-gray-500"
                >
                    <LogOut size={21} />
                    Logout
                </button>
            </nav>
        </div>
    );
}