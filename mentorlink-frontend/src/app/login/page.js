
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Mail, Lock, ArrowRight } from "lucide-react";

import { login, saveAuthData } from "@/services/authService";

export default function LoginPage() {
    const router = useRouter();

    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));

        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!formData.email.trim() || !formData.password) {
            setError("Please enter your email and password.");
            return;
        }

        try {
            setLoading(true);

            const authData = await login({
                email: formData.email.trim(),
                password: formData.password,
            });

            const routes = {
                STUDENT: "/student/dashboard",
                MENTOR: "/mentor/dashboard",
                ADMIN: "/admin/dashboard",
            };

            const destination = routes[authData.accountType];

            if (!destination) {
                setError("Unsupported account type.");
                return;
            }

            saveAuthData(authData);
            router.push(destination);

        } catch (error) {
            setError(
                error.response?.data?.message ||
                error.response?.data?.error ||
                "Invalid email or password. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12">

            <div className="w-full max-w-md">

                {/* Logo */}
                <div className="text-center mb-8">
                    <Link href="/" className="text-4xl font-bold text-indigo-600">
                        Mentor<span className="text-slate-1200">Link</span>
                    </Link>

                    <h1 className="text-2xl font-bold text-slate-900 mt-6">
                        Welcome Back
                    </h1>

                    <p className="text-slate-500 mt-2">
                        Sign in to continue your mentoring journey.
                    </p>
                </div>

                
                <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-8">

                    <form onSubmit={handleSubmit} className="space-y-6">

                        
                        {error && (
                            <div
                                role="alert"
                                className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm"
                            >
                                {error}
                            </div>
                        )}

                        
                        <div>
                            <label
                                htmlFor="email"
                                className="block text-sm font-semibold text-slate-700 mb-2"
                            >
                                Email Address
                            </label>

                            <div className="relative">
                                <Mail
                                    size={19}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    id="email"
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="Enter your email"
                                    required
                                    autoComplete="email"
                                    className="w-full pl-12 pr-4 py-3 border border-slate-200 rounded-xl text-black placeholder:text-gray outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                                />
                            </div>
                        </div>

                        
                        <div>
                            <label
                                htmlFor="password"
                                className="block text-sm font-semibold text-slate-700 mb-2"
                            >
                                Password
                            </label>

                            <div className="relative">
                                <Lock
                                    size={19}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Enter your password"
                                    required
                                    autoComplete="current-password"
                                    className="w-full pl-12 pr-12 py-3 border border-slate-200 rounded-xl text-black placeholder:text-gray outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600"
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? (
                                        <EyeOff size={19} />
                                    ) : (
                                        <Eye size={19} />
                                    )}
                                </button>
                            </div>
                        </div>

                        
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 transition"
                        >
                            {loading ? "Signing in..." : "Sign In"}

                            {!loading && <ArrowRight size={19} />}
                        </button>

                    </form>

                    
                    <div className="mt-7 text-center text-sm text-slate-600">
                        Don&apos;t have an account?{" "}
                        <Link
                            href="/register/student"
                            className="font-semibold text-indigo-600 hover:text-indigo-700"
                        >
                            Create an account
                        </Link>
                    </div>

                </div>

                <p className="text-center text-xs text-slate-400 mt-6">
                    © 2026 MentorLink. All rights reserved.
                </p>

            </div>
        </main>
    );
}
