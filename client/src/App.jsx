import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import { Toaster } from "react-hot-toast";
import Readings from "./pages/Readings";
import {
    AuthProvider,
    useAuth
} from "./context/AuthContext";

import ProtectedRoute from "./components/ProtectedRoute";
import Reports from "./pages/Reports";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";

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

                <Routes>
                    <Route path="/" element={
                        <Navigate to="/login" replace />
                    } />

                    <Route path="/login" element={
                        <GuestRoute>
                            <Login />
                        </GuestRoute>
                    } />

                    <Route path="/register" element={
                        <GuestRoute>
                            <Register />
                        </GuestRoute>
                    } />

                    <Route path="/dashboard" element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    } />
                    <Route path="/readings" element={
    <ProtectedRoute>
        <Readings />
    </ProtectedRoute>
} />
<Route path="/reports" element={
    <ProtectedRoute>
        <Reports />
    </ProtectedRoute>
} />
                    <Route path="*" element={
                        <Navigate to="/" replace />
                    } />
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}