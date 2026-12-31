import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    UserRound,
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

export default function Register() {
    const { register } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        if (form.password !== form.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        if (form.password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        setLoading(true);

        try {
            await register(
                form.name,
                form.email,
                form.password
            );

            toast.success("Account created successfully!");

            navigate("/login", { replace: true });

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to create account. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout>
            <p className="text-xs font-bold tracking-[0.2em]
                text-emerald">
                YOUR WELLNESS JOURNEY
            </p>

            <h1 className="mt-3 text-4xl font-extrabold
                tracking-tight text-forest">
                Let's get started.
            </h1>

            <p className="mt-3 text-gray-500">
                A little care today makes a difference tomorrow.
            </p>

            <form onSubmit={handleSubmit}
                className="mt-8 space-y-4">

                {error && (
                    <div role="alert" className="rounded-xl
                        bg-red-50 p-4 text-sm text-red-700">
                        {error}
                    </div>
                )}

                <div>
                    <label htmlFor="name" className="form-label">
                        Full name
                    </label>

                    <div className="input-wrapper">
                        <UserRound size={19} />

                        <input
                            id="name"
                            name="name"
                            placeholder="Enter your name"
                            value={form.name}
                            onChange={handleChange}
                            autoComplete="name"
                            maxLength={100}
                            required
                        />
                    </div>
                </div>

                <div>
                    <label htmlFor="email" className="form-label">
                        Email address
                    </label>

                    <div className="input-wrapper">
                        <Mail size={19} />

                        <input
                            id="email"
                            name="email"
                            type="email"
                            placeholder="you@example.com"
                            value={form.email}
                            onChange={handleChange}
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
                            name="password"
                            type={showPassword ? "text" : "password"}
                            placeholder="Minimum 8 characters"
                            value={form.password}
                            onChange={handleChange}
                            autoComplete="new-password"
                            minLength={8}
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

                <div>
                    <label htmlFor="confirmPassword"
                        className="form-label">
                        Confirm password
                    </label>

                    <div className="input-wrapper">
                        <LockKeyhole size={19} />

                        <input
                            id="confirmPassword"
                            name="confirmPassword"
                            type={showPassword ? "text" : "password"}
                            placeholder="Re-enter your password"
                            value={form.confirmPassword}
                            onChange={handleChange}
                            autoComplete="new-password"
                            required
                        />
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
                            Creating account...
                        </>
                    ) : (
                        <>
                            Create account
                            <ArrowRight size={20} />
                        </>
                    )}
                </button>
            </form>

            <p className="mt-6 text-center text-sm text-gray-500">
                Already have an account?{" "}

                <Link to="/login"
                    className="font-bold text-emerald hover:underline">
                    Sign in
                </Link>
            </p>
        </AuthLayout>
    );
}