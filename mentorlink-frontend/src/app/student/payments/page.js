
"use client";

import { useEffect, useState, useRef } from "react";
import {
    CreditCard,
    Landmark,
    Upload,
    Clock,
    CheckCircle2,
    XCircle,
    ExternalLink,
    AlertCircle,
    RefreshCw,
    Receipt,
} from "lucide-react";

import ProtectedRoute from "@/components/ProtectedRoute";
import Loading from "@/components/Loading";

import { getMyBookings } from "@/services/bookingService";
import {
    submitPayment,
    getStudentPayment,
    getMentorBankDetails,
} from "@/services/paymentService";


const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });
};

const formatAmount = (amount) => {
    return new Intl.NumberFormat("en-LK", {
        style: "currency",
        currency: "LKR",
        minimumFractionDigits: 2,
    }).format(Number(amount || 0));
};

const getErrorMessage = (error) => {
    return (
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Something went wrong. Please try again."
    );
};


function StatusBadge({ status }) {
    const styles = {
        PAYMENT_PENDING: "bg-amber-100 text-amber-700",
        PAYMENT_SUBMITTED: "bg-blue-100 text-blue-700",
        ACCEPTED: "bg-green-100 text-green-700",
        CANCELLED: "bg-red-100 text-red-700",
    };

    const labels = {
        PAYMENT_PENDING: "Payment Required",
        PAYMENT_SUBMITTED: "Awaiting Verification",
        ACCEPTED: "Payment Verified",
        CANCELLED: "Cancelled",
    };

    return (
        <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                styles[status] || "bg-gray-100 text-gray-600"
            }`}
        >
            {labels[status] || status}
        </span>
    );
}


function PaymentCard({ item, onPaymentSubmitted }) {
    const [paymentReference, setPaymentReference] = useState("");
    const [paymentProof, setPaymentProof] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const fileInputRef = useRef(null);

    const booking = item.booking;
    const payment = item.payment;
    const bankDetails = item.bankDetails;

    const canViewBankDetails = [
        "PAYMENT_PENDING",
        "PAYMENT_SUBMITTED",
    ].includes(booking.status);

    const canSubmitPayment = booking.status === "PAYMENT_PENDING";

    const isSubmitted = booking.status === "PAYMENT_SUBMITTED";

    const isVerified = booking.status === "ACCEPTED";

    const isRejected =
        booking.status === "CANCELLED" &&
        payment?.status === "REJECTED";

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        if (!paymentReference.trim()) {
            setError("Please enter your payment reference.");
            return;
        }

        if (paymentReference.trim().length > 100) {
            setError("Payment reference cannot exceed 100 characters.");
            return;
        }

        if (!paymentProof) {
            setError("Please upload your payment receipt.");
            return;
        }

        setSubmitting(true);

        try {
            const response = await submitPayment(
                booking.id,
                paymentReference.trim(),
                paymentProof
            );

            onPaymentSubmitted(booking.id, response);

            setPaymentReference("");
            setPaymentProof(null);

            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

            {/* Booking header */}
            <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                        Booking #{booking.id}
                    </p>

                    <h3 className="mt-1 text-lg font-bold text-gray-900">
                        {booking.mentorName}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                        {formatDate(booking.date)} · {booking.startTime}
                    </p>
                </div>

                <StatusBadge status={booking.status} />
            </div>

            <div className="space-y-6 p-5">

                {/* Amount */}
                <div className="flex items-center justify-between rounded-xl bg-indigo-50 p-4">
                    <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-white p-2 text-indigo-600">
                            <CreditCard size={21} />
                        </div>

                        <div>
                            <p className="text-sm text-gray-600">
                                Session Fee
                            </p>
                            <p className="text-xs text-gray-500">
                                Payment amount
                            </p>
                        </div>
                    </div>

                    <p className="text-lg font-bold text-indigo-700">
                        {formatAmount(booking.sessionFee)}
                    </p>
                </div>


                {/* Bank details */}
                {canViewBankDetails && (
                    <section>
                        <div className="mb-3 flex items-center gap-2">
                            <Landmark className="text-indigo-600" size={20} />

                            <h4 className="font-semibold text-gray-900">
                                Mentor Bank Details
                            </h4>
                        </div>

                        {bankDetails ? (
                            <div className="space-y-3 rounded-xl border border-gray-200 bg-gray-50 p-4">
                                <div>
                                    <p className="text-xs text-gray-500">
                                        Bank Name
                                    </p>
                                    <p className="font-semibold text-gray-900">
                                        {bankDetails.bankName}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-gray-500">
                                        Account Holder
                                    </p>
                                    <p className="font-semibold text-gray-900">
                                        {bankDetails.accountName}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-gray-500">
                                        Account Number
                                    </p>
                                    <p className="break-all font-semibold text-gray-900">
                                        {bankDetails.accountNumber}
                                    </p>
                                </div>

                                <p className="border-t border-gray-200 pt-3 text-xs text-gray-500">
                                    Transfer the exact session fee to this
                                    account and upload your payment receipt.
                                </p>
                            </div>
                        ) : (
                            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                                {item.bankDetailsError ||
                                    "Bank details are currently unavailable. Please try again later or contact the mentor."}
                            </div>
                        )}
                    </section>
                )}


                {/* Submit payment form */}
                {canSubmitPayment && (
                    <section>
                        <div className="mb-3 flex items-center gap-2">
                            <Receipt className="text-indigo-600" size={20} />

                            <h4 className="font-semibold text-gray-900">
                                Submit Your Payment
                            </h4>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">

                            <div>
                                <label
                                    htmlFor={`reference-${booking.id}`}
                                    className="mb-2 block text-sm font-medium text-gray-700"
                                >
                                    Payment Reference
                                </label>

                                <input
                                    id={`reference-${booking.id}`}
                                    type="text"
                                    maxLength={100}
                                    value={paymentReference}
                                    onChange={(e) =>
                                        setPaymentReference(e.target.value)
                                    }
                                    placeholder="Enter your bank transaction reference"
                                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor={`proof-${booking.id}`}
                                    className="mb-2 block text-sm font-medium text-gray-700"
                                >
                                    Payment Receipt
                                </label>

                                <div className="rounded-xl border-2 border-dashed border-gray-300 p-5 text-center transition hover:border-indigo-400">
                                    <Upload
                                        className="mx-auto text-gray-400"
                                        size={28}
                                    />

                                    <p className="mt-2 text-sm font-medium text-gray-700">
                                        Upload your payment receipt
                                    </p>

                                    <p className="mt-1 text-xs text-gray-500">
                                        Select an image or PDF file
                                    </p>

                                    <input
                                        ref={fileInputRef}
                                        id={`proof-${booking.id}`}
                                        type="file"
                                        accept="image/*,.pdf"
                                        onChange={(e) =>
                                            setPaymentProof(
                                                e.target.files?.[0] || null
                                            )
                                        }
                                        className="mt-4 block w-full cursor-pointer text-sm text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:font-medium file:text-indigo-700 hover:file:bg-indigo-100"
                                    />

                                    {paymentProof && (
                                        <p className="mt-3 break-all text-sm font-medium text-indigo-700">
                                            Selected: {paymentProof.name}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {error && (
                                <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                                    <AlertCircle
                                        size={18}
                                        className="mt-0.5 shrink-0"
                                    />
                                    <p>{error}</p>
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={submitting || !bankDetails}
                                className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {submitting ? (
                                    <>
                                        <RefreshCw
                                            size={18}
                                            className="animate-spin"
                                        />
                                        Submitting Payment...
                                    </>
                                ) : (
                                    <>
                                        <Upload size={18} />
                                        Submit Payment
                                    </>
                                )}
                            </button>
                        </form>
                    </section>
                )}


                {/* Payment submitted */}
                {isSubmitted && (
                    <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4">
                        <Clock className="mt-0.5 shrink-0 text-blue-600" />

                        <div>
                            <h4 className="font-semibold text-blue-800">
                                Payment Submitted
                            </h4>

                            <p className="mt-1 text-sm text-blue-700">
                                Your receipt has been submitted successfully.
                                Your mentor needs to verify the payment.
                            </p>
                        </div>
                    </div>
                )}


                {/* Verified payment */}
                {isVerified && (
                    <div className="rounded-xl border border-green-200 bg-green-50 p-4">
                        <div className="flex items-center gap-2">
                            <CheckCircle2 className="text-green-600" />

                            <h4 className="font-semibold text-green-800">
                                Payment Verified
                            </h4>
                        </div>

                        <p className="mt-2 text-sm text-green-700">
                            Your mentor has verified your payment. Your
                            booking is confirmed.
                        </p>
                    </div>
                )}


                {/* Rejected payment */}
                {isRejected && (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                        <div className="flex items-center gap-2">
                            <XCircle className="text-red-600" />

                            <h4 className="font-semibold text-red-800">
                                Payment Rejected
                            </h4>
                        </div>

                        <p className="mt-2 text-sm text-red-700">
                            Your mentor rejected this payment and the booking
                            was cancelled. You cannot resubmit payment for
                            this booking. You may create a new booking.
                        </p>
                    </div>
                )}


                {/* Payment information */}
                {payment && (
                    <section className="border-t border-gray-100 pt-4">
                        <h4 className="mb-3 font-semibold text-gray-900">
                            Payment Information
                        </h4>

                        <div className="space-y-3 text-sm">
                            <div className="flex justify-between gap-4">
                                <span className="text-gray-500">
                                    Payment Reference
                                </span>

                                <span className="break-all text-right font-medium text-gray-900">
                                    {payment.paymentReference}
                                </span>
                            </div>

                            <div className="flex justify-between gap-4">
                                <span className="text-gray-500">
                                    Payment Status
                                </span>

                                <span className="font-semibold text-gray-900">
                                    {payment.status}
                                </span>
                            </div>

                            {payment.submittedAt && (
                                <div className="flex justify-between gap-4">
                                    <span className="text-gray-500">
                                        Submitted At
                                    </span>

                                    <span className="text-right text-gray-900">
                                        {new Date(
                                            payment.submittedAt
                                        ).toLocaleString()}
                                    </span>
                                </div>
                            )}

                            {payment.paymentProofUrl && (
                                <a
                                    href={payment.paymentProofUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 font-semibold text-indigo-600 hover:text-indigo-800"
                                >
                                    <Receipt size={17} />
                                    View Payment Receipt
                                    <ExternalLink size={15} />
                                </a>
                            )}
                        </div>
                    </section>
                )}
            </div>
        </div>
    );
}


function StudentPaymentsContent() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pageError, setPageError] = useState("");

    const fetchPayments = async () => {
        setLoading(true);
        setPageError("");

        try {
            const bookings = await getMyBookings();

            const paymentItems = await Promise.all(
                bookings.map(async (booking) => {
                    let payment = null;
                    let bankDetails = null;
                    let bankDetailsError = "";

                    const shouldFetchPayment = [
                        "PAYMENT_SUBMITTED",
                        "ACCEPTED",
                        "CANCELLED",
                    ].includes(booking.status);

                    const shouldFetchBankDetails = [
                        "PAYMENT_PENDING",
                        "PAYMENT_SUBMITTED",
                    ].includes(booking.status);

                    if (shouldFetchPayment) {
                        try {
                            payment = await getStudentPayment(booking.id);
                        } catch {
                            // A cancelled booking might not have a payment record.
                            payment = null;
                        }
                    }

                    if (shouldFetchBankDetails) {
                        try {
                            bankDetails = await getMentorBankDetails(
                                booking.id
                            );
                        } catch (error) {
                            bankDetailsError = getErrorMessage(error);
                        }
                    }

                    return {
                        booking,
                        payment,
                        bankDetails,
                        bankDetailsError,
                    };
                })
            );

            setItems(paymentItems);
        } catch (error) {
            setPageError(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPayments();
    }, []);

    const handlePaymentSubmitted = (bookingId, payment) => {
        setItems((currentItems) =>
            currentItems.map((item) =>
                item.booking.id === bookingId
                    ? {
                          ...item,
                          payment,
                          booking: {
                              ...item.booking,
                              status: "PAYMENT_SUBMITTED",
                          },
                      }
                    : item
            )
        );
    };

    const pendingCount = items.filter(
        (item) => item.booking.status === "PAYMENT_PENDING"
    ).length;

    const submittedCount = items.filter(
        (item) => item.booking.status === "PAYMENT_SUBMITTED"
    ).length;

    const verifiedCount = items.filter(
        (item) => item.payment?.status === "VERIFIED"
    ).length;

    const rejectedCount = items.filter(
        (item) => item.payment?.status === "REJECTED"
    ).length;

    const totalVerified = items
        .filter((item) => item.payment?.status === "VERIFIED")
        .reduce(
            (total, item) => total + Number(item.payment.amount || 0),
            0
        );

    const relevantItems = items.filter((item) =>
        [
            "PAYMENT_PENDING",
            "PAYMENT_SUBMITTED",
            "ACCEPTED",
        ].includes(item.booking.status) ||
        item.payment?.status === "REJECTED"
    );

    if (loading) {
        return <Loading message="Loading your payments..." />;
    }

    return (
        <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-6xl">

                {/* Page heading */}
                <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-sm font-semibold text-indigo-600">
                            STUDENT PORTAL
                        </p>

                        <h1 className="mt-2 text-3xl font-bold text-gray-900">
                            My Payments
                        </h1>

                        <p className="mt-2 text-gray-600">
                            Manage your session payments and track payment
                            verification.
                        </p>
                    </div>

                    <button
                        onClick={fetchPayments}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>
                </div>


                {/* Error */}
                {pageError && (
                    <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
                        <AlertCircle className="mt-0.5 shrink-0" />

                        <div>
                            <p className="font-semibold">
                                Unable to load payments
                            </p>
                            <p className="mt-1 text-sm">{pageError}</p>
                        </div>
                    </div>
                )}


                {/* Payment statistics */}
                <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-xl border border-gray-200 bg-white p-5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-gray-500">
                                Payment Required
                            </p>
                            <CreditCard className="text-amber-500" />
                        </div>

                        <p className="mt-3 text-3xl font-bold text-gray-900">
                            {pendingCount}
                        </p>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white p-5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-gray-500">
                                Awaiting Verification
                            </p>
                            <Clock className="text-blue-500" />
                        </div>

                        <p className="mt-3 text-3xl font-bold text-gray-900">
                            {submittedCount}
                        </p>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white p-5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-gray-500">
                                Verified Payments
                            </p>
                            <CheckCircle2 className="text-green-500" />
                        </div>

                        <p className="mt-3 text-3xl font-bold text-gray-900">
                            {verifiedCount}
                        </p>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white p-5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-gray-500">
                                Total Verified
                            </p>
                            <Landmark className="text-indigo-500" />
                        </div>

                        <p className="mt-3 text-2xl font-bold text-gray-900">
                            {formatAmount(totalVerified)}
                        </p>
                    </div>
                </div>


                {/* Payment cards */}
                <div>
                    <div className="mb-5 flex items-center justify-between">
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">
                                Payment Details
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                Payments linked to your mentorship bookings.
                            </p>
                        </div>

                        <span className="rounded-full bg-gray-200 px-3 py-1 text-xs font-semibold text-gray-700">
                            {relevantItems.length} bookings
                        </span>
                    </div>

                    {relevantItems.length > 0 ? (
                        <div className="space-y-5">
                            {relevantItems.map((item) => (
                                <PaymentCard
                                    key={item.booking.id}
                                    item={item}
                                    onPaymentSubmitted={handlePaymentSubmitted}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center">
                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                                <CreditCard size={30} />
                            </div>

                            <h3 className="mt-5 text-lg font-bold text-gray-900">
                                No payments available
                            </h3>

                            <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
                                When a mentor accepts one of your booking
                                requests, the payment details will appear here.
                            </p>
                        </div>
                    )}
                </div>


                {/* Rejected payment count */}
                {rejectedCount > 0 && (
                    <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4">
                        <p className="text-sm text-red-700">
                            You have {rejectedCount} rejected payment
                            {rejectedCount !== 1 ? "s" : ""}. These bookings
                            have been cancelled.
                        </p>
                    </div>
                )}

            </div>
        </div>
    );
}


export default function StudentPaymentsPage() {
    return (
        <ProtectedRoute allowedRole="STUDENT">
            <StudentPaymentsContent />
        </ProtectedRoute>
    );
}
