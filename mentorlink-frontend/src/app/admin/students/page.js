
"use client";

import { useEffect, useMemo, useState } from "react";
import {
    Search,
    RefreshCw,
    Eye,
    X,
    LoaderCircle,
    Users,
    UserCheck,
    UserX,
} from "lucide-react";

import {
    getAllStudents,
    getAdminStudentById,
} from "@/services/adminService";

function getErrorMessage(error) {
    return (
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Something went wrong. Please try again."
    );
}

export default function AdminStudentPage() {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const [selectedStudent, setSelectedStudent] = useState(null);
    const [showDetails, setShowDetails] = useState(false);

    // Fetch all students
    const fetchStudents = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getAllStudents();

            setStudents(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStudents();
    }, []);

    // Calculate statistics
    const activeCount = students.filter(
        (student) => student.active
    ).length;

    const inactiveCount = students.length - activeCount;

    // Search and filter students
    const filteredStudents = useMemo(() => {
        return students.filter((student) => {
            const search = searchTerm.toLowerCase().trim();

            const matchesSearch =
                student.name?.toLowerCase().includes(search) ||
                student.email?.toLowerCase().includes(search) ||
                student.phone?.toLowerCase().includes(search);

            const matchesStatus =
                statusFilter === "ALL" ||
                (statusFilter === "ACTIVE" && student.active) ||
                (statusFilter === "INACTIVE" && !student.active);

            return matchesSearch && matchesStatus;
        });
    }, [students, searchTerm, statusFilter]);

    // View student details
    const openDetails = async (studentId) => {
        try {
            setError("");
            setSuccess("");

            const student = await getAdminStudentById(studentId);

            setSelectedStudent(student);
            setShowDetails(true);
        } catch (err) {
            setError(getErrorMessage(err));
        }
    };

    // Close details modal
    const closeDetails = () => {
        setShowDetails(false);
        setSelectedStudent(null);
    };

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
                            Student Management
                        </h1>

                        <p className="mt-2 text-gray-500">
                            View and monitor registered student accounts.
                        </p>
                    </div>

                    <button
                        onClick={fetchStudents}
                        disabled={loading}
                        className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>

                </div>

                {/* Success Message */}
                {success && (
                    <div className="mb-5 flex items-center justify-between rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                        <span>{success}</span>

                        <button onClick={() => setSuccess("")}>
                            <X size={17} />
                        </button>
                    </div>
                )}

                {/* Error Message */}
                {error && (
                    <div className="mb-5 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        <span>{error}</span>

                        <button onClick={() => setError("")}>
                            <X size={17} />
                        </button>
                    </div>
                )}

                {/* Statistics Cards */}
                <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-3">

                    <SummaryCard
                        title="Total Students"
                        value={students.length}
                        icon={Users}
                    />

                    <SummaryCard
                        title="Active Students"
                        value={activeCount}
                        icon={UserCheck}
                    />

                    <SummaryCard
                        title="Inactive Students"
                        value={inactiveCount}
                        icon={UserX}
                    />

                </div>

                {/* Students Table */}
                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

                    {/* Table Header */}
                    <div className="flex flex-col justify-between gap-4 border-b border-gray-200 p-5 md:flex-row md:items-center">

                        <div>
                            <h2 className="text-lg font-semibold text-gray-900">
                                All Students
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                {filteredStudents.length} student(s) found
                            </p>
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row">

                            {/* Search */}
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
                                    placeholder="Search students..."
                                    className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:w-64"
                                />
                            </div>

                            {/* Status Filter */}
                            <select
                                value={statusFilter}
                                onChange={(event) =>
                                    setStatusFilter(event.target.value)
                                }
                                className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                            >
                                <option value="ALL">All statuses</option>
                                <option value="ACTIVE">Active</option>
                                <option value="INACTIVE">Inactive</option>
                            </select>

                        </div>
                    </div>

                    {/* Loading State */}
                    {loading ? (
                        <div className="flex min-h-64 items-center justify-center gap-3 text-gray-500">
                            <LoaderCircle
                                size={24}
                                className="animate-spin"
                            />
                            Loading students...
                        </div>
                    ) : (

                        <div className="overflow-x-auto">

                            <table className="w-full min-w-[750px] text-left">

                                <thead className="bg-gray-50">
                                    <tr className="text-xs font-semibold uppercase tracking-wide text-gray-500">

                                        <th className="px-6 py-4">
                                            Student
                                        </th>

                                        <th className="px-6 py-4">
                                            Phone
                                        </th>

                                        <th className="px-6 py-4">
                                            Status
                                        </th>

                                        <th className="px-6 py-4 text-right">
                                            Actions
                                        </th>

                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">

                                    {filteredStudents.map((student) => (

                                        <tr
                                            key={student.id}
                                            className="hover:bg-gray-50"
                                        >

                                            {/* Student Information */}
                                            <td className="px-6 py-4">

                                                <div className="flex items-center gap-3">

                                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700">
                                                        {student.name
                                                            ?.charAt(0)
                                                            .toUpperCase() || "S"}
                                                    </div>

                                                    <div>
                                                        <p className="font-semibold text-gray-900">
                                                            {student.name}
                                                        </p>

                                                        <p className="mt-1 text-sm text-gray-500">
                                                            {student.email}
                                                        </p>
                                                    </div>

                                                </div>

                                            </td>

                                            {/* Phone */}
                                            <td className="px-6 py-4 text-sm text-gray-700">
                                                {student.phone || "—"}
                                            </td>

                                            {/* Status */}
                                            <td className="px-6 py-4">

                                                {student.active ? (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                                                        <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                                                        Active
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                                                        <span className="h-1.5 w-1.5 rounded-full bg-gray-400" />
                                                        Inactive
                                                    </span>
                                                )}

                                            </td>

                                            {/* View Action */}
                                            <td className="px-6 py-4">

                                                <div className="flex items-center justify-end">

                                                    <button
                                                        title="View student details"
                                                        onClick={() =>
                                                            openDetails(student.id)
                                                        }
                                                        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-indigo-600"
                                                    >
                                                        <Eye size={18} />
                                                    </button>

                                                </div>

                                            </td>

                                        </tr>

                                    ))}

                                    {/* Empty State */}
                                    {filteredStudents.length === 0 && (

                                        <tr>
                                            <td
                                                colSpan="4"
                                                className="px-6 py-16 text-center"
                                            >
                                                <Users
                                                    size={35}
                                                    className="mx-auto mb-3 text-gray-300"
                                                />

                                                <p className="font-medium text-gray-700">
                                                    No students found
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

            {/* Student Details Modal */}
            {showDetails && selectedStudent && (

                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

                    <div className="w-full max-w-lg rounded-xl bg-white shadow-xl">

                        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5">

                            <h2 className="text-xl font-bold text-gray-900">
                                Student Details
                            </h2>

                            <button
                                onClick={closeDetails}
                                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                            >
                                <X size={20} />
                            </button>

                        </div>

                        <div className="space-y-6 p-6">

                            <div className="flex items-center gap-4">

                                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-100 text-xl font-bold text-indigo-700">
                                    {selectedStudent.name
                                        ?.charAt(0)
                                        .toUpperCase() || "S"}
                                </div>

                                <div>
                                    <h3 className="text-xl font-bold text-gray-900">
                                        {selectedStudent.name}
                                    </h3>

                                    <p className="text-sm text-gray-500">
                                        Student ID: {selectedStudent.id}
                                    </p>
                                </div>

                            </div>

                            <div className="space-y-4">

                                <DetailItem
                                    label="Email Address"
                                    value={selectedStudent.email}
                                />

                                <DetailItem
                                    label="Phone Number"
                                    value={selectedStudent.phone}
                                />

                                <DetailItem
                                    label="Account Status"
                                    value={
                                        selectedStudent.active
                                            ? "Active"
                                            : "Inactive"
                                    }
                                />

                            </div>

                            <div className="flex justify-end border-t border-gray-200 pt-5">

                                <button
                                    onClick={closeDetails}
                                    className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                                >
                                    Close
                                </button>

                            </div>

                        </div>
                    </div>

                </div>
            )}

        </div>
    );
}

// Reusable Summary Card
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

// Reusable Student Detail Item
function DetailItem({ label, value }) {
    return (
        <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                {label}
            </p>

            <p className="mt-1 text-sm text-gray-800">
                {value || "—"}
            </p>
        </div>
    );
}