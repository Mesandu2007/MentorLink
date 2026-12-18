
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    CalendarDays,
    Clock,
    UserRound,
    Wallet,
    Video,
    XCircle,
    RefreshCw,
    ExternalLink,
} from "lucide-react";

import ProtectedRoute from "@/components/ProtectedRoute";
import Loading from "@/components/Loading";
import {
    getMyBookings,
    cancelBooking,
} from "@/services/bookingService";

const filters = [
    "ALL",
    "PENDING",
    "PAYMENT_PENDING",
    "PAYMENT_SUBMITTED",
    "ACCEPTED",
    "REJECTED",
    "CANCELLED",
];

const statusStyles = {
    PENDING: "bg-amber-100 text-amber-800",
    PAYMENT_PENDING: "bg-orange-100 text-orange-800",
    PAYMENT_SUBMITTED: "bg-blue-100 text-blue-800",
    ACCEPTED: "bg-green-100 text-green-800",
    REJECTED: "bg-red-100 text-red-800",
    CANCELLED: "bg-slate-200 text-slate-700",
};

const statusLabels = {
    PENDING: "Pending",
    PAYMENT_PENDING: "Payment Pending",
    PAYMENT_SUBMITTED: "Payment Submitted",
    ACCEPTED: "Accepted",
    REJECTED: "Rejected",
    CANCELLED: "Cancelled",
};

function formatDate(date) {
    if (!date) return "Date unavailable";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-LK", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
}

function formatTime(time) {
    if (!time) return "";

    const [hours, minutes] = time.split(":");

    return new Date(
        2000,
        0,
        1,
        Number(hours),
        Number(minutes)
    ).toLocaleTimeString("en-LK", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
    });
}

function formatFee(fee) {
    if (fee === null || fee === undefined) return "Not specified";

    return `LKR ${Number(fee).toLocaleString("en-LK")}`;
}

function getInitials(name) {
    if (!name) return "M";

    return name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase();
}

function MyBookingsContent() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [activeFilter, setActiveFilter] = useState("ALL");
    const [cancellingId, setCancellingId] = useState(null);
    const [actionError, setActionError] = useState("");

    const fetchBookings = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getMyBookings();
            setBookings(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load your bookings. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    // Filter bookings by status
    const filteredBookings = useMemo(() => {
        if (activeFilter === "ALL") {
            return bookings;
        }

        return bookings.filter(
            (booking) => booking.status === activeFilter
        );
    }, [bookings, activeFilter]);

    // Count bookings for each status
    const getCount = (status) => {
        if (status === "ALL") return bookings.length;

        return bookings.filter(
            (booking) => booking.status === status
        ).length;
    };

    // Student can cancel only PENDING and PAYMENT_PENDING bookings
    const canCancel = (status) => {
        return (
            status === "PENDING" ||
            status === "PAYMENT_PENDING"
        );
    };

    const handleCancel = async (bookingId) => {
        const confirmed = window.confirm(
            "Are you sure you want to cancel this booking?"
        );

        if (!confirmed) return;

        try {
            setCancellingId(bookingId);
            setActionError("");

            const updatedBooking = await cancelBooking(bookingId);

            setBookings((previousBookings) =>
                previousBookings.map((booking) =>
                    booking.id === bookingId
                        ? updatedBooking
                        : booking
                )
            );
        } catch (err) {
            setActionError(
                err.response?.data?.message ||
                "Unable to cancel this booking. Please try again."
            );
        } finally {
            setCancellingId(null);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Header */}
            <section className="bg-gradient-to-r from-indigo-700 to-violet-700 px-6 py-12 text-white">
                <div className="mx-auto max-w-7xl">
                    <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-indigo-200">
                        Student Dashboard
                    </p>

                    <h1 className="text-3xl font-bold md:text-4xl">
                        My Bookings
                    </h1>

                    <p className="mt-3 max-w-2xl text-indigo-100">
                        Manage your mentoring sessions, track booking
                        progress, and access your meeting links.
                    </p>
                </div>
            </section>

            <main className="mx-auto max-w-7xl px-6 py-10">
                {/* Booking Summary */}
                <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                        <p className="text-sm text-slate-500">
                            Total Bookings
                        </p>
                        <p className="mt-2 text-3xl font-bold text-slate-900">
                            {bookings.length}
                        </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                        <p className="text-sm text-slate-500">
                            Active Requests
                        </p>
                        <p className="mt-2 text-3xl font-bold text-amber-600">
                            {bookings.filter((booking) =>
                                [
                                    "PENDING",
                                    "PAYMENT_PENDING",
                                    "PAYMENT_SUBMITTED",
                                ].includes(booking.status)
                            ).length}
                        </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                        <p className="text-sm text-slate-500">
                            Accepted Sessions
                        </p>
                        <p className="mt-2 text-3xl font-bold text-green-600">
                            {
                                bookings.filter(
                                    (booking) =>
                                        booking.status === "ACCEPTED"
                                ).length
                            }
                        </p>
                    </div>
                </div>

                {/* Filter Section */}
                <section className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <h2 className="font-bold text-slate-900">
                            Filter Bookings
                        </h2>

                        <button
                            onClick={fetchBookings}
                            disabled={loading}
                            className="flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800 disabled:opacity-50"
                        >
                            <RefreshCw
                                size={16}
                                className={loading ? "animate-spin" : ""}
                            />
                            Refresh
                        </button>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {filters.map((filter) => (
                            <button
                                key={filter}
                                onClick={() => setActiveFilter(filter)}
                                className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                                    activeFilter === filter
                                        ? "bg-indigo-600 text-white"
                                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                }`}
                            >
                                {filter === "ALL"
                                    ? "All"
                                    : statusLabels[filter]}{" "}
                                ({getCount(filter)})
                            </button>
                        ))}
                    </div>
                </section>

                
                {actionError && (
                    <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        {actionError}
                    </div>
                )}

                
                {loading ? (
                    <Loading message="Loading your bookings..." />
                ) : error ? (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
                        <p className="text-sm text-red-700">{error}</p>

                        <button
                            onClick={fetchBookings}
                            className="mt-4 rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700"
                        >
                            Try Again
                        </button>
                    </div>
                ) : filteredBookings.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-indigo-50">
                            <CalendarDays
                                size={30}
                                className="text-indigo-600"
                            />
                        </div>

                        <h3 className="mt-5 text-lg font-bold text-slate-900">
                            {bookings.length === 0
                                ? "No bookings yet"
                                : "No bookings found"}
                        </h3>

                        <p className="mt-2 text-sm text-slate-500">
                            {bookings.length === 0
                                ? "Explore our mentors and book your first mentoring session."
                                : "There are no bookings with this status."}
                        </p>

                        {bookings.length === 0 && (
                            <Link
                                href="/student/browse-mentors"
                                className="mt-5 inline-flex rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
                            >
                                Browse Mentors
                            </Link>
                        )}
                    </div>
                ) : (
                    /* Booking Cards */
                    <div className="space-y-5">
                        {filteredBookings.map((booking) => (
                            <article
                                key={booking.id}
                                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
                            >
                                <div className="p-6">
                                    {/* Top Section */}
                                    <div className="flex flex-wrap items-start justify-between gap-4">
                                        <div className="flex items-center gap-4">
                                            {booking.mentorProfileImageUrl ? (
                                                <img
                                                    src={booking.mentorProfileImageUrl}
                                                    alt={booking.mentorName}
                                                    className="h-14 w-14 rounded-full border border-slate-200 object-cover"
                                                />
                                            ) : (
                                                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-100 text-lg font-bold text-indigo-700">
                                                    {getInitials(
                                                        booking.mentorName
                                                    )}
                                                </div>
                                            )}

                                            <div>
                                                <h3 className="text-lg font-bold text-slate-900">
                                                    {booking.mentorName}
                                                </h3>

                                                <p className="mt-1 text-xs text-slate-500">
                                                    Booking #{booking.id}
                                                </p>
                                            </div>
                                        </div>

                                        <span
                                            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                                                statusStyles[
                                                    booking.status
                                                ] ||
                                                "bg-slate-100 text-slate-700"
                                            }`}
                                        >
                                            {statusLabels[
                                                booking.status
                                            ] || booking.status}
                                        </span>
                                    </div>

                                    
                                    <div className="mt-6 grid grid-cols-1 gap-5 border-t border-slate-100 pt-5 sm:grid-cols-2 lg:grid-cols-4">
                                        <div className="flex items-start gap-3">
                                            <CalendarDays
                                                size={19}
                                                className="mt-0.5 text-indigo-600"
                                            />
                                            <div>
                                                <p className="text-xs text-slate-500">
                                                    Session Date
                                                </p>
                                                <p className="mt-1 text-sm font-semibold text-slate-800">
                                                    {formatDate(
                                                        booking.date
                                                    )}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-start gap-3">
                                            <Clock
                                                size={19}
                                                className="mt-0.5 text-indigo-600"
                                            />
                                            <div>
                                                <p className="text-xs text-slate-500">
                                                    Session Time
                                                </p>
                                                <p className="mt-1 text-sm font-semibold text-slate-800">
                                                    {formatTime(
                                                        booking.startTime
                                                    )}{" "}
                                                    -{" "}
                                                    {formatTime(
                                                        booking.endTime
                                                    )}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-start gap-3">
                                            <Wallet
                                                size={19}
                                                className="mt-0.5 text-indigo-600"
                                            />
                                            <div>
                                                <p className="text-xs text-slate-500">
                                                    Session Fee
                                                </p>
                                                <p className="mt-1 text-sm font-semibold text-slate-800">
                                                    {formatFee(
                                                        booking.sessionFee
                                                    )}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-start gap-3">
                                            <Clock
                                                size={19}
                                                className="mt-0.5 text-indigo-600"
                                            />
                                            <div>
                                                <p className="text-xs text-slate-500">
                                                    Duration
                                                </p>
                                                <p className="mt-1 text-sm font-semibold text-slate-800">
                                                    {booking.sessionDuration
                                                        ? `${booking.sessionDuration} minutes`
                                                        : "Not specified"}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                
                                    {booking.status === "ACCEPTED" && (
                                        <div className="mt-5 rounded-xl border border-green-200 bg-green-50 p-4">
                                            {booking.meetingLink ? (
                                                <div className="flex flex-wrap items-center justify-between gap-3">
                                                    <div className="flex items-center gap-2 text-sm font-semibold text-green-800">
                                                        <Video size={19} />
                                                        Meeting link available
                                                    </div>

                                                    <a
                                                        href={
                                                            booking.meetingLink
                                                        }
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
                                                    >
                                                        Join Meeting
                                                        <ExternalLink
                                                            size={15}
                                                        />
                                                    </a>
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-2 text-sm text-green-800">
                                                    <Video size={19} />
                                                    Your mentor has accepted
                                                    the booking. The meeting
                                                    link is not available yet.
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    
                                    {booking.status === "PAYMENT_PENDING" && (
                                        <div className="mt-5 rounded-xl border border-orange-200 bg-orange-50 p-4">
                                            <p className="text-sm font-semibold text-orange-800">
                                                Your booking has been accepted.
                                            </p>
                                            <p className="mt-1 text-sm text-orange-700">
                                                Complete the bank transfer and
                                                submit your payment receipt
                                                through the Payments page.
                                            </p>
                                            <Link
                                                href="/student/payments"
                                                className="mt-3 inline-block text-sm font-semibold text-orange-800 underline"
                                            >
                                                Go to Payments
                                            </Link>
                                        </div>
                                    )}

                                    {booking.status === "PAYMENT_SUBMITTED" && (
                                        <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
                                            Your payment receipt has been
                                            submitted and is awaiting mentor
                                            verification.
                                        </div>
                                    )}

                                    
                                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                                        <Link
                                            href={`/mentors/${booking.mentorId}`}
                                            className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                                        >
                                            <UserRound size={16} />
                                            View Mentor Profile
                                        </Link>

                                        {canCancel(booking.status) && (
                                            <button
                                                onClick={() =>
                                                    handleCancel(booking.id)
                                                }
                                                disabled={
                                                    cancellingId === booking.id
                                                }
                                                className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                <XCircle size={17} />
                                                {cancellingId === booking.id
                                                    ? "Cancelling..."
                                                    : "Cancel Booking"}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}

export default function MyBookingsPage() {
    return (
        <ProtectedRoute allowedRole="STUDENT">
            <MyBookingsContent />
        </ProtectedRoute>
    );
}
