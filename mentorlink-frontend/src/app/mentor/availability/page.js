
"use client";

import { useEffect, useMemo, useState } from "react";
import {
    CalendarDays,
    Clock3,
    Plus,
    Pencil,
    Trash2,
    X,
    Save,
    LoaderCircle,
    RefreshCw,
    CircleAlert,
    CheckCircle2,
} from "lucide-react";

import ProtectedRoute from "@/components/ProtectedRoute";
import Loading from "@/components/Loading";

import {
    getMyAvailability,
    createAvailability,
    updateAvailability,
    deleteAvailability,
} from "@/services/availabilityService";

function getToday() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function formatDate(dateString) {
    if (!dateString) return "";

    return new Date(`${dateString}T00:00:00`).toLocaleDateString(
        "en-LK",
        {
            weekday: "short",
            year: "numeric",
            month: "long",
            day: "numeric",
        }
    );
}

function formatTime(timeString) {
    if (!timeString) return "";

    const [hours, minutes] = timeString.split(":");

    const date = new Date();
    date.setHours(Number(hours), Number(minutes), 0, 0);

    return date.toLocaleTimeString("en-LK", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
    });
}

function getErrorMessage(err) {
    const data = err.response?.data;

    if (typeof data === "string") {
        return data;
    }

    return (
        data?.message ||
        data?.error ||
        "Something went wrong. Please try again."
    );
}

function MentorAvailabilityContent() {
    const [slots, setSlots] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [filter, setFilter] = useState("ALL");

    const initialForm = {
        date: "",
        startTime: "",
        endTime: "",
        available: true,
    };

    const [formData, setFormData] = useState(initialForm);

    const fetchAvailability = async () => {
        try {
            setIsLoading(true);
            setError("");

            const data = await getMyAvailability();

            setSlots(
                [...data].sort((a, b) => {
                    const dateComparison = a.date.localeCompare(b.date);

                    if (dateComparison !== 0) {
                        return dateComparison;
                    }

                    return a.startTime.localeCompare(b.startTime);
                })
            );
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchAvailability();
    }, []);

    const filteredSlots = useMemo(() => {
        if (filter === "AVAILABLE") {
            return slots.filter((slot) => slot.available);
        }

        if (filter === "UNAVAILABLE") {
            return slots.filter((slot) => !slot.available);
        }

        return slots;
    }, [slots, filter]);

    const availableCount = slots.filter((slot) => slot.available).length;
    const unavailableCount = slots.filter((slot) => !slot.available).length;

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const openCreateForm = () => {
        setEditingId(null);
        setFormData(initialForm);
        setError("");
        setSuccess("");
        setIsFormOpen(true);
    };

    const openEditForm = (slot) => {
        setEditingId(slot.id);

        setFormData({
            date: slot.date,
            startTime: slot.startTime.slice(0, 5),
            endTime: slot.endTime.slice(0, 5),
            available: slot.available,
        });

        setError("");
        setSuccess("");
        setIsFormOpen(true);

        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    };

    const closeForm = () => {
        setIsFormOpen(false);
        setEditingId(null);
        setFormData(initialForm);
        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        console.log("CREATE AVAILABILITY FORM SUBMITTED");
        console.log("Form data:", formData);

        setError("");
        setSuccess("");

        if (!formData.date || !formData.startTime || !formData.endTime) {
            setError("Please complete the date and time fields.");
            return;
        }

        if (formData.date < getToday()) {
            setError("The availability date cannot be in the past.");
            return;
        }

        if (formData.endTime <= formData.startTime) {
            setError("End time must be after start time.");
            return;
        }

        const payload = {
            date: formData.date,
            startTime: formData.startTime,
            endTime: formData.endTime,
        };

        console.log("Availability payload:", payload);

        try {
            setIsSaving(true);

            if (editingId !== null) {
                await updateAvailability(editingId, {
                    ...payload,
                    available: formData.available,
                });

                setSuccess("Availability slot updated successfully.");
            } else {
                await createAvailability(payload);

                setSuccess("Availability slot created successfully.");
            }

            setIsFormOpen(false);
            setEditingId(null);
            setFormData(initialForm);

            await fetchAvailability();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async (slot) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete the availability slot on ${formatDate(slot.date)}?`
        );

        if (!confirmed) return;

        setError("");
        setSuccess("");
        setDeletingId(slot.id);

        try {
            await deleteAvailability(slot.id);

            setSlots((previous) =>
                previous.filter((item) => item.id !== slot.id)
            );

            setSuccess("Availability slot deleted successfully.");
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6">
            <div className="mx-auto max-w-7xl">

                {/* Header */}
                <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                    <div>
                        <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
                            Mentor Workspace
                        </p>

                        <h1 className="mt-2 text-3xl font-bold text-gray-900">
                            Availability Management
                        </h1>

                        <p className="mt-2 text-sm text-gray-500">
                            Create and manage the time slots students can book.
                        </p>
                    </div>

                    <button
                        onClick={openCreateForm}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
                    >
                        <Plus size={19} />
                        Add Availability
                    </button>
                </div>

                {/* Messages */}
                {error && (
                    <div className="mb-5 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        <CircleAlert size={19} className="mt-0.5 shrink-0" />
                        <p>{error}</p>
                    </div>
                )}

                {success && (
                    <div className="mb-5 flex items-start gap-3 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                        <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
                        <p>{success}</p>
                    </div>
                )}

                {/* Create/Edit form */}
                {isFormOpen && (
                    <section className="mb-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
                        <div className="mb-6 flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-bold text-gray-900">
                                    {editingId !== null
                                        ? "Edit Availability"
                                        : "Create Availability"}
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    Enter the date and session time.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeForm}
                                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
                                aria-label="Close form"
                            >
                                <X size={21} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">

                                {/* Date */}
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                                        Date
                                    </label>

                                    <div className="relative">
                                        <CalendarDays
                                            size={18}
                                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                        />

                                        <input
                                            type="date"
                                            name="date"
                                            value={formData.date}
                                            min={getToday()}
                                            onChange={handleChange}
                                            required
                                            className="w-full rounded-lg border border-gray-200 bg-white py-3 pl-10 pr-3 text-sm text-gray-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                        />
                                    </div>
                                </div>

                                {/* Start time */}
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                                        Start Time
                                    </label>

                                    <div className="relative">
                                        <Clock3
                                            size={18}
                                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                        />

                                        <input
                                            type="time"
                                            name="startTime"
                                            value={formData.startTime}
                                            onChange={handleChange}
                                            required
                                            className="w-full rounded-lg border border-gray-200 bg-white py-3 pl-10 pr-3 text-sm text-gray-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                        />
                                    </div>
                                </div>

                                {/* End time */}
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                                        End Time
                                    </label>

                                    <div className="relative">
                                        <Clock3
                                            size={18}
                                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                        />

                                        <input
                                            type="time"
                                            name="endTime"
                                            value={formData.endTime}
                                            onChange={handleChange}
                                            required
                                            className="w-full rounded-lg border border-gray-200 bg-white py-3 pl-10 pr-3 text-sm text-gray-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Availability status - edit only */}
                            {editingId !== null && (
                                <div className="mt-5 max-w-sm">
                                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                                        Availability Status
                                    </label>

                                    <select
                                        name="available"
                                        value={String(formData.available)}
                                        onChange={(e) =>
                                            setFormData((previous) => ({
                                                ...previous,
                                                available: e.target.value === "true",
                                            }))
                                        }
                                        className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                    >
                                        <option value="true">Available</option>
                                        <option value="false">Unavailable</option>
                                    </select>
                                </div>
                            )}

                            <div className="mt-7 flex flex-col-reverse gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={closeForm}
                                    disabled={isSaving}
                                    className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={isSaving}
                                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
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
                                            {editingId !== null
                                                ? "Save Changes"
                                                : "Create Slot"}
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </section>
                )}

                {/* Summary cards */}
                <section className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
                    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                        <p className="text-sm text-gray-500">Total Slots</p>
                        <p className="mt-2 text-3xl font-bold text-gray-900">
                            {slots.length}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                        <p className="text-sm text-gray-500">Available Slots</p>
                        <p className="mt-2 text-3xl font-bold text-green-600">
                            {availableCount}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                        <p className="text-sm text-gray-500">Unavailable Slots</p>
                        <p className="mt-2 text-3xl font-bold text-gray-600">
                            {unavailableCount}
                        </p>
                    </div>
                </section>

                {/* Slots list */}
                <section className="rounded-2xl border border-gray-200 bg-white shadow-sm">
                    <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-6 sm:flex-row sm:items-center">
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">
                                Your Time Slots
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                View and manage your scheduled availability.
                            </p>
                        </div>

                        <button
                            onClick={fetchAvailability}
                            disabled={isLoading}
                            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                        >
                            <RefreshCw
                                size={16}
                                className={isLoading ? "animate-spin" : ""}
                            />
                            Refresh
                        </button>
                    </div>

                    {/* Filters */}
                    <div className="flex flex-wrap gap-2 border-b border-gray-100 px-6 py-4">
                        {[
                            { value: "ALL", label: "All Slots" },
                            { value: "AVAILABLE", label: "Available" },
                            { value: "UNAVAILABLE", label: "Unavailable" },
                        ].map((item) => (
                            <button
                                key={item.value}
                                onClick={() => setFilter(item.value)}
                                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                                    filter === item.value
                                        ? "bg-indigo-600 text-white"
                                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                                }`}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>

                    {isLoading ? (
                        <div className="p-8">
                            <Loading message="Loading availability..." />
                        </div>
                    ) : filteredSlots.length === 0 ? (
                        <div className="px-6 py-16 text-center">
                            <CalendarDays
                                size={42}
                                className="mx-auto text-gray-300"
                            />

                            <h3 className="mt-4 text-lg font-semibold text-gray-900">
                                No availability slots found
                            </h3>

                            <p className="mt-2 text-sm text-gray-500">
                                {filter === "ALL"
                                    ? "Create your first availability slot to allow students to book sessions."
                                    : "There are no slots matching this filter."}
                            </p>

                            {filter === "ALL" && (
                                <button
                                    onClick={openCreateForm}
                                    className="mt-5 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                                >
                                    <Plus size={17} />
                                    Add Availability
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="divide-y divide-gray-100">
                            {filteredSlots.map((slot) => (
                                <div
                                    key={slot.id}
                                    className="flex flex-col gap-5 p-6 transition hover:bg-gray-50 sm:flex-row sm:items-center sm:justify-between"
                                >
                                    <div className="flex items-start gap-4">
                                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                                            <CalendarDays size={23} />
                                        </div>

                                        <div>
                                            <h3 className="font-semibold text-gray-900">
                                                {formatDate(slot.date)}
                                            </h3>

                                            <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                                                <Clock3 size={15} />
                                                {formatTime(slot.startTime)}
                                                {" - "}
                                                {formatTime(slot.endTime)}
                                            </p>

                                            <div className="mt-3">
                                                <span
                                                    className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                                                        slot.available
                                                            ? "bg-green-100 text-green-700"
                                                            : "bg-gray-100 text-gray-600"
                                                    }`}
                                                >
                                                    {slot.available
                                                        ? "Available"
                                                        : "Unavailable"}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 sm:justify-end">
                                        <button
                                            onClick={() => openEditForm(slot)}
                                            disabled={deletingId === slot.id}
                                            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-white disabled:opacity-50"
                                        >
                                            <Pencil size={16} />
                                            Edit
                                        </button>

                                        <button
                                            onClick={() => handleDelete(slot)}
                                            disabled={deletingId === slot.id}
                                            className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                                        >
                                            {deletingId === slot.id ? (
                                                <LoaderCircle
                                                    size={16}
                                                    className="animate-spin"
                                                />
                                            ) : (
                                                <Trash2 size={16} />
                                            )}
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

            </div>
        </main>
    );
}

export default function MentorAvailabilityPage() {
    return (
        <ProtectedRoute allowedRole="MENTOR">
            <MentorAvailabilityContent />
        </ProtectedRoute>
    );
}
