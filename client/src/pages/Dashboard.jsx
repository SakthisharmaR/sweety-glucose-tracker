import { HeartPulse, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    function handleLogout() {
        logout();
        navigate("/login", { replace: true });
    }

    return (
        <main className="flex min-h-screen items-center
            justify-center bg-ivory p-6">

            <div className="w-full max-w-lg rounded-[32px]
                bg-white p-10 text-center shadow-sm">

                <HeartPulse size={64}
                    className="mx-auto text-emerald" />

                <h1 className="mt-5 text-3xl font-bold text-forest">
                    Welcome, {user.name}!
                </h1>

                <p className="mt-3 text-gray-500">
                    You have successfully signed in to Sweety.
                </p>

                <button onClick={handleLogout}
                    className="primary-button mt-8">
                    <LogOut size={18} />
                    Sign out
                </button>
            </div>
        </main>
    );
}