
"use client";

import { useEffect, useState } from "react";
import {
    Users,
    GraduationCap,
    UserCheck,
    UserX,
    CalendarDays,
    RefreshCw,
    LoaderCircle,
} from "lucide-react";

import { getAdminDashboard } from "@/services/adminService";

export default function AdminDashboard() {

    const [statistics, setStatistics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");


    const fetchDashboard = async () => {

        try {
            setLoading(true);
            setError("");

            const data = await getAdminDashboard();

            setStatistics(data);

        } catch (err) {

            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to load dashboard statistics."
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    
    const statCards = [
        {
            title: "Total Students",
            value: statistics?.totalStudents ?? 0,
            description: "Registered students",
            icon: Users,
        },
        {
            title: "Total Mentors",
            value: statistics?.totalMentors ?? 0,
            description: "Registered mentors",
            icon: GraduationCap,
        },
        {
            title: "Active Mentors",
            value: statistics?.activeMentors ?? 0,
            description: "Currently active",
            icon: UserCheck,
        },
        {
            title: "Restricted Mentors",
            value: statistics?.restrictedMentors ?? 0,
            description: "Restricted accounts",
            icon: UserX,
        },
        {
            title: "Total Bookings",
            value: statistics?.totalBookings ?? 0,
            description: "All platform bookings",
            icon: CalendarDays,
        },
    ];

    return (
        <div className="min-h-screen bg-gray-50">

            <main className="mx-auto max-w-7xl px-6 py-10">

                {/* Page Header */}
                <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                    <div>
                        <p className="mb-2 text-sm font-medium text-indigo-600">
                            Admin Panel
                        </p>

                        <h1 className="text-3xl font-bold text-gray-900">
                            Dashboard
                        </h1>

                        <p className="mt-2 text-gray-500">
                            Overview of your MentorLink platform.
                        </p>
                    </div>

                    <button
                        onClick={fetchDashboard}
                        disabled={loading}
                        className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>

                </div>

                {/* Loading */}
                {loading && (
                    <div className="flex min-h-64 items-center justify-center gap-3 text-gray-500">
                        <LoaderCircle
                            size={24}
                            className="animate-spin"
                        />
                        Loading dashboard...
                    </div>
                )}

                {/* Error */}
                {!loading && error && (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-5">

                        <h2 className="font-semibold text-red-700">
                            Unable to load dashboard
                        </h2>

                        <p className="mt-2 text-sm text-red-600">
                            {error}
                        </p>

                        <button
                            onClick={fetchDashboard}
                            className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
                        >
                            Try Again
                        </button>

                    </div>
                )}

                {/* Dashboard Content */}
                {!loading && !error && statistics && (

                    <>

                        {/* Statistics Cards */}
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

                            {statCards.map((card) => {

                                const Icon = card.icon;

                                return (
                                    <div
                                        key={card.title}
                                        className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
                                    >

                                        <div className="flex items-center justify-between">

                                            <div>
                                                <p className="text-sm font-medium text-gray-500">
                                                    {card.title}
                                                </p>

                                                <h2 className="mt-3 text-3xl font-bold text-gray-900">
                                                    {card.value}
                                                </h2>

                                                <p className="mt-2 text-sm text-gray-400">
                                                    {card.description}
                                                </p>
                                            </div>

                                            <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                                                <Icon size={25} />
                                            </div>

                                        </div>

                                    </div>
                                );
                            })}

                        </div>

                        {/* Booking Statistics */}
                        <div className="mt-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">

                            <h2 className="text-xl font-semibold text-gray-900">
                                Bookings Overview
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                Breakdown of bookings by status.
                            </p>

                            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

                                {Object.entries(
                                    statistics.bookingsByStatus || {}
                                ).map(([status, count]) => (

                                    <div
                                        key={status}
                                        className="rounded-lg bg-gray-50 p-5"
                                    >

                                        <p className="text-sm font-medium text-gray-500">
                                            {status.replaceAll("_", " ")}
                                        </p>

                                        <p className="mt-2 text-2xl font-bold text-gray-900">
                                            {count}
                                        </p>

                                    </div>

                                ))}

                            </div>

                        </div>

                    </>

                )}

            </main>

        </div>
    );
}