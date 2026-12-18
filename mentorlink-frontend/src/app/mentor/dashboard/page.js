
"use client";

import { useEffect, useState } from "react";
import {
    CalendarDays,
    Clock3,
    Wallet,
    ClipboardList,
    RefreshCw,
    CircleAlert,
    ArrowRight,
} from "lucide-react";

import Link from "next/link";
import ProtectedRoute from "@/components/ProtectedRoute";
import Loading from "@/components/Loading";
import { getMentorDashboard } from "@/services/mentorService";

function MentorDashboardContent() {
    const [dashboard, setDashboard] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchDashboard = async () => {
        try {
            setIsLoading(true);
            setError("");

            const data = await getMentorDashboard();
            setDashboard(data);
        } catch (err) {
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

    const formatNumber = (value) => {
        return new Intl.NumberFormat("en-LK").format(value || 0);
    };

    const formatEarnings = (value) => {
        return new Intl.NumberFormat("en-LK", {
            style: "currency",
            currency: "LKR",
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(Number(value) || 0);
    };

    if (isLoading) {
        return <Loading message="Loading your dashboard..." />;
    }

    if (error || !dashboard) {
        return (
            <main className="flex min-h-[70vh] items-center justify-center bg-gray-50 px-4">
                <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
                    <CircleAlert
                        size={42}
                        className="mx-auto text-red-500"
                    />

                    <h2 className="mt-4 text-xl font-bold text-gray-900">
                        Unable to load dashboard
                    </h2>

                    <p className="mt-2 text-sm text-gray-500">
                        {error || "Dashboard information is unavailable."}
                    </p>

                    <button
                        onClick={fetchDashboard}
                        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                    >
                        <RefreshCw size={16} />
                        Try Again
                    </button>
                </div>
            </main>
        );
    }

    const statistics = [
        {
            title: "Total Bookings",
            value: formatNumber(dashboard.totalBookings),
            description: "All your bookings",
            icon: ClipboardList,
            color: "bg-indigo-100 text-indigo-600",
        },
        {
            title: "Pending Requests",
            value: formatNumber(dashboard.pendingBookings),
            description: "Awaiting your response",
            icon: Clock3,
            color: "bg-amber-100 text-amber-600",
        },
        {
            title: "Upcoming Sessions",
            value: formatNumber(dashboard.upcomingSessions),
            description: "Accepted future sessions",
            icon: CalendarDays,
            color: "bg-blue-100 text-blue-600",
        },
        {
            title: "Total Earnings",
            value: formatEarnings(dashboard.totalEarnings),
            description: "Verified payments only",
            icon: Wallet,
            color: "bg-green-100 text-green-600",
        },
    ];

    return (
        <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6">
            <div className="mx-auto max-w-7xl">

                {/* Welcome section */}
                <section className="mb-8 overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-700 to-violet-600 p-7 text-white shadow-sm sm:p-9">
                    <p className="text-sm font-medium text-indigo-100">
                        Mentor Workspace
                    </p>

                    <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
                        Welcome back, {dashboard.mentorName}!
                    </h1>

                    <p className="mt-3 max-w-2xl text-sm leading-6 text-indigo-100 sm:text-base">
                        Manage your bookings, organise your availability,
                        and keep track of your mentoring earnings.
                    </p>
                </section>

                {/* Statistics */}
                <section className="mb-10">
                    <div className="mb-5">
                        <h2 className="text-xl font-bold text-gray-900">
                            Your Overview
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            A summary of your mentoring activity.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                        {statistics.map((stat) => {
                            const Icon = stat.icon;

                            return (
                                <div
                                    key={stat.title}
                                    className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color}`}>
                                            <Icon size={23} />
                                        </div>
                                    </div>

                                    <p className="mt-5 text-sm font-medium text-gray-500">
                                        {stat.title}
                                    </p>

                                    <h3 className="mt-2 break-words text-2xl font-bold text-gray-900">
                                        {stat.value}
                                    </h3>

                                    <p className="mt-2 text-xs text-gray-400">
                                        {stat.description}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </section>

                {/* Quick actions */}
                <section>
                    <div className="mb-5">
                        <h2 className="text-xl font-bold text-gray-900">
                            Manage Your Account
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Quick access to your mentoring activities.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-3">

                        {/* Availability */}
                        <Link
                            href="/mentor/availability"
                            className="group rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-md"
                        >
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                                <CalendarDays size={23} />
                            </div>

                            <h3 className="mt-5 font-bold text-gray-900">
                                Manage Availability
                            </h3>

                            <p className="mt-2 text-sm leading-6 text-gray-500">
                                Create and manage the time slots students
                                can book with you.
                            </p>

                            <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600">
                                Manage slots
                                <ArrowRight
                                    size={16}
                                    className="transition group-hover:translate-x-1"
                                />
                            </span>
                        </Link>

                        {/* Bookings */}
                        <Link
                            href="/mentor/bookings"
                            className="group rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-md"
                        >
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                                <ClipboardList size={23} />
                            </div>

                            <h3 className="mt-5 font-bold text-gray-900">
                                Manage Bookings
                            </h3>

                            <p className="mt-2 text-sm leading-6 text-gray-500">
                                Review student requests, accept bookings,
                                and manage your sessions.
                            </p>

                            <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600">
                                View bookings
                                <ArrowRight
                                    size={16}
                                    className="transition group-hover:translate-x-1"
                                />
                            </span>
                        </Link>

                        {/* Payments */}
                        <Link
                            href="/mentor/payments"
                            className="group rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-md"
                        >
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-green-600">
                                <Wallet size={23} />
                            </div>

                            <h3 className="mt-5 font-bold text-gray-900">
                                Manage Payments
                            </h3>

                            <p className="mt-2 text-sm leading-6 text-gray-500">
                                Review submitted payment receipts and
                                verify or reject payments.
                            </p>

                            <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600">
                                View payments
                                <ArrowRight
                                    size={16}
                                    className="transition group-hover:translate-x-1"
                                />
                            </span>
                        </Link>
                    </div>
                </section>

            </div>
        </main>
    );
}

export default function MentorDashboardPage() {
    return (
        <ProtectedRoute allowedRole="MENTOR">
            <MentorDashboardContent />
        </ProtectedRoute>
    );
}
