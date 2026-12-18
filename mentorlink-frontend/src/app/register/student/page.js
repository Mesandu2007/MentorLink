
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
    User,
    Mail,
    Phone,
    Lock,
    Eye,
    EyeOff,
    ArrowRight
} from "lucide-react";

import { registerStudent, saveAuthData } from "@/services/authService";

export default function StudentRegistrationPage() {
    const router = useRouter();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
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

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        if (formData.password.length < 8 || formData.password.length > 72) {
            setError("Password must contain between 8 and 72 characters.");
            return;
        }

        try {
            setLoading(true);

            const studentData = {
                name: formData.name.trim(),
                email: formData.email.trim(),
                password: formData.password,
                phone: formData.phone.trim() || null,
            };

            const authData = await registerStudent(studentData);

            saveAuthData(authData);

            router.push("/student/dashboard");

        } catch (error) {
            setError(
                error.response?.data?.message ||
                error.response?.data?.error ||
                "Registration failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12">

            <div className="w-full max-w-lg">

                {/* Logo and Heading */}
                <div className="text-center mb-8">
                    <Link href="/" className="text-4xl font-bold text-indigo-600">
                        Mentor<span className="text-slate-1200">Link</span>
                    </Link>

                    <h1 className="text-2xl font-bold text-slate-900 mt-6">
                        Create Your Student Account
                    </h1>

                    <p className="text-slate-500 mt-2">
                        Start learning and connect with experienced mentors.
                    </p>
                </div>

                {/* Registration Card */}
                <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-8">

                    <form onSubmit={handleSubmit} className="space-y-5">

                        {/* Error Message */}
                        {error && (
                            <div
                                role="alert"
                                className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm"
                            >
                                {error}
                            </div>
                        )}

                        {/* Full Name */}
                        <div>
                            <label
                                htmlFor="name"
                                className="block text-sm font-semibold text-slate-700 mb-2"
                            >
                                Full Name
                            </label>

                            <div className="relative">
                                <User
                                    size={19}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    id="name"
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Enter your full name"
                                    maxLength={100}
                                    required
                                    autoComplete="name"
                                    className="w-full pl-12 pr-4 py-3 border border-slate-200 rounded-xl text-black placeholder:text-gray outline-none focus:ring-2 focus:ring-indigo-500 transition"
                                />
                            </div>
                        </div>

                        {/* Email */}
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
                                    maxLength={150}
                                    required
                                    autoComplete="email"
                                    className="w-full pl-12 pr-4 py-3 border border-slate-200 rounded-xl text-black placeholder:text-gray outline-none focus:ring-2 focus:ring-indigo-500 transition"
                                />
                            </div>
                        </div>

                        {/* Phone */}
                        <div>
                            <label
                                htmlFor="phone"
                                className="block text-sm font-semibold text-slate-700 mb-2"
                            >
                                Phone Number
                                <span className="text-slate-400 font-normal ml-1">
                                    (Optional)
                                </span>
                            </label>

                            <div className="relative">
                                <Phone
                                    size={19}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    id="phone"
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    placeholder="Enter your phone number"
                                    maxLength={20}
                                    autoComplete="tel"
                                    className="w-full pl-12 pr-4 py-3 border border-slate-200 rounded-xl text-black placeholder:text-gray outline-none focus:ring-2 focus:ring-indigo-500 transition"
                                />
                            </div>
                        </div>

                        {/* Password */}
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
                                    placeholder="Create a password"
                                    minLength={8}
                                    maxLength={72}
                                    required
                                    autoComplete="new-password"
                                    className="w-full pl-12 pr-12 py-3 border border-slate-200 rounded-xl text-black placeholder:text-gray outline-none focus:ring-2 focus:ring-indigo-500 transition"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600"
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                                </button>
                            </div>

                            <p className="text-xs text-slate-400 mt-2">
                                Password must be between 8 and 72 characters.
                            </p>
                        </div>

                        {/* Confirm Password */}
                        <div>
                            <label
                                htmlFor="confirmPassword"
                                className="block text-sm font-semibold text-slate-700 mb-2"
                            >
                                Confirm Password
                            </label>

                            <div className="relative">
                                <Lock
                                    size={19}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    id="confirmPassword"
                                    type={showConfirmPassword ? "text" : "password"}
                                    name="confirmPassword"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    placeholder="Confirm your password"
                                    required
                                    autoComplete="new-password"
                                    className="w-full pl-12 pr-12 py-3 border border-slate-200 rounded-xl text-black placeholder:text-gray outline-none focus:ring-2 focus:ring-indigo-500 transition"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600"
                                    aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                                >
                                    {showConfirmPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                                </button>
                            </div>
                        </div>

                        {/* Register Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 transition shadow-md shadow-indigo-200"
                        >
                            {loading ? "Creating Account..." : "Create Account"}

                            {!loading && <ArrowRight size={19} />}
                        </button>

                    </form>

                    {/* Login Link */}
                    <div className="mt-7 text-center text-sm text-slate-600">
                        Already have an account?{" "}
                        <Link
                            href="/login"
                            className="font-semibold text-indigo-600 hover:text-indigo-700"
                        >
                            Sign In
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
