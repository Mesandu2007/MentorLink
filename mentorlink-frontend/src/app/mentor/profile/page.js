
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
    getMyMentorProfile,
    updateMyMentorProfile,
    updateMentorProfileImage,
} from "@/services/mentorService";

export default function MentorProfilePage() {
    const router = useRouter();
    const fileInputRef = useRef(null);

    const [profile, setProfile] = useState(null);
    const [form, setForm] = useState({
        name: "",
        email: "",
        phone: "",
        bio: "",
        expertise: "",
        educationQualifications: "",
        workExperience: "",
        experience: "",
        sessionFee: "",
        sessionDuration: "",
        bankName: "",
        accountName: "",
        accountNumber: "",
    });

    const [selectedImage, setSelectedImage] = useState(null);
    const [imagePreview, setImagePreview] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploadingImage, setUploadingImage] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Load mentor profile
    useEffect(() => {
        const token = localStorage.getItem("token");
        const accountType = localStorage.getItem("accountType");

        if (!token || accountType !== "MENTOR") {
            router.replace("/login");
            return;
        }

        const loadProfile = async () => {
            try {
                const data = await getMyMentorProfile();

                setProfile(data);

                setForm({
                    name: data.name || "",
                    email: data.email || "",
                    phone: data.phone || "",
                    bio: data.bio || "",
                    expertise: data.expertise || "",
                    educationQualifications:
                        data.educationQualifications || "",
                    workExperience: data.workExperience || "",
                    experience: data.experience ?? "",
                    sessionFee: data.sessionFee ?? "",
                    sessionDuration: data.sessionDuration ?? "",
                    bankName: data.bankName || "",
                    accountName: data.accountName || "",
                    accountNumber: data.accountNumber || "",
                });

                setImagePreview(data.profileImageUrl || "");
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load your profile."
                );
            } finally {
                setLoading(false);
            }
        };

        loadProfile();
    }, [router]);

    
    useEffect(() => {
        if (!selectedImage) return;

        const objectUrl = URL.createObjectURL(selectedImage);
        setImagePreview(objectUrl);

        return () => URL.revokeObjectURL(objectUrl);
    }, [selectedImage]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!form.name.trim()) {
            setError("Name is required.");
            return;
        }

        if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
            setError("Please enter a valid email address.");
            return;
        }

        if (form.experience !== "" && Number(form.experience) < 0) {
            setError("Experience cannot be negative.");
            return;
        }

        if (form.sessionFee !== "" && Number(form.sessionFee) <= 0) {
            setError("Session fee must be greater than zero.");
            return;
        }

        if (
            form.sessionDuration !== "" &&
            Number(form.sessionDuration) <= 0
        ) {
            setError("Session duration must be greater than zero.");
            return;
        }

        const profileData = {
            name: form.name.trim(),
            email: form.email,
            phone: form.phone,
            bio: form.bio,
            expertise: form.expertise,
            educationQualifications: form.educationQualifications,
            workExperience: form.workExperience,
            experience:
                form.experience === "" ? null : Number(form.experience),
            sessionFee:
                form.sessionFee === "" ? null : Number(form.sessionFee),
            sessionDuration:
                form.sessionDuration === ""
                    ? null
                    : Number(form.sessionDuration),
            bankName: form.bankName,
            accountName: form.accountName,
            accountNumber: form.accountNumber,
        };

        try {
            setSaving(true);

            const updatedProfile =
                await updateMyMentorProfile(profileData);

            setProfile((prev) => ({
                ...prev,
                ...updatedProfile,
            }));

            setForm((prev) => ({
                ...prev,
                name: updatedProfile.name ?? prev.name,
                email: updatedProfile.email ?? prev.email,
                phone: updatedProfile.phone ?? prev.phone,
                bio: updatedProfile.bio ?? prev.bio,
                expertise: updatedProfile.expertise ?? prev.expertise,
                educationQualifications:
                    updatedProfile.educationQualifications ??
                    prev.educationQualifications,
                workExperience:
                    updatedProfile.workExperience ?? prev.workExperience,
                experience: updatedProfile.experience ?? prev.experience,
                sessionFee: updatedProfile.sessionFee ?? prev.sessionFee,
                sessionDuration:
                    updatedProfile.sessionDuration ?? prev.sessionDuration,
            }));

            setSuccess("Your profile has been updated successfully.");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Failed to update your profile."
            );
        } finally {
            setSaving(false);
        }
    };

    
    const handleImageUpload = async () => {
        if (!selectedImage) {
            setError("Please select an image first.");
            return;
        }

        setError("");
        setSuccess("");

        try {
            setUploadingImage(true);

            const updatedProfile =
                await updateMentorProfileImage(selectedImage);

            setProfile((prev) => ({
                ...prev,
                ...updatedProfile,
            }));

            setImagePreview(updatedProfile.profileImageUrl || "");
            setSelectedImage(null);

            setSuccess("Profile picture updated successfully.");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Failed to upload profile picture."
            );
        } finally {
            setUploadingImage(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 px-6 py-10">
                <div className="mx-auto max-w-5xl animate-pulse space-y-6">
                    <div className="h-8 w-56 rounded bg-gray-200" />
                    <div className="h-64 rounded-2xl bg-gray-200" />
                    <div className="h-96 rounded-2xl bg-gray-200" />
                </div>
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="min-h-screen bg-gray-50 px-6 py-10">
                <div className="mx-auto max-w-5xl rounded-xl bg-white p-8 shadow-sm">
                    <p className="text-red-600">
                        {error || "Profile could not be loaded."}
                    </p>
                    <button
                        onClick={() => router.refresh()}
                        className="mt-4 rounded-lg bg-indigo-600 px-5 py-2 text-white hover:bg-indigo-700"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    const inputClass =
        "mt-2 w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

    const labelClass = "text-sm font-medium text-gray-700";

    return (
        <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl">

                {/* Page heading */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">
                        My Profile
                    </h1>
                    <p className="mt-2 text-sm text-gray-500">
                        Manage your personal information and mentor details.
                    </p>
                </div>

                {/* Alerts */}
                {error && (
                    <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="mb-6 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                        {success}
                    </div>
                )}

                {/* Profile overview */}
                <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                    <div className="flex flex-col items-center gap-6 sm:flex-row">
                        <div className="h-28 w-28 shrink-0 overflow-hidden rounded-full border-4 border-gray-100 bg-gray-100">
                            {imagePreview ? (
                                <img
                                    src={imagePreview}
                                    alt="Mentor profile"
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <div className="flex h-full w-full items-center justify-center text-3xl font-semibold text-gray-400">
                                    {form.name?.charAt(0)?.toUpperCase() || "M"}
                                </div>
                            )}
                        </div>

                        <div className="flex-1 text-center sm:text-left">
                            <h2 className="text-xl font-semibold text-gray-900">
                                {profile.name}
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                {profile.email}
                            </p>

                            <p className="mt-2 text-sm text-gray-500">
                                {profile.categoryName || "Mentor"}
                            </p>

                            <div className="mt-3">
                                <span
                                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                                        profile.active
                                            ? "bg-green-100 text-green-700"
                                            : "bg-red-100 text-red-700"
                                    }`}
                                >
                                    {profile.active ? "Active Account" : "Inactive Account"}
                                </span>
                            </div>
                        </div>

                        <div className="flex flex-col items-center gap-2">
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                    const file = e.target.files?.[0];

                                    if (file) {
                                        if (!file.type.startsWith("image/")) {
                                            setError("Please select an image file.");
                                            return;
                                        }

                                        if (file.size > 5 * 1024 * 1024) {
                                            setError("Image must be smaller than 5 MB.");
                                            return;
                                        }

                                        setError("");
                                        setSelectedImage(file);
                                    }
                                }}
                            />

                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                            >
                                Choose Photo
                            </button>

                            {selectedImage && (
                                <button
                                    type="button"
                                    onClick={handleImageUpload}
                                    disabled={uploadingImage}
                                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {uploadingImage ? "Uploading..." : "Upload Photo"}
                                </button>
                            )}
                        </div>
                    </div>
                </div>

            
                <form onSubmit={handleSubmit} className="space-y-6">

                
                    <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                        <div className="mb-6">
                            <h2 className="text-lg font-semibold text-gray-900">
                                Personal Information
                            </h2>
                            <p className="mt-1 text-sm text-gray-500">
                                Your basic account and contact details.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            <div>
                                <label className={labelClass}>
                                    Full Name *
                                </label>
                                <input
                                    type="text"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    maxLength={100}
                                    required
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Email Address
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    maxLength={150}
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Phone Number
                                </label>
                                <input
                                    type="tel"
                                    name="phone"
                                    value={form.phone}
                                    onChange={handleChange}
                                    maxLength={20}
                                    className={inputClass}
                                />
                            </div>
                        </div>
                    </section>

                
                    <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                        <div className="mb-6">
                            <h2 className="text-lg font-semibold text-gray-900">
                                Professional Information
                            </h2>
                            <p className="mt-1 text-sm text-gray-500">
                                Tell students about your background and experience.
                            </p>
                        </div>

                        <div className="space-y-5">
                            <div>
                                <label className={labelClass}>
                                    Professional Bio
                                </label>
                                <textarea
                                    name="bio"
                                    value={form.bio}
                                    onChange={handleChange}
                                    rows={4}
                                    className={inputClass}
                                    placeholder="Write a short introduction about yourself..."
                                />
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Areas of Expertise
                                </label>
                                <textarea
                                    name="expertise"
                                    value={form.expertise}
                                    onChange={handleChange}
                                    rows={3}
                                    className={inputClass}
                                    placeholder="Describe your areas of expertise..."
                                />
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Educational Qualifications
                                </label>
                                <textarea
                                    name="educationQualifications"
                                    value={form.educationQualifications}
                                    onChange={handleChange}
                                    rows={3}
                                    className={inputClass}
                                    placeholder="List your qualifications..."
                                />
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Work Experience
                                </label>
                                <textarea
                                    name="workExperience"
                                    value={form.workExperience}
                                    onChange={handleChange}
                                    rows={4}
                                    className={inputClass}
                                    placeholder="Describe your professional work experience..."
                                />
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Years of Experience
                                </label>
                                <input
                                    type="number"
                                    name="experience"
                                    value={form.experience}
                                    onChange={handleChange}
                                    min="0"
                                    step="1"
                                    className={inputClass}
                                />
                            </div>
                        </div>
                    </section>

                    <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                        <div className="mb-6">
                            <h2 className="text-lg font-semibold text-gray-900">
                                Session Details
                            </h2>
                            <p className="mt-1 text-sm text-gray-500">
                                Set your mentoring session fee and duration.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            <div>
                                <label className={labelClass}>
                                    Session Fee (LKR)
                                </label>
                                <input
                                    type="number"
                                    name="sessionFee"
                                    value={form.sessionFee}
                                    onChange={handleChange}
                                    min="0.01"
                                    step="0.01"
                                    className={inputClass}
                                    placeholder="e.g. 5000"
                                />
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Session Duration (minutes)
                                </label>
                                <input
                                    type="number"
                                    name="sessionDuration"
                                    value={form.sessionDuration}
                                    onChange={handleChange}
                                    min="1"
                                    step="1"
                                    className={inputClass}
                                    placeholder="e.g. 60"
                                />
                            </div>
                        </div>
                    </section>

                    
                    <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                        <div className="mb-6">
                            <h2 className="text-lg font-semibold text-gray-900">
                                Bank Details
                            </h2>
                            <p className="mt-1 text-sm text-gray-500">
                                Your bank details are used for receiving student payments.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            <div>
                                <label className={labelClass}>
                                    Bank Name
                                </label>
                                <input
                                    type="text"
                                    name="bankName"
                                    value={form.bankName}
                                    onChange={handleChange}
                                    className={inputClass}
                                    placeholder="Enter your bank name"
                                />
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Account Holder Name
                                </label>
                                <input
                                    type="text"
                                    name="accountName"
                                    value={form.accountName}
                                    onChange={handleChange}
                                    maxLength={100}
                                    className={inputClass}
                                    placeholder="Enter account holder name"
                                />
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Account Number
                                </label>
                                <input
                                    type="text"
                                    name="accountNumber"
                                    value={form.accountNumber}
                                    onChange={handleChange}
                                    maxLength={50}
                                    className={inputClass}
                                    placeholder="Enter account number"
                                />
                            </div>
                        </div>
                    </section>

                
                    <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
                        <button
                            type="button"
                            onClick={() => router.refresh()}
                            className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100"
                        >
                            Refresh Page
                        </button>

                        <button
                            type="submit"
                            disabled={saving}
                            className="rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {saving ? "Saving Changes..." : "Save Changes"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
