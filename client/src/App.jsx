
import { lazy, Suspense } from "react";

import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import { Toaster } from "react-hot-toast";
import { Activity } from "lucide-react";

import {
    AuthProvider,
    useAuth
} from "./context/AuthContext";

import ProtectedRoute from "./components/ProtectedRoute";

// Lazy-loaded pages
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Readings = lazy(() => import("./pages/Readings"));
const Reports = lazy(() => import("./pages/Reports"));

// Page loading screen
function PageLoader() {
    return (
        <div
            role="status"
            aria-live="polite"
            className="flex min-h-screen flex-col
            items-center justify-center bg-ivory"
        >
            <div className="flex h-20 w-20 animate-pulse
                items-center justify-center rounded-[26px]
                bg-forest shadow-lg">

                <Activity
                    size={38}
                    strokeWidth={2}
                    className="text-white"
                />

            </div>

            <h1 className="mt-6 text-2xl
                font-extrabold text-forest">
                Sweety
            </h1>

            <p className="mt-2 text-sm text-gray-500">
                Preparing your experience...
            </p>

            <div className="mt-6 h-7 w-7 animate-spin
                rounded-full border-[3px] border-mint
                border-t-emerald"
                aria-hidden="true"
            />
        </div>
    );
}

// Guest-only routes
function GuestRoute({ children }) {
    const { user } = useAuth();

    return user
        ? <Navigate to="/dashboard" replace />
        : children;
}

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>

                <Toaster
                    position="top-right"
                    toastOptions={{
                        style: {
                            borderRadius: "14px",
                            background: "#12372A",
                            color: "#FFFFFF"
                        }
                    }}
                />

                <Suspense fallback={<PageLoader />}>

                    <Routes>

                        <Route
                            path="/"
                            element={
                                <Navigate to="/login" replace />
                            }
                        />

                        <Route
                            path="/login"
                            element={
                                <GuestRoute>
                                    <Login />
                                </GuestRoute>
                            }
                        />

                        <Route
                            path="/register"
                            element={
                                <GuestRoute>
                                    <Register />
                                </GuestRoute>
                            }
                        />

                        <Route
                            path="/dashboard"
                            element={
                                <ProtectedRoute>
                                    <Dashboard />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="/readings"
                            element={
                                <ProtectedRoute>
                                    <Readings />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="/reports"
                            element={
                                <ProtectedRoute>
                                    <Reports />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="*"
                            element={
                                <Navigate to="/" replace />
                            }
                        />

                    </Routes>

                </Suspense>

            </AuthProvider>
        </BrowserRouter>
    );
}
