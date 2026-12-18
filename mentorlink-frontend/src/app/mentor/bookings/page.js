
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
    CalendarDays,
    Clock,
    UserRound,
    Mail,
    Phone,
    Video,
    CheckCircle,
    XCircle,
    Ban,
    Link as LinkIcon,
    RefreshCw,
} from "lucide-react";

import {
    getMentorBookings,
    acceptBooking,
    rejectBooking,
    cancelBookingByMentor,
    updateMeetingLink,
} from "@/services/bookingService";

const filters = [
    { label: "All Bookings", value: "ALL" },
    { label: "Pending", value: "PENDING" },
    { label: "Awaiting Payment", value: "PAYMENT_PENDING" },
    { label: "Payment Submitted", value: "PAYMENT_SUBMITTED" },
    { label: "Confirmed", value: "ACCEPTED" },
    { label: "History", value: "HISTORY" },
];

const statusStyles = {
    PENDING: "bg-amber-100 text-amber-800",
    PAYMENT_PENDING: "bg-blue-100 text-blue-800",
    PAYMENT_SUBMITTED: "bg-purple-100 text-purple-800",
    ACCEPTED: "bg-green-100 text-green-800",
    REJECTED: "bg-red-100 text-red-800",
    CANCELLED: "bg-gray-100 text-gray-700",
};

const statusLabels = {
    PENDING: "Pending",
    PAYMENT_PENDING: "Awaiting Payment",
    PAYMENT_SUBMITTED: "Payment Submitted",
    ACCEPTED: "Confirmed",
    REJECTED: "Rejected",
    CANCELLED: "Cancelled",
};

const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-LK", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
};

const formatTime = (time) => {
    if (!time) return "Time unavailable";

    const [hours, minutes] = time.split(":");
    const date = new Date();
    date.setHours(Number(hours), Number(minutes), 0, 0);

    return date.toLocaleTimeString("en-LK", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
    });
};

const formatCurrency = (amount) => {
    if (amount === null || amount === undefined) return "Not available";

    return `LKR ${Number(amount).toLocaleString("en-LK", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
};

const getErrorMessage = (error) => {
    return (
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error?.message ||
        "Something went wrong. Please try again."
    );
};

export default function MentorBookingsPage() {
    const router = useRouter();

    const [bookings, setBookings] = useState([]);
    const [activeFilter, setActiveFilter] = useState("ALL");

    const [isLoading, setIsLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [meetingLinkBookingId, setMeetingLinkBookingId] = useState(null);
    const [meetingLink, setMeetingLink] = useState("");

    useEffect(() => {
        const token = localStorage.getItem("token");
        const accountType = localStorage.getItem("accountType");

        if (!token) {
            router.replace("/login");
            return;
        }

        if (accountType !== "MENTOR") {
            router.replace("/");
            return;
        }

        fetchBookings();
    }, [router]);

    const fetchBookings = async () => {
        try {
            setIsLoading(true);
            setError("");

            const data = await getMentorBookings();

            setBookings(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setIsLoading(false);
        }
    };

    const filteredBookings = useMemo(() => {
        if (activeFilter === "ALL") {
            return bookings;
        }

        if (activeFilter === "HISTORY") {
            return bookings.filter((booking) =>
                ["REJECTED", "CANCELLED"].includes(booking.status)
            );
        }

        return bookings.filter(
            (booking) => booking.status === activeFilter
        );
    }, [bookings, activeFilter]);

    const getCount = (status) => {
        if (status === "ALL") return bookings.length;

        if (status === "HISTORY") {
            return bookings.filter((booking) =>
                ["REJECTED", "CANCELLED"].includes(booking.status)
            ).length;
        }

        return bookings.filter(
            (booking) => booking.status === status
        ).length;
    };

    const performAction = async (bookingId, action, successMessage) => {
        try {
            setActionLoading(bookingId);
            setError("");
            setSuccess("");

            await action(bookingId);

            setSuccess(successMessage);
            await fetchBookings();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setActionLoading(null);
        }
    };

    const handleAccept = (bookingId) => {
        if (!window.confirm("Accept this booking request?")) return;

        performAction(
            bookingId,
            acceptBooking,
            "Booking accepted. The student can now proceed with payment."
        );
    };

    const handleReject = (bookingId) => {
        if (!window.confirm("Are you sure you want to reject this booking?")) {
            return;
        }

        performAction(
            bookingId,
            rejectBooking,
            "Booking request rejected."
        );
    };

    const handleCancel = (bookingId) => {
        if (!window.confirm("Cancel this booking while awaiting payment?")) {
            return;
        }

        performAction(
            bookingId,
            cancelBookingByMentor,
            "Booking cancelled successfully."
        );
    };

    const openMeetingLinkForm = (booking) => {
        setMeetingLinkBookingId(booking.id);
        setMeetingLink(booking.meetingLink || "");
        setError("");
        setSuccess("");
    };

    const handleMeetingLinkSubmit = async (e) => {
        e.preventDefault();

        const trimmedLink = meetingLink.trim();

        if (!trimmedLink) {
            setError("Please enter a meeting link.");
            return;
        }

        try {
            setActionLoading(meetingLinkBookingId);
            setError("");
            setSuccess("");

            await updateMeetingLink(meetingLinkBookingId, trimmedLink);

            setSuccess("Meeting link saved and student notified.");
            setMeetingLinkBookingId(null);
            setMeetingLink("");

            await fetchBookings();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setActionLoading(null);
        }
    };

    if (isLoading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <div className="text-center">
                    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />
                    <p className="mt-4 text-sm text-gray-500">
                        Loading your bookings...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-6xl">

                {/* Header */}
                <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">
                            My Bookings
                        </h1>
                        <p className="mt-2 text-gray-500">
                            Manage student booking requests and sessions.
                        </p>
                    </div>

                    <button
                        onClick={fetchBookings}
                        disabled={isLoading}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>
                </div>

                {/* Messages */}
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

                {/* Summary */}
                <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
                    <div className="rounded-xl border border-gray-200 bg-white p-5">
                        <p className="text-sm text-gray-500">Total Bookings</p>
                        <p className="mt-2 text-2xl font-bold text-gray-900">
                            {bookings.length}
                        </p>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white p-5">
                        <p className="text-sm text-gray-500">Pending Requests</p>
                        <p className="mt-2 text-2xl font-bold text-amber-600">
                            {getCount("PENDING")}
                        </p>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white p-5">
                        <p className="text-sm text-gray-500">Awaiting Payment</p>
                        <p className="mt-2 text-2xl font-bold text-blue-600">
                            {getCount("PAYMENT_PENDING")}
                        </p>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white p-5">
                        <p className="text-sm text-gray-500">Confirmed Sessions</p>
                        <p className="mt-2 text-2xl font-bold text-green-600">
                            {getCount("ACCEPTED")}
                        </p>
                    </div>
                </div>

                {/* Filters */}
                <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
                    {filters.map((filter) => (
                        <button
                            key={filter.value}
                            onClick={() => setActiveFilter(filter.value)}
                            className={`shrink-0 rounded-lg px-4 py-2.5 text-sm font-medium transition ${
                                activeFilter === filter.value
                                    ? "bg-blue-600 text-white"
                                    : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-100"
                            }`}
                        >
                            {filter.label} ({getCount(filter.value)})
                        </button>
                    ))}
                </div>

                {/* Booking List */}
                {filteredBookings.length === 0 ? (
                    <div className="rounded-xl border border-gray-200 bg-white px-6 py-16 text-center">
                        <CalendarDays
                            size={42}
                            className="mx-auto text-gray-300"
                        />

                        <h2 className="mt-4 text-lg font-semibold text-gray-800">
                            No bookings found
                        </h2>

                        <p className="mt-2 text-sm text-gray-500">
                            There are no bookings in this category yet.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-5">
                        {filteredBookings.map((booking) => (
                            <div
                                key={booking.id}
                                className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
                            >
                                <div className="p-5 sm:p-6">

                                    {/* Booking Header */}
                                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                                        <div>
                                            <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                                                Booking #{booking.id}
                                            </p>

                                            <h2 className="mt-1 text-lg font-semibold text-gray-900">
                                                {booking.studentName || "Student"}
                                            </h2>
                                        </div>

                                        <span
                                            className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${
                                                statusStyles[booking.status] ||
                                                "bg-gray-100 text-gray-700"
                                            }`}
                                        >
                                            {statusLabels[booking.status] ||
                                                booking.status}
                                        </span>
                                    </div>

                                    {/* Student Details */}
                                    <div className="mt-5 grid gap-3 border-b border-gray-100 pb-5 sm:grid-cols-2">
                                        <div className="flex items-center gap-2 text-sm text-gray-600">
                                            <Mail size={16} className="shrink-0 text-gray-400" />
                                            <span className="break-all">
                                                {booking.studentEmail || "No email provided"}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-2 text-sm text-gray-600">
                                            <Phone size={16} className="shrink-0 text-gray-400" />
                                            <span>
                                                {booking.studentPhone || "No phone provided"}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Session Details */}
                                    <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                        <div>
                                            <p className="flex items-center gap-2 text-xs text-gray-400">
                                                <CalendarDays size={15} />
                                                Session Date
                                            </p>
                                            <p className="mt-1 text-sm font-medium text-gray-800">
                                                {formatDate(booking.date)}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="flex items-center gap-2 text-xs text-gray-400">
                                                <Clock size={15} />
                                                Session Time
                                            </p>
                                            <p className="mt-1 text-sm font-medium text-gray-800">
                                                {formatTime(booking.startTime)} -{" "}
                                                {formatTime(booking.endTime)}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-gray-400">
                                                Session Duration
                                            </p>
                                            <p className="mt-1 text-sm font-medium text-gray-800">
                                                {booking.sessionDuration
                                                    ? `${booking.sessionDuration} minutes`
                                                    : "Not specified"}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-gray-400">
                                                Session Fee
                                            </p>
                                            <p className="mt-1 text-sm font-semibold text-gray-900">
                                                {formatCurrency(booking.sessionFee)}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Payment Submitted Notice */}
                                    {booking.status === "PAYMENT_SUBMITTED" && (
                                        <div className="mt-5 rounded-lg border border-purple-200 bg-purple-50 p-3 text-sm text-purple-800">
                                            The student has submitted payment proof.
                                            Review it in your Payments page to verify or reject the payment.
                                        </div>
                                    )}

                                    {/* Confirmed Session / Meeting Link */}
                                    {booking.status === "ACCEPTED" && (
                                        <div className="mt-5 rounded-lg border border-green-200 bg-green-50 p-4">
                                            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                                <div>
                                                    <p className="text-sm font-semibold text-green-900">
                                                        Confirmed Session
                                                    </p>

                                                    {booking.meetingLink ? (
                                                        <a
                                                            href={booking.meetingLink}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="mt-1 inline-flex items-center gap-2 break-all text-sm text-blue-700 underline"
                                                        >
                                                            <Video size={15} />
                                                            Open meeting link
                                                        </a>
                                                    ) : (
                                                        <p className="mt-1 text-sm text-green-800">
                                                            No meeting link added yet.
                                                        </p>
                                                    )}
                                                </div>

                                                <button
                                                    onClick={() => openMeetingLinkForm(booking)}
                                                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800"
                                                >
                                                    <LinkIcon size={15} />
                                                    {booking.meetingLink
                                                        ? "Update Link"
                                                        : "Add Meeting Link"}
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    {/* Meeting Link Form */}
                                    {meetingLinkBookingId === booking.id && (
                                        <form
                                            onSubmit={handleMeetingLinkSubmit}
                                            className="mt-5 rounded-lg border border-gray-200 bg-gray-50 p-4"
                                        >
                                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                                Meeting Link
                                            </label>

                                            <input
                                                type="url"
                                                value={meetingLink}
                                                onChange={(e) => setMeetingLink(e.target.value)}
                                                placeholder="https://meet.google.com/..."
                                                maxLength={2048}
                                                required
                                                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                            />

                                            <div className="mt-3 flex flex-wrap gap-2">
                                                <button
                                                    type="submit"
                                                    disabled={actionLoading === booking.id}
                                                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                                                >
                                                    {actionLoading === booking.id
                                                        ? "Saving..."
                                                        : "Save Meeting Link"}
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setMeetingLinkBookingId(null);
                                                        setMeetingLink("");
                                                    }}
                                                    className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </form>
                                    )}

                                    {/* Booking Actions */}
                                    {booking.status === "PENDING" && (
                                        <div className="mt-6 flex flex-wrap gap-3 border-t border-gray-100 pt-5">
                                            <button
                                                onClick={() =>
                                                    handleAccept(booking.id)
                                                }
                                                disabled={actionLoading === booking.id}
                                                className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
                                            >
                                                <CheckCircle size={16} />
                                                Accept
                                            </button>

                                            <button
                                                onClick={() =>
                                                    handleReject(booking.id)
                                                }
                                                disabled={actionLoading === booking.id}
                                                className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                                            >
                                                <XCircle size={16} />
                                                Reject
                                            </button>
                                        </div>
                                    )}

                                    {booking.status === "PAYMENT_PENDING" && (
                                        <div className="mt-6 flex flex-col justify-between gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center">
                                            <p className="text-sm text-gray-500">
                                                Waiting for the student to submit payment.
                                            </p>

                                            <button
                                                onClick={() =>
                                                    handleCancel(booking.id)
                                                }
                                                disabled={actionLoading === booking.id}
                                                className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                                            >
                                                <Ban size={16} />
                                                Cancel Booking
                                            </button>
                                        </div>
                                    )}

                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
