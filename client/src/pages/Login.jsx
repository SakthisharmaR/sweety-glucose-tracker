import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    Mail,
    LockKeyhole,
    Eye,
    EyeOff,
    ArrowRight,
    LoaderCircle
} from "lucide-react";

import toast from "react-hot-toast";

import AuthLayout from "../components/AuthLayout";
import { useAuth } from "../context/AuthContext";

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (event) => {
        event.preventDefault();

        setLoading(true);
        setError("");

        try {
            const user = await login(email, password);

            toast.success(`Welcome back, ${user.name}!`);

            navigate("/dashboard", { replace: true });

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to sign in. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout>
            <p className="text-xs font-bold tracking-[0.2em]
                text-emerald">
                WELCOME BACK
            </p>

            <h1 className="mt-3 text-4xl font-extrabold
                tracking-tight text-forest">
                Hello again.
            </h1>

            <p className="mt-3 text-gray-500">
                Sign in to your personal wellness space.
            </p>

            <form onSubmit={handleSubmit}
                className="mt-9 space-y-5">

                {error && (
                    <div role="alert" className="rounded-xl
                        bg-red-50 p-4 text-sm text-red-700">
                        {error}
                    </div>
                )}

                <div>
                    <label htmlFor="email" className="form-label">
                        Email address
                    </label>

                    <div className="input-wrapper">
                        <Mail size={19} />

                        <input
                            id="email"
                            type="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="email"
                            required
                        />
                    </div>
                </div>

                <div>
                    <label htmlFor="password"
                        className="form-label">
                        Password
                    </label>

                    <div className="input-wrapper">
                        <LockKeyhole size={19} />

                        <input
                            id="password"
                            type={showPassword ? "text" : "password"}
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="current-password"
                            required
                        />

                        <button
                            type="button"
                            aria-label={showPassword
                                ? "Hide password"
                                : "Show password"}
                            onClick={() => setShowPassword(!showPassword)}
                        >
                            {showPassword
                                ? <EyeOff size={19} />
                                : <Eye size={19} />}
                        </button>
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="primary-button"
                >
                    {loading ? (
                        <>
                            <LoaderCircle
                                className="animate-spin" size={20} />
                            Signing in...
                        </>
                    ) : (
                        <>
                            Sign in
                            <ArrowRight size={20} />
                        </>
                    )}
                </button>
            </form>

            <p className="mt-8 text-center text-sm text-gray-500">
                New to Sweety?{" "}

                <Link to="/register"
                    className="font-bold text-emerald hover:underline">
                    Create an account
                </Link>
            </p>
        </AuthLayout>
    );
}