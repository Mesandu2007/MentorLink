
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
    CalendarDays,
    CalendarCheck,
    Clock,
    Wallet,
    ArrowRight,
    BookOpen,
    Users,
    CreditCard,
    AlertCircle,
    RefreshCw,
    Video,
    CheckCircle2,
    XCircle,
    Hourglass,
} from "lucide-react";

import ProtectedRoute from "@/components/ProtectedRoute";
import Loading from "@/components/Loading";

import { getStudentDashboard } from "@/services/studentService";


function StudentDashboardContent() {

    const [dashboard, setDashboard] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");



    const fetchDashboard = async () => {

        try {

            setIsLoading(true);
            setError("");

            const data = await getStudentDashboard();

            setDashboard(data);

        } catch (err) {

            console.error("Dashboard fetch error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load your dashboard. Please try again."
            );

        } finally {

            setIsLoading(false);

        }
    };


    useEffect(() => {

        fetchDashboard();

    }, []);


    
    const formatCurrency = (amount) => {

        return `LKR ${Number(amount || 0).toLocaleString("en-LK", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;

    };


    
    const formatDate = (date) => {

        if (!date) return "Date unavailable";

        const parsedDate = new Date(`${date}T00:00:00`);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Date unavailable";
        }

        return parsedDate.toLocaleDateString("en-LK", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });

    };


    
    const formatTime = (time) => {

        if (!time) return "";

        const [hours, minutes] = time.split(":");

        const parsedHours = Number(hours);

        if (Number.isNaN(parsedHours) || Number.isNaN(Number(minutes))) {
            return time;
        }

        const period = parsedHours >= 12 ? "PM" : "AM";

        const formattedHours = parsedHours % 12 || 12;

        return `${formattedHours}:${minutes} ${period}`;

    };


    
    const getStatusStyle = (status) => {

        const styles = {

            PENDING: "bg-yellow-100 text-yellow-700",

            PAYMENT_PENDING: "bg-orange-100 text-orange-700",

            PAYMENT_SUBMITTED: "bg-blue-100 text-blue-700",

            ACCEPTED: "bg-green-100 text-green-700",

            REJECTED: "bg-red-100 text-red-700",

            CANCELLED: "bg-gray-100 text-gray-600",

        };

        return styles[status] || "bg-gray-100 text-gray-600";

    };


    
    const getStatusLabel = (status) => {

        const labels = {

            PENDING: "Pending",

            PAYMENT_PENDING: "Payment Pending",

            PAYMENT_SUBMITTED: "Payment Submitted",

            ACCEPTED: "Accepted",

            REJECTED: "Rejected",

            CANCELLED: "Cancelled",

        };

        return labels[status] || status || "Unknown";

    };


    // Reusable statistics card
    const StatCard = ({
        title,
        value,
        description,
        icon: Icon,
        color,
    }) => {

        const colorStyles = {

            indigo: "bg-indigo-50 text-indigo-600",

            orange: "bg-orange-50 text-orange-600",

            green: "bg-green-50 text-green-600",

            blue: "bg-blue-50 text-blue-600",

            purple: "bg-purple-50 text-purple-600",

        };

        return (

            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">

                <div className="flex items-start justify-between">

                    <div>

                        <p className="text-sm font-medium text-gray-500">
                            {title}
                        </p>

                        <h3 className="mt-3 text-3xl font-bold text-gray-900">
                            {value}
                        </h3>

                    </div>

                    <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${colorStyles[color]}`}>

                        <Icon size={23} />

                    </div>

                </div>

                <p className="mt-4 text-xs text-gray-500">
                    {description}
                </p>

            </div>

        );

    };


    // Loading state
    if (isLoading) {

        return <Loading message="Loading your dashboard..." />;

    }


    // Error state
    if (error) {

        return (

            <div className="flex min-h-[65vh] items-center justify-center px-6">

                <div className="max-w-md text-center">

                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500">

                        <AlertCircle size={32} />

                    </div>

                    <h2 className="mt-5 text-xl font-bold text-gray-900">
                        Something went wrong
                    </h2>

                    <p className="mt-3 text-sm leading-6 text-gray-500">
                        {error}
                    </p>

                    <button
                        onClick={fetchDashboard}
                        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700"
                    >

                        <RefreshCw size={17} />
                        Try Again

                    </button>

                </div>

            </div>

        );

    }


    // Dashboard data
    const {
        studentName,
        totalBookings = 0,
        pendingBookings = 0,
        paymentPendingBookings = 0,
        paymentSubmittedBookings = 0,
        upcomingSessions = 0,
        totalPayments = 0,
        recentBookings = [],
        upcomingBookings = [],
    } = dashboard || {};


    return (

        <main className="min-h-screen bg-gray-50">

            <div className="mx-auto max-w-7xl px-5 py-10 sm:px-6 lg:px-8">


                {/* WELCOME SECTION */}

                <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-purple-700 px-7 py-9 shadow-lg sm:px-10 sm:py-11">

                    <div className="relative z-10 max-w-2xl">

                        <p className="text-sm font-medium text-indigo-200">
                            STUDENT DASHBOARD
                        </p>

                        <h1 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">

                            Welcome back, {studentName || "Student"}!

                        </h1>

                        <p className="mt-4 max-w-xl text-sm leading-7 text-indigo-100 sm:text-base">

                            Continue your learning journey. Explore mentors,
                            manage your bookings and keep track of your
                            upcoming mentoring sessions.

                        </p>

                        <Link
                            href="/student/browse-mentors"
                            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
                        >

                            Explore Mentors

                            <ArrowRight size={18} />

                        </Link>

                    </div>


                    {/* Decorative icon */}

                    <div className="absolute -right-8 -top-8 hidden h-64 w-64 items-center justify-center rounded-full bg-white/10 lg:flex">

                        <BookOpen
                            size={125}
                            className="text-white/30"
                        />

                    </div>

                </section>


                {/* STATISTICS */}

                <section className="mt-10">

                    <div className="mb-5">

                        <h2 className="text-xl font-bold text-gray-900">
                            Your Overview
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            A summary of your mentoring activity.
                        </p>

                    </div>


                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

                        <StatCard
                            title="Total Bookings"
                            value={totalBookings}
                            description="All your booking requests"
                            icon={CalendarCheck}
                            color="indigo"
                        />

                        <StatCard
                            title="Pending Requests"
                            value={pendingBookings}
                            description="Waiting for mentor response"
                            icon={Clock}
                            color="orange"
                        />

                        <StatCard
                            title="Upcoming Sessions"
                            value={upcomingSessions}
                            description="Accepted future sessions"
                            icon={CalendarDays}
                            color="green"
                        />

                        <StatCard
                            title="Verified Payments"
                            value={formatCurrency(totalPayments)}
                            description="Total verified payment amount"
                            icon={Wallet}
                            color="blue"
                        />

                    </div>

                </section>


                {/* BOOKING STATUS SUMMARY */}

                <section className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">

                    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

                        <div className="flex items-center gap-3">

                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-600">

                                <Hourglass size={22} />

                            </div>

                            <div>

                                <h3 className="font-bold text-gray-900">
                                    Payment Pending
                                </h3>

                                <p className="text-xs text-gray-500">
                                    Awaiting your payment submission
                                </p>

                            </div>

                        </div>

                        <p className="mt-5 text-3xl font-bold text-gray-900">
                            {paymentPendingBookings}
                        </p>

                        <Link
                            href="/student/payments"
                            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                        >

                            View Payments

                            <ArrowRight size={16} />

                        </Link>

                    </div>


                    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

                        <div className="flex items-center gap-3">

                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">

                                <CreditCard size={22} />

                            </div>

                            <div>

                                <h3 className="font-bold text-gray-900">
                                    Payment Submitted
                                </h3>

                                <p className="text-xs text-gray-500">
                                    Waiting for mentor verification
                                </p>

                            </div>

                        </div>

                        <p className="mt-5 text-3xl font-bold text-gray-900">
                            {paymentSubmittedBookings}
                        </p>

                        <Link
                            href="/student/payments"
                            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                        >

                            Check Payment Status

                            <ArrowRight size={16} />

                        </Link>

                    </div>

                </section>


                {/* UPCOMING SESSIONS */}

                <section className="mt-10">

                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

                        <div>

                            <h2 className="text-xl font-bold text-gray-900">
                                Upcoming Sessions
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                Your next confirmed mentoring sessions.
                            </p>

                        </div>

                        <Link
                            href="/student/bookings"
                            className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                        >

                            View All

                            <ArrowRight size={16} />

                        </Link>

                    </div>


                    {upcomingBookings.length === 0 ? (

                        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-12 text-center">

                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">

                                <CalendarDays size={27} />

                            </div>

                            <h3 className="mt-4 font-bold text-gray-900">
                                No Upcoming Sessions
                            </h3>

                            <p className="mx-auto mt-2 max-w-sm text-sm text-gray-500">

                                You don't have any confirmed upcoming
                                sessions yet. Explore mentors and find
                                someone to learn from.

                            </p>

                            <Link
                                href="/student/browse-mentors"
                                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
                            >

                                Find a Mentor

                                <ArrowRight size={17} />

                            </Link>

                        </div>

                    ) : (

                        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

                            {upcomingBookings.map((booking) => (

                                <div
                                    key={booking.bookingId}
                                    className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:shadow-md"
                                >

                                    <div className="flex items-start justify-between gap-4">

                                        <div className="flex items-center gap-3">

                                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">

                                                <Users size={23} />

                                            </div>

                                            <div>

                                                <h3 className="font-bold text-gray-900">
                                                    {booking.mentorName || "Mentor"}
                                                </h3>

                                                <p className="mt-1 text-xs text-gray-500">
                                                    Booking #{booking.bookingId}
                                                </p>

                                            </div>

                                        </div>

                                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(booking.status)}`}>

                                            {getStatusLabel(booking.status)}

                                        </span>

                                    </div>


                                    <div className="mt-6 space-y-3 border-t border-gray-100 pt-5">

                                        <div className="flex items-center gap-3 text-sm text-gray-600">

                                            <CalendarDays
                                                size={18}
                                                className="text-indigo-500"
                                            />

                                            {formatDate(booking.date)}

                                        </div>


                                        <div className="flex items-center gap-3 text-sm text-gray-600">

                                            <Clock
                                                size={18}
                                                className="text-indigo-500"
                                            />

                                            {formatTime(booking.startTime)}
                                            {" - "}
                                            {formatTime(booking.endTime)}

                                        </div>

                                    </div>


                                    {booking.meetingLink && (

                                        <a
                                            href={booking.meetingLink}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
                                        >

                                            <Video size={18} />

                                            Join Meeting

                                        </a>

                                    )}

                                </div>

                            ))}

                        </div>

                    )}

                </section>


                {/* RECENT BOOKINGS */}

                <section className="mt-10">

                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

                        <div>

                            <h2 className="text-xl font-bold text-gray-900">
                                Recent Bookings
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                Your latest booking requests and updates.
                            </p>

                        </div>

                        <Link
                            href="/student/bookings"
                            className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                        >

                            View All

                            <ArrowRight size={16} />

                        </Link>

                    </div>


                    {recentBookings.length === 0 ? (

                        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-12 text-center">

                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-gray-500">

                                <BookOpen size={27} />

                            </div>

                            <h3 className="mt-4 font-bold text-gray-900">
                                No Bookings Yet
                            </h3>

                            <p className="mt-2 text-sm text-gray-500">
                                Your booking activity will appear here.
                            </p>

                            <Link
                                href="/student/browse-mentors"
                                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
                            >

                                Browse Mentors

                                <ArrowRight size={17} />

                            </Link>

                        </div>

                    ) : (

                        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

                            <div className="overflow-x-auto">

                                <table className="w-full min-w-[650px] text-left">

                                    <thead className="bg-gray-50">

                                        <tr>

                                            <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                                                Mentor
                                            </th>

                                            <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                                                Session Date
                                            </th>

                                            <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                                                Amount
                                            </th>

                                            <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                                                Booking Status
                                            </th>

                                            <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                                                Payment
                                            </th>

                                        </tr>

                                    </thead>


                                    <tbody className="divide-y divide-gray-100">

                                        {recentBookings.map((booking) => (

                                            <tr
                                                key={booking.bookingId}
                                                className="transition hover:bg-gray-50"
                                            >

                                                <td className="px-6 py-5">

                                                    <div className="font-semibold text-gray-900">
                                                        {booking.mentorName || "Mentor"}
                                                    </div>

                                                    <div className="mt-1 text-xs text-gray-500">
                                                        #{booking.bookingId}
                                                    </div>

                                                </td>


                                                <td className="px-6 py-5 text-sm text-gray-600">

                                                    {formatDate(booking.date)}

                                                </td>


                                                <td className="px-6 py-5 text-sm font-medium text-gray-900">

                                                    {booking.amount != null
                                                        ? formatCurrency(booking.amount)
                                                        : "—"}

                                                </td>


                                                <td className="px-6 py-5">

                                                    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(booking.status)}`}>

                                                        {getStatusLabel(booking.status)}

                                                    </span>

                                                </td>


                                                <td className="px-6 py-5">

                                                    {booking.paymentStatus ? (

                                                        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                                                            booking.paymentStatus === "VERIFIED"
                                                                ? "bg-green-100 text-green-700"
                                                                : booking.paymentStatus === "SUBMITTED"
                                                                    ? "bg-blue-100 text-blue-700"
                                                                    : booking.paymentStatus === "REJECTED"
                                                                        ? "bg-red-100 text-red-700"
                                                                        : "bg-orange-100 text-orange-700"
                                                        }`}>

                                                            {booking.paymentStatus.replaceAll("_", " ")}

                                                        </span>

                                                    ) : (

                                                        <span className="text-sm text-gray-400">
                                                            —
                                                        </span>

                                                    )}

                                                </td>

                                            </tr>

                                        ))}

                                    </tbody>

                                </table>

                            </div>

                        </div>

                    )}

                </section>


                

                <section className="mt-10">

                    <div className="mb-5">

                        <h2 className="text-xl font-bold text-gray-900">
                            Quick Access
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Navigate to your student features.
                        </p>

                    </div>


                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">


                        <Link
                            href="/student/browse-mentors"
                            className="group flex items-center justify-between rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-md"
                        >

                            <div className="flex items-center gap-4">

                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">

                                    <Users size={23} />

                                </div>

                                <div>

                                    <h3 className="font-bold text-gray-900">
                                        Browse Mentors
                                    </h3>

                                    <p className="mt-1 text-xs text-gray-500">
                                        Discover mentors
                                    </p>

                                </div>

                            </div>

                            <ArrowRight
                                size={20}
                                className="text-gray-400 transition group-hover:translate-x-1 group-hover:text-indigo-600"
                            />

                        </Link>


                        <Link
                            href="/student/bookings"
                            className="group flex items-center justify-between rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-md"
                        >

                            <div className="flex items-center gap-4">

                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-600">

                                    <CalendarCheck size={23} />

                                </div>

                                <div>

                                    <h3 className="font-bold text-gray-900">
                                        My Bookings
                                    </h3>

                                    <p className="mt-1 text-xs text-gray-500">
                                        Manage your bookings
                                    </p>

                                </div>

                            </div>

                            <ArrowRight
                                size={20}
                                className="text-gray-400 transition group-hover:translate-x-1 group-hover:text-indigo-600"
                            />

                        </Link>


                        <Link
                            href="/student/payments"
                            className="group flex items-center justify-between rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-md"
                        >

                            <div className="flex items-center gap-4">

                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">

                                    <Wallet size={23} />

                                </div>

                                <div>

                                    <h3 className="font-bold text-gray-900">
                                        My Payments
                                    </h3>

                                    <p className="mt-1 text-xs text-gray-500">
                                        View payment history
                                    </p>

                                </div>

                            </div>

                            <ArrowRight
                                size={20}
                                className="text-gray-400 transition group-hover:translate-x-1 group-hover:text-indigo-600"
                            />

                        </Link>

                    </div>

                </section>


            </div>

        </main>

    );

}



export default function StudentDashboardPage() {

    return (

        <ProtectedRoute allowedRole="STUDENT">

            <StudentDashboardContent />

        </ProtectedRoute>

    );

}
