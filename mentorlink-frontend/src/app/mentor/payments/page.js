
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
    RefreshCw,
    Receipt,
    UserRound,
    CalendarDays,
    Clock,
    ExternalLink,
    CheckCircle,
    XCircle,
    CreditCard,
} from "lucide-react";

import { getMentorBookings } from "@/services/bookingService";
import {
    getMentorPayment,
    verifyPayment,
    rejectPayment,
} from "@/services/paymentService";

const filters = [
    { label: "All Payments", value: "ALL" },
    { label: "Awaiting Verification", value: "SUBMITTED" },
    { label: "Verified", value: "VERIFIED" },
    { label: "Rejected", value: "REJECTED" },
];

const paymentStatusStyles = {
    SUBMITTED: "bg-amber-100 text-amber-800",
    VERIFIED: "bg-green-100 text-green-800",
    REJECTED: "bg-red-100 text-red-800",
};

const paymentStatusLabels = {
    SUBMITTED: "Awaiting Verification",
    VERIFIED: "Verified",
    REJECTED: "Rejected",
};

const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-LK", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
};

const formatDateTime = (dateTime) => {
    if (!dateTime) return "Not available";

    return new Date(dateTime).toLocaleString("en-LK", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
    });
};

const formatTime = (time) => {
    if (!time) return "Not available";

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

export default function MentorPaymentsPage() {
    const router = useRouter();

    const [payments, setPayments] = useState([]);
    const [activeFilter, setActiveFilter] = useState("ALL");

    const [isLoading, setIsLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const fetchPayments = useCallback(async () => {
        try {
            setIsLoading(true);
            setError("");

            // First, retrieve all bookings belonging to this mentor.
            const bookings = await getMentorBookings();

            // These booking statuses can have an associated payment record.
            const relevantBookings = (Array.isArray(bookings) ? bookings : [])
                .filter((booking) =>
                    ["PAYMENT_SUBMITTED", "ACCEPTED", "CANCELLED"].includes(
                        booking.status
                    )
                );

            // Retrieve each payment separately because the backend has
            // no endpoint that returns all mentor payments.
            const results = await Promise.allSettled(
                relevantBookings.map(async (booking) => {
                    const payment = await getMentorPayment(booking.id);

                    return {
                        ...payment,
                        bookingDate: booking.date,
                        startTime: booking.startTime,
                        endTime: booking.endTime,
                        sessionDuration: booking.sessionDuration,
                    };
                })
            );

            const successfulPayments = results
                .filter((result) => result.status === "fulfilled")
                .map((result) => result.value);

            setPayments(successfulPayments);

            // A failed individual lookup may simply mean that a cancelled
            // booking has no payment record.
            const failedLookups = results.filter(
                (result) => result.status === "rejected"
            );

            if (failedLookups.length > 0) {
                console.warn(
                    "Some booking payment records could not be retrieved:",
                    failedLookups
                );
            }
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setIsLoading(false);
        }
    }, []);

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

        fetchPayments();
    }, [router, fetchPayments]);

    const filteredPayments = useMemo(() => {
        if (activeFilter === "ALL") {
            return payments;
        }

        return payments.filter(
            (payment) => payment.status === activeFilter
        );
    }, [payments, activeFilter]);

    const getCount = (status) => {
        if (status === "ALL") return payments.length;

        return payments.filter(
            (payment) => payment.status === status
        ).length;
    };

    const handlePaymentAction = async (bookingId, action, message) => {
        try {
            setActionLoading(bookingId);
            setError("");
            setSuccess("");

            await action(bookingId);

            setSuccess(message);
            await fetchPayments();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setActionLoading(null);
        }
    };

    const handleVerify = (payment) => {
        const confirmed = window.confirm(
            `Verify the payment of ${formatCurrency(payment.amount)} from ${payment.studentName}?`
        );

        if (!confirmed) return;

        handlePaymentAction(
            payment.bookingId,
            verifyPayment,
            "Payment verified successfully. The booking is now confirmed."
        );
    };

    const handleReject = (payment) => {
        const confirmed = window.confirm(
            "Reject this payment? The booking will be cancelled and the availability slot released."
        );

        if (!confirmed) return;

        handlePaymentAction(
            payment.bookingId,
            rejectPayment,
            "Payment rejected and the booking cancelled."
        );
    };

    if (isLoading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <div className="text-center">
                    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />
                    <p className="mt-4 text-sm text-gray-500">
                        Loading payment records...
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
                            Payments
                        </h1>
                        <p className="mt-2 text-gray-500">
                            Review student payment submissions and manage verification.
                        </p>
                    </div>

                    <button
                        onClick={fetchPayments}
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

                {/* Summary cards */}
                <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
                    <div className="rounded-xl border border-gray-200 bg-white p-5">
                        <p className="text-sm text-gray-500">Total Payments</p>
                        <p className="mt-2 text-2xl font-bold text-gray-900">
                            {payments.length}
                        </p>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white p-5">
                        <p className="text-sm text-gray-500">Awaiting Verification</p>
                        <p className="mt-2 text-2xl font-bold text-amber-600">
                            {getCount("SUBMITTED")}
                        </p>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white p-5">
                        <p className="text-sm text-gray-500">Verified</p>
                        <p className="mt-2 text-2xl font-bold text-green-600">
                            {getCount("VERIFIED")}
                        </p>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white p-5">
                        <p className="text-sm text-gray-500">Rejected</p>
                        <p className="mt-2 text-2xl font-bold text-red-600">
                            {getCount("REJECTED")}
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

                {/* Payment records */}
                {filteredPayments.length === 0 ? (
                    <div className="rounded-xl border border-gray-200 bg-white px-6 py-16 text-center">
                        <CreditCard
                            size={42}
                            className="mx-auto text-gray-300"
                        />

                        <h2 className="mt-4 text-lg font-semibold text-gray-800">
                            No payments found
                        </h2>

                        <p className="mt-2 text-sm text-gray-500">
                            Payment records in this category will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-5">
                        {filteredPayments.map((payment) => (
                            <div
                                key={payment.id}
                                className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
                            >
                                <div className="p-5 sm:p-6">

                                    {/* Payment header */}
                                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                                        <div>
                                            <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                                                Payment #{payment.id}
                                            </p>

                                            <h2 className="mt-1 text-lg font-semibold text-gray-900">
                                                {payment.studentName || "Student"}
                                            </h2>

                                            <p className="mt-1 text-sm text-gray-500">
                                                Booking #{payment.bookingId}
                                            </p>
                                        </div>

                                        <span
                                            className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${
                                                paymentStatusStyles[payment.status] ||
                                                "bg-gray-100 text-gray-700"
                                            }`}
                                        >
                                            {paymentStatusLabels[payment.status] ||
                                                payment.status}
                                        </span>
                                    </div>

                                    {/* Payment details */}
                                    <div className="mt-5 grid gap-4 border-b border-gray-100 pb-5 sm:grid-cols-2 lg:grid-cols-4">
                                        <div>
                                            <p className="text-xs text-gray-400">
                                                Student
                                            </p>
                                            <p className="mt-1 flex items-center gap-2 text-sm font-medium text-gray-800">
                                                <UserRound size={15} className="text-gray-400" />
                                                {payment.studentName || "Not available"}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-gray-400">
                                                Amount
                                            </p>
                                            <p className="mt-1 text-sm font-semibold text-gray-900">
                                                {formatCurrency(payment.amount)}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-gray-400">
                                                Payment Reference
                                            </p>
                                            <p className="mt-1 break-all text-sm font-medium text-gray-800">
                                                {payment.paymentReference || "Not available"}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-gray-400">
                                                Submitted At
                                            </p>
                                            <p className="mt-1 text-sm font-medium text-gray-800">
                                                {formatDateTime(payment.submittedAt)}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Booking details */}
                                    {(payment.bookingDate || payment.startTime) && (
                                        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm text-gray-600">
                                            {payment.bookingDate && (
                                                <p className="flex items-center gap-2">
                                                    <CalendarDays size={16} className="text-gray-400" />
                                                    {formatDate(payment.bookingDate)}
                                                </p>
                                            )}

                                            {payment.startTime && payment.endTime && (
                                                <p className="flex items-center gap-2">
                                                    <Clock size={16} className="text-gray-400" />
                                                    {formatTime(payment.startTime)} -{" "}
                                                    {formatTime(payment.endTime)}
                                                </p>
                                            )}
                                        </div>
                                    )}

                                    {/* Payment receipt */}
                                    {payment.paymentProofUrl && (
                                        <div className="mt-5 rounded-lg border border-gray-200 bg-gray-50 p-4">
                                            <div className="mb-3 flex items-center gap-2">
                                                <Receipt size={17} className="text-gray-500" />
                                                <p className="text-sm font-semibold text-gray-800">
                                                    Payment Receipt
                                                </p>
                                            </div>

                                            <a
                                                href={payment.paymentProofUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800"
                                            >
                                                View uploaded receipt
                                                <ExternalLink size={15} />
                                            </a>

                                            <a
                                                href={payment.paymentProofUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="mt-3 block w-fit"
                                            >
                                                <img
                                                    src={payment.paymentProofUrl}
                                                    alt={`Payment receipt for booking ${payment.bookingId}`}
                                                    className="max-h-64 max-w-full rounded-lg border border-gray-200 object-contain"
                                                />
                                            </a>
                                        </div>
                                    )}

                                    {/* Verify / Reject actions */}
                                    {payment.status === "SUBMITTED" && (
                                        <div className="mt-6 flex flex-wrap gap-3 border-t border-gray-100 pt-5">
                                            <button
                                                onClick={() => handleVerify(payment)}
                                                disabled={actionLoading === payment.bookingId}
                                                className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
                                            >
                                                <CheckCircle size={16} />
                                                {actionLoading === payment.bookingId
                                                    ? "Processing..."
                                                    : "Verify Payment"}
                                            </button>

                                            <button
                                                onClick={() => handleReject(payment)}
                                                disabled={actionLoading === payment.bookingId}
                                                className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                                            >
                                                <XCircle size={16} />
                                                Reject Payment
                                            </button>
                                        </div>
                                    )}

                                    {payment.status === "VERIFIED" && (
                                        <div className="mt-5 flex items-center gap-2 text-sm font-medium text-green-700">
                                            <CheckCircle size={17} />
                                            Payment verified successfully.
                                        </div>
                                    )}

                                    {payment.status === "REJECTED" && (
                                        <div className="mt-5 flex items-center gap-2 text-sm font-medium text-red-700">
                                            <XCircle size={17} />
                                            Payment rejected. The related booking was cancelled.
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
