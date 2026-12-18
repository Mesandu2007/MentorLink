
"use client";

import { useEffect, useMemo, useState } from "react";
import {
    Search,
    Plus,
    RefreshCw,
    Eye,
    Pencil,
    Ban,
    CheckCircle,
    X,
    LoaderCircle,
    Users,
    UserCheck,
    UserX,
    GraduationCap,
} from "lucide-react";

import {
    getAllMentors,
    getAdminMentorById,
    createMentor,
    updateMentor,
    restrictMentor,
    reactivateMentor,
} from "@/services/adminService";

const initialFormData = {
    name: "",
    email: "",
    password: "",
    phone: "",
    bio: "",
    expertise: "",
    categoryId: "",
    experience: "",
    sessionFee: "",
    sessionDuration: "60",
    educationQualifications: "",
    workExperience: "",
    bankName: "",
    accountName: "",
    accountNumber: "",
};

function getErrorMessage(error) {
    return (
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Something went wrong. Please try again."
    );
}

export default function AdminMentorPage() {
    const [mentors, setMentors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const [modalMode, setModalMode] = useState("");
    const [selectedMentor, setSelectedMentor] = useState(null);
    const [formData, setFormData] = useState(initialFormData);
    const [saving, setSaving] = useState(false);
    const [actionLoadingId, setActionLoadingId] = useState(null);

    // Load all mentors from the backend
    const fetchMentors = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getAllMentors();
            setMentors(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMentors();
    }, []);

    
    const filteredMentors = useMemo(() => {
        return mentors.filter((mentor) => {
            const search = searchTerm.toLowerCase().trim();

            const matchesSearch =
                mentor.name?.toLowerCase().includes(search) ||
                mentor.email?.toLowerCase().includes(search) ||
                mentor.categoryName?.toLowerCase().includes(search);

            const matchesStatus =
                statusFilter === "ALL" ||
                (statusFilter === "ACTIVE" && mentor.active) ||
                (statusFilter === "RESTRICTED" && !mentor.active);

            return matchesSearch && matchesStatus;
        });
    }, [mentors, searchTerm, statusFilter]);

    // Dashboard counts for the mentor page
    const activeCount = mentors.filter((mentor) => mentor.active).length;
    const restrictedCount = mentors.length - activeCount;

    // Open create form
    const openCreateForm = () => {
        setSelectedMentor(null);
        setFormData(initialFormData);
        setModalMode("create");
        setError("");
        setSuccess("");
    };

    // Open edit form and get the latest mentor details
    const openEditForm = async (mentorId) => {
        try {
            setError("");
            setSuccess("");

            const mentor = await getAdminMentorById(mentorId);

            setSelectedMentor(mentor);

            setFormData({
                ...initialFormData,
                name: mentor.name || "",
                email: mentor.email || "",
                phone: mentor.phone || "",
                bio: mentor.bio || "",
                expertise: mentor.expertise || "",
                categoryId: mentor.categoryId?.toString() || "",
                experience: mentor.experience?.toString() || "",
                sessionFee: mentor.sessionFee?.toString() || "",
                sessionDuration: mentor.sessionDuration?.toString() || "",
                educationQualifications:
                    mentor.educationQualifications || "",
                workExperience: mentor.workExperience || "",
            });

            setModalMode("edit");
        } catch (err) {
            setError(getErrorMessage(err));
        }
    };

    // Open mentor details
    const openDetails = async (mentorId) => {
        try {
            setError("");

            const mentor = await getAdminMentorById(mentorId);

            setSelectedMentor(mentor);
            setModalMode("view");
        } catch (err) {
            setError(getErrorMessage(err));
        }
    };

    // Close modal
    const closeModal = () => {
        if (saving) return;

        setModalMode("");
        setSelectedMentor(null);
        setFormData(initialFormData);
    };

    // Update form state
    const handleInputChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    // Create or update mentor
    const handleSubmit = async (event) => {
        event.preventDefault();

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            if (modalMode === "create") {
                const mentorData = {
                    name: formData.name.trim(),
                    email: formData.email.trim(),
                    password: formData.password,
                    phone: formData.phone,
                    bio: formData.bio,
                    expertise: formData.expertise,
                    categoryId: Number(formData.categoryId),
                    experience: Number(formData.experience),
                    sessionFee: Number(formData.sessionFee),
                    sessionDuration: Number(formData.sessionDuration),
                    educationQualifications:
                        formData.educationQualifications,
                    workExperience: formData.workExperience,
                };

                await createMentor(mentorData);

                setSuccess("Mentor created successfully.");
            } else {
                const mentorData = {
                    name: formData.name.trim(),
                    email: formData.email.trim() || undefined,
                    phone: formData.phone || null,
                    bio: formData.bio || null,
                    expertise: formData.expertise || null,
                    educationQualifications:
                        formData.educationQualifications || null,
                    workExperience: formData.workExperience || null,
                    categoryId: formData.categoryId
                        ? Number(formData.categoryId)
                        : null,
                    experience: formData.experience !== ""
                        ? Number(formData.experience)
                        : null,
                    sessionFee: formData.sessionFee !== ""
                        ? Number(formData.sessionFee)
                        : null,
                    sessionDuration: formData.sessionDuration !== ""
                        ? Number(formData.sessionDuration)
                        : null,
                    bankName: formData.bankName || null,
                    accountName: formData.accountName || null,
                    accountNumber: formData.accountNumber || null,
                };

                await updateMentor(selectedMentor.id, mentorData);

                setSuccess("Mentor details updated successfully.");
            }

            setModalMode("");
            setSelectedMentor(null);
            setFormData(initialFormData);

            await fetchMentors();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    // Restrict or reactivate a mentor
    const handleStatusChange = async (mentor) => {
        const action = mentor.active ? "restrict" : "reactivate";

        const confirmed = window.confirm(
            mentor.active
                ? `Are you sure you want to restrict ${mentor.name}?`
                : `Are you sure you want to reactivate ${mentor.name}?`
        );

        if (!confirmed) return;

        try {
            setActionLoadingId(mentor.id);
            setError("");
            setSuccess("");

            if (mentor.active) {
                await restrictMentor(mentor.id);
                setSuccess(`${mentor.name} has been restricted.`);
            } else {
                await reactivateMentor(mentor.id);
                setSuccess(`${mentor.name} has been reactivated.`);
            }

            await fetchMentors();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setActionLoadingId(null);
        }
    };

    const formatCurrency = (amount) => {
        if (amount === null || amount === undefined) return "—";

        return `LKR ${Number(amount).toLocaleString("en-LK")}`;
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <main className="mx-auto max-w-7xl px-6 py-10">

                {/* Page heading */}
                <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <p className="mb-2 text-sm font-medium text-indigo-600">
                            Admin Panel
                        </p>

                        <h1 className="text-3xl font-bold text-gray-900">
                            Mentor Management
                        </h1>

                        <p className="mt-2 text-gray-500">
                            Manage mentor accounts and their profiles.
                        </p>
                    </div>

                    <div className="flex gap-3">
                        <button
                            onClick={fetchMentors}
                            disabled={loading}
                            className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
                        >
                            <RefreshCw size={16} />
                            Refresh
                        </button>

                        <button
                            onClick={openCreateForm}
                            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                        >
                            <Plus size={18} />
                            Add Mentor
                        </button>
                    </div>
                </div>

                {/* Success message */}
                {success && (
                    <div className="mb-5 flex items-center justify-between rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                        <span>{success}</span>
                        <button onClick={() => setSuccess("")}>
                            <X size={17} />
                        </button>
                    </div>
                )}

                {/* Error message */}
                {error && (
                    <div className="mb-5 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        <span>{error}</span>
                        <button onClick={() => setError("")}>
                            <X size={17} />
                        </button>
                    </div>
                )}

                {/* Summary cards */}
                <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
                    <SummaryCard
                        title="Total Mentors"
                        value={mentors.length}
                        icon={GraduationCap}
                    />

                    <SummaryCard
                        title="Active Mentors"
                        value={activeCount}
                        icon={UserCheck}
                    />

                    <SummaryCard
                        title="Restricted Mentors"
                        value={restrictedCount}
                        icon={UserX}
                    />
                </div>

                {/* Mentor table container */}
                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

                    <div className="flex flex-col justify-between gap-4 border-b border-gray-200 p-5 md:flex-row md:items-center">

                        <div>
                            <h2 className="text-lg font-semibold text-gray-900">
                                All Mentors
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                {filteredMentors.length} mentor(s) found
                            </p>
                        </div>

                        {/* Search and filter */}
                        <div className="flex flex-col gap-3 sm:flex-row">

                            <div className="relative">
                                <Search
                                    size={18}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                />

                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={(event) =>
                                        setSearchTerm(event.target.value)
                                    }
                                    placeholder="Search mentors..."
                                    className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:w-64"
                                />
                            </div>

                            <select
                                value={statusFilter}
                                onChange={(event) =>
                                    setStatusFilter(event.target.value)
                                }
                                className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                            >
                                <option value="ALL">All statuses</option>
                                <option value="ACTIVE">Active</option>
                                <option value="RESTRICTED">Restricted</option>
                            </select>

                        </div>
                    </div>

                    {/* Loading */}
                    {loading ? (
                        <div className="flex min-h-64 items-center justify-center gap-3 text-gray-500">
                            <LoaderCircle
                                size={24}
                                className="animate-spin"
                            />
                            Loading mentors...
                        </div>
                    ) : (

                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[850px] text-left">

                                <thead className="bg-gray-50">
                                    <tr className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                                        <th className="px-6 py-4">Mentor</th>
                                        <th className="px-6 py-4">Category</th>
                                        <th className="px-6 py-4">Experience</th>
                                        <th className="px-6 py-4">Session Fee</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">

                                    {filteredMentors.map((mentor) => (

                                        <tr
                                            key={mentor.id}
                                            className="hover:bg-gray-50"
                                        >

                                            {/* Mentor information */}
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">

                                                    {mentor.profileImageUrl ? (
                                                        <img
                                                            src={mentor.profileImageUrl}
                                                            alt={mentor.name}
                                                            className="h-10 w-10 rounded-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700">
                                                            {mentor.name
                                                                ?.charAt(0)
                                                                .toUpperCase() || "M"}
                                                        </div>
                                                    )}

                                                    <div>
                                                        <p className="font-semibold text-gray-900">
                                                            {mentor.name}
                                                        </p>

                                                        <p className="mt-1 text-sm text-gray-500">
                                                            {mentor.email}
                                                        </p>
                                                    </div>

                                                </div>
                                            </td>

                                            <td className="px-6 py-4 text-sm text-gray-700">
                                                {mentor.categoryName || "—"}
                                            </td>

                                            <td className="px-6 py-4 text-sm text-gray-700">
                                                {mentor.experience ?? 0} years
                                            </td>

                                            <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                {formatCurrency(mentor.sessionFee)}
                                            </td>

                                            {/* Account status */}
                                            <td className="px-6 py-4">
                                                {mentor.active ? (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                                                        <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                                                        Active
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
                                                        <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                                                        Restricted
                                                    </span>
                                                )}
                                            </td>

                                            {/* Actions */}
                                            <td className="px-6 py-4">
                                                <div className="flex items-center justify-end gap-2">

                                                    <button
                                                        title="View details"
                                                        onClick={() =>
                                                            openDetails(mentor.id)
                                                        }
                                                        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-indigo-600"
                                                    >
                                                        <Eye size={17} />
                                                    </button>

                                                    <button
                                                        title="Edit mentor"
                                                        onClick={() =>
                                                            openEditForm(mentor.id)
                                                        }
                                                        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-indigo-600"
                                                    >
                                                        <Pencil size={17} />
                                                    </button>

                                                    <button
                                                        title={
                                                            mentor.active
                                                                ? "Restrict mentor"
                                                                : "Reactivate mentor"
                                                        }
                                                        disabled={
                                                            actionLoadingId === mentor.id
                                                        }
                                                        onClick={() =>
                                                            handleStatusChange(mentor)
                                                        }
                                                        className={`rounded-lg p-2 disabled:opacity-50 ${
                                                            mentor.active
                                                                ? "text-red-500 hover:bg-red-50"
                                                                : "text-green-600 hover:bg-green-50"
                                                        }`}
                                                    >
                                                        {actionLoadingId === mentor.id ? (
                                                            <LoaderCircle
                                                                size={17}
                                                                className="animate-spin"
                                                            />
                                                        ) : mentor.active ? (
                                                            <Ban size={17} />
                                                        ) : (
                                                            <CheckCircle size={17} />
                                                        )}
                                                    </button>

                                                </div>
                                            </td>

                                        </tr>

                                    ))}

                                    {/* Empty state */}
                                    {filteredMentors.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan="6"
                                                className="px-6 py-16 text-center"
                                            >
                                                <Users
                                                    size={35}
                                                    className="mx-auto mb-3 text-gray-300"
                                                />

                                                <p className="font-medium text-gray-700">
                                                    No mentors found
                                                </p>

                                                <p className="mt-1 text-sm text-gray-500">
                                                    Try changing your search or filter.
                                                </p>
                                            </td>
                                        </tr>
                                    )}

                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </main>

            {/* Create and edit modal */}
            {(modalMode === "create" || modalMode === "edit") && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

                    <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-xl">

                        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-5">
                            <div>
                                <h2 className="text-xl font-bold text-gray-900">
                                    {modalMode === "create"
                                        ? "Create New Mentor"
                                        : "Edit Mentor"}
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    {modalMode === "create"
                                        ? "Enter the mentor's account and professional details."
                                        : "Update the mentor's information."}
                                </p>
                            </div>

                            <button
                                onClick={closeModal}
                                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6 p-6">

                            {/* Personal information */}
                            <section>
                                <h3 className="mb-4 font-semibold text-gray-900">
                                    Personal Information
                                </h3>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                                    <FormInput
                                        label="Full Name"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        required
                                    />

                                    <FormInput
                                        label="Email Address"
                                        name="email"
                                        type="email"
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        required
                                    />

                                    {modalMode === "create" && (
                                        <FormInput
                                            label="Initial Password"
                                            name="password"
                                            type="password"
                                            value={formData.password}
                                            onChange={handleInputChange}
                                            required
                                            minLength={8}
                                        />
                                    )}

                                    <FormInput
                                        label="Phone Number"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleInputChange}
                                    />

                                </div>
                            </section>

                            <hr />

                            {/* Professional information */}
                            <section>
                                <h3 className="mb-4 font-semibold text-gray-900">
                                    Professional Information
                                </h3>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                                    <FormInput
                                        label="Expertise"
                                        name="expertise"
                                        value={formData.expertise}
                                        onChange={handleInputChange}
                                        required={modalMode === "create"}
                                    />

                                    <FormInput
                                        label="Category ID"
                                        name="categoryId"
                                        type="number"
                                        min="1"
                                        value={formData.categoryId}
                                        onChange={handleInputChange}
                                        required={modalMode === "create"}
                                    />

                                    <FormInput
                                        label="Years of Experience"
                                        name="experience"
                                        type="number"
                                        min="0"
                                        value={formData.experience}
                                        onChange={handleInputChange}
                                        required={modalMode === "create"}
                                    />

                                    <FormInput
                                        label="Session Fee (LKR)"
                                        name="sessionFee"
                                        type="number"
                                        min="0.01"
                                        step="0.01"
                                        value={formData.sessionFee}
                                        onChange={handleInputChange}
                                        required={modalMode === "create"}
                                    />

                                    <FormInput
                                        label="Session Duration (minutes)"
                                        name="sessionDuration"
                                        type="number"
                                        min="1"
                                        value={formData.sessionDuration}
                                        onChange={handleInputChange}
                                        required={modalMode === "create"}
                                    />

                                </div>

                                <div className="mt-4 grid grid-cols-1 gap-4">

                                    <FormTextarea
                                        label="Biography"
                                        name="bio"
                                        value={formData.bio}
                                        onChange={handleInputChange}
                                    />

                                    <FormTextarea
                                        label="Educational Qualifications"
                                        name="educationQualifications"
                                        value={formData.educationQualifications}
                                        onChange={handleInputChange}
                                    />

                                    <FormTextarea
                                        label="Work Experience"
                                        name="workExperience"
                                        value={formData.workExperience}
                                        onChange={handleInputChange}
                                    />

                                </div>
                            </section>

                            {/* Bank details are editable */}
                            {modalMode === "edit" && (
                                <>
                                    <hr />

                                    <section>
                                        <h3 className="mb-4 font-semibold text-gray-900">
                                            Bank Details
                                        </h3>

                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                                            <FormInput
                                                label="Bank Name"
                                                name="bankName"
                                                value={formData.bankName}
                                                onChange={handleInputChange}
                                            />

                                            <FormInput
                                                label="Account Name"
                                                name="accountName"
                                                value={formData.accountName}
                                                onChange={handleInputChange}
                                            />

                                            <FormInput
                                                label="Account Number"
                                                name="accountNumber"
                                                value={formData.accountNumber}
                                                onChange={handleInputChange}
                                            />

                                        </div>
                                    </section>
                                </>
                            )}

                            <div className="flex justify-end gap-3 border-t border-gray-200 pt-5">

                                <button
                                    type="button"
                                    onClick={closeModal}
                                    disabled={saving}
                                    className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                                >
                                    {saving && (
                                        <LoaderCircle
                                            size={17}
                                            className="animate-spin"
                                        />
                                    )}

                                    {modalMode === "create"
                                        ? "Create Mentor"
                                        : "Save Changes"}
                                </button>

                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Mentor details modal */}
            {modalMode === "view" && selectedMentor && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

                    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">

                        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5">
                            <h2 className="text-xl font-bold text-gray-900">
                                Mentor Details
                            </h2>

                            <button
                                onClick={closeModal}
                                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="space-y-6 p-6">

                            <div className="flex items-center gap-4">
                                {selectedMentor.profileImageUrl ? (
                                    <img
                                        src={selectedMentor.profileImageUrl}
                                        alt={selectedMentor.name}
                                        className="h-16 w-16 rounded-full object-cover"
                                    />
                                ) : (
                                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-100 text-xl font-bold text-indigo-700">
                                        {selectedMentor.name?.charAt(0)}
                                    </div>
                                )}

                                <div>
                                    <h3 className="text-xl font-bold text-gray-900">
                                        {selectedMentor.name}
                                    </h3>

                                    <p className="text-sm text-gray-500">
                                        {selectedMentor.email}
                                    </p>

                                    <p className="mt-2 text-sm font-medium">
                                        {selectedMentor.active
                                            ? "Active account"
                                            : "Restricted account"}
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                <DetailItem
                                    label="Phone"
                                    value={selectedMentor.phone}
                                />

                                <DetailItem
                                    label="Category"
                                    value={selectedMentor.categoryName}
                                />

                                <DetailItem
                                    label="Expertise"
                                    value={selectedMentor.expertise}
                                />

                                <DetailItem
                                    label="Experience"
                                    value={
                                        selectedMentor.experience !== null &&
                                        selectedMentor.experience !== undefined
                                            ? `${selectedMentor.experience} years`
                                            : "—"
                                    }
                                />

                                <DetailItem
                                    label="Session Fee"
                                    value={formatCurrency(
                                        selectedMentor.sessionFee
                                    )}
                                />

                                <DetailItem
                                    label="Session Duration"
                                    value={
                                        selectedMentor.sessionDuration
                                            ? `${selectedMentor.sessionDuration} minutes`
                                            : "—"
                                    }
                                />
                            </div>

                            <DetailItem
                                label="Biography"
                                value={selectedMentor.bio}
                            />

                            <DetailItem
                                label="Educational Qualifications"
                                value={
                                    selectedMentor.educationQualifications
                                }
                            />

                            <DetailItem
                                label="Work Experience"
                                value={selectedMentor.workExperience}
                            />

                            <div className="flex justify-end border-t border-gray-200 pt-5">
                                <button
                                    onClick={() =>
                                        openEditForm(selectedMentor.id)
                                    }
                                    className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                                >
                                    <Pencil size={16} />
                                    Edit Mentor
                                </button>
                            </div>

                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}

// Reusable summary card
function SummaryCard({ title, value, icon: Icon }) {
    return (
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm font-medium text-gray-500">
                        {title}
                    </p>

                    <p className="mt-2 text-3xl font-bold text-gray-900">
                        {value}
                    </p>
                </div>

                <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                    <Icon size={24} />
                </div>
            </div>
        </div>
    );
}

// Reusable form input
function FormInput({
    label,
    name,
    value,
    onChange,
    type = "text",
    required = false,
    min,
    minLength,
    step,
}) {
    return (
        <div>
            <label
                htmlFor={name}
                className="mb-1.5 block text-sm font-medium text-gray-700"
            >
                {label}
                {required && <span className="ml-1 text-red-500">*</span>}
            </label>

            <input
                id={name}
                name={name}
                type={type}
                value={value}
                onChange={onChange}
                required={required}
                min={min}
                minLength={minLength}
                step={step}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
        </div>
    );
}

// Reusable form textarea
function FormTextarea({ label, name, value, onChange }) {
    return (
        <div>
            <label
                htmlFor={name}
                className="mb-1.5 block text-sm font-medium text-gray-700"
            >
                {label}
            </label>

            <textarea
                id={name}
                name={name}
                value={value}
                onChange={onChange}
                rows={3}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
        </div>
    );
}

// Reusable mentor detail item
function DetailItem({ label, value }) {
    return (
        <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                {label}
            </p>

            <p className="mt-1 whitespace-pre-line text-sm text-gray-800">
                {value || "—"}
            </p>
        </div>
    );
}