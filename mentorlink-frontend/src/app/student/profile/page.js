
"use client";

import { useEffect, useState } from "react";
import {
    User,
    Mail,
    Phone,
    ShieldCheck,
    Pencil,
    Save,
    X,
    LoaderCircle,
} from "lucide-react";

import ProtectedRoute from "@/components/ProtectedRoute";
import Loading from "@/components/Loading";
import { getMyProfile, updateMyProfile } from "@/services/studentService";

export default function StudentProfilePage() {
    const [profile, setProfile] = useState(null);
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
    });

    const [isEditing, setIsEditing] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            setIsLoading(true);
            setError("");

            const data = await getMyProfile();

            setProfile(data);
            setFormData({
                name: data.name || "",
                email: data.email || "",
                phone: data.phone || "",
            });
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load your profile. Please try again."
            );
        } finally {
            setIsLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleCancel = () => {
        setFormData({
            name: profile.name || "",
            email: profile.email || "",
            phone: profile.phone || "",
        });

        setIsEditing(false);
        setError("");
        setSuccess("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!formData.name.trim()) {
            setError("Name is required.");
            return;
        }

        if (!formData.email.trim()) {
            setError("Email is required.");
            return;
        }

        if (formData.name.trim().length > 100) {
            setError("Name cannot exceed 100 characters.");
            return;
        }

        if (formData.email.trim().length > 150) {
            setError("Email cannot exceed 150 characters.");
            return;
        }

        if (formData.phone.trim().length > 20) {
            setError("Phone number cannot exceed 20 characters.");
            return;
        }

        try {
            setIsSaving(true);

            const updatedProfile = await updateMyProfile({
                name: formData.name.trim(),
                email: formData.email.trim(),
                phone: formData.phone.trim(),
            });

            setProfile(updatedProfile);
            setFormData({
                name: updatedProfile.name || "",
                email: updatedProfile.email || "",
                phone: updatedProfile.phone || "",
            });

            setIsEditing(false);
            setSuccess("Your profile has been updated successfully.");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update your profile. Please try again."
            );
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return <Loading message="Loading your profile..." />;
    }

    if (!profile) {
        return (
            <ProtectedRoute allowedRole="STUDENT">
                <div className="mx-auto max-w-3xl px-6 py-16 text-center">
                    <p className="text-red-600">{error || "Profile not found."}</p>
                    <button
                        onClick={fetchProfile}
                        className="mt-4 rounded-lg bg-indigo-600 px-5 py-2.5 text-white hover:bg-indigo-700"
                    >
                        Try Again
                    </button>
                </div>
            </ProtectedRoute>
        );
    }

    return (
        <ProtectedRoute allowedRole="STUDENT">
            <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6">
                <div className="mx-auto max-w-4xl">

                    {/* Page heading */}
                    <div className="mb-8">
                        <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
                            Account Settings
                        </p>
                        <h1 className="mt-2 text-3xl font-bold text-gray-900">
                            My Profile
                        </h1>
                        <p className="mt-2 text-gray-500">
                            Manage your personal information and account details.
                        </p>
                    </div>

                    {/* Profile header */}
                    <div className="mb-6 rounded-2xl bg-gradient-to-r from-indigo-700 to-violet-600 p-7 text-white shadow-sm">
                        <div className="flex flex-col items-center gap-5 sm:flex-row">
                            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white/20">
                                <User size={38} />
                            </div>

                            <div className="text-center sm:text-left">
                                <h2 className="text-2xl font-bold">
                                    {profile.name}
                                </h2>
                                <p className="mt-1 text-indigo-100">
                                    Student Account
                                </p>
                                <p className="mt-2 text-sm text-indigo-100">
                                    Account ID: {profile.id}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Profile details */}
                    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
                        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                            <div>
                                <h2 className="text-xl font-bold text-gray-900">
                                    Personal Information
                                </h2>
                                <p className="mt-1 text-sm text-gray-500">
                                    Your registered account information.
                                </p>
                            </div>

                            {!isEditing && (
                                <button
                                    onClick={() => {
                                        setError("");
                                        setSuccess("");
                                        setIsEditing(true);
                                    }}
                                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                                >
                                    <Pencil size={16} />
                                    Edit Profile
                                </button>
                            )}
                        </div>

                        {error && (
                            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="mb-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                                {success}
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>
                            <div className="space-y-6">

                                {/* Name */}
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                                        Full Name
                                    </label>
                                    <div className="relative">
                                        <User
                                            size={18}
                                            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                        />
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            disabled={!isEditing}
                                            maxLength={100}
                                            className="w-full rounded-lg border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:text-gray-600"
                                        />
                                    </div>
                                </div>

                                {/* Email */}
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                                        Email Address
                                    </label>
                                    <div className="relative">
                                        <Mail
                                            size={18}
                                            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                        />
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            disabled={!isEditing}
                                            maxLength={150}
                                            className="w-full rounded-lg border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:text-gray-600"
                                        />
                                    </div>
                                </div>

                                {/* Phone */}
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                                        Phone Number
                                    </label>
                                    <div className="relative">
                                        <Phone
                                            size={18}
                                            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                        />
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            disabled={!isEditing}
                                            maxLength={20}
                                            className="w-full rounded-lg border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:text-gray-600"
                                        />
                                    </div>
                                    <p className="mt-1 text-xs text-gray-400">
                                        Phone number is optional.
                                    </p>
                                </div>

                                {/* Account status */}
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                                        Account Status
                                    </label>
                                    <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
                                        <ShieldCheck
                                            size={20}
                                            className={
                                                profile.active
                                                    ? "text-green-600"
                                                    : "text-red-600"
                                            }
                                        />
                                        <span
                                            className={`text-sm font-semibold ${
                                                profile.active
                                                    ? "text-green-700"
                                                    : "text-red-700"
                                            }`}
                                        >
                                            {profile.active ? "Active" : "Inactive"}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Edit actions */}
                            {isEditing && (
                                <div className="mt-8 flex flex-col-reverse gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:justify-end">
                                    <button
                                        type="button"
                                        onClick={handleCancel}
                                        disabled={isSaving}
                                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                                    >
                                        <X size={17} />
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        disabled={isSaving}
                                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {isSaving ? (
                                            <>
                                                <LoaderCircle
                                                    size={17}
                                                    className="animate-spin"
                                                />
                                                Saving...
                                            </>
                                        ) : (
                                            <>
                                                <Save size={17} />
                                                Save Changes
                                            </>
                                        )}
                                    </button>
                                </div>
                            )}
                        </form>
                    </div>

                    <p className="mt-5 text-center text-xs text-gray-400">
                        Your account information is managed securely by MentorLink.
                    </p>
                </div>
            </main>
        </ProtectedRoute>
    );
}
