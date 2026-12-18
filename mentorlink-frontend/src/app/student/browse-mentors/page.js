
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    Search,
    UserRound,
    BriefcaseBusiness,
    Wallet,
    GraduationCap,
    ChevronLeft,
    ChevronRight,
    SlidersHorizontal,
    RefreshCw,
} from "lucide-react";

import ProtectedRoute from "@/components/ProtectedRoute";
import Loading from "@/components/Loading";
import { getMentors } from "@/services/mentorService";

const PAGE_SIZE = 12;

function BrowseMentorsContent() {
    const [mentors, setMentors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    
    const [keyword, setKeyword] = useState("");
    const [minExperience, setMinExperience] = useState("");
    const [minFee, setMinFee] = useState("");
    const [maxFee, setMaxFee] = useState("");

    
    const [activeFilters, setActiveFilters] = useState({});
    const [page, setPage] = useState(0);

    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);

    useEffect(() => {
        let cancelled = false;

        const fetchMentors = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await getMentors({
                    page,
                    size: PAGE_SIZE,
                    ...activeFilters,
                });

                if (cancelled) return;

                setMentors(response.content || []);
                setTotalPages(response.totalPages || 0);
                setTotalElements(response.totalElements || 0);
            } catch (err) {
                if (cancelled) return;

                setError(
                    err.response?.data?.message ||
                    "Unable to load mentors. Please try again."
                );

                setMentors([]);
                setTotalPages(0);
                setTotalElements(0);
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        fetchMentors();

        return () => {
            cancelled = true;
        };
    }, [page, activeFilters]);

    // Search by keyword
    const handleSearch = (e) => {
        e.preventDefault();

        if (!keyword.trim()) {
            setActiveFilters({});
        } else {
            setActiveFilters({
                keyword: keyword.trim(),
            });
        }

        setPage(0);
    };

    // Filter by minimum experience
    const handleExperienceFilter = (e) => {
        e.preventDefault();

        if (minExperience === "") {
            return;
        }

        setActiveFilters({
            minExperience: Number(minExperience),
        });

        setPage(0);
    };

    // Filter by session fee
    const handleFeeFilter = (e) => {
        e.preventDefault();

        const filters = {};

        if (minFee !== "") {
            filters.minFee = Number(minFee);
        }

        if (maxFee !== "") {
            filters.maxFee = Number(maxFee);
        }

        if (Object.keys(filters).length === 0) {
            return;
        }

        if (
            minFee !== "" &&
            maxFee !== "" &&
            Number(minFee) > Number(maxFee)
        ) {
            setError("Minimum fee cannot be greater than maximum fee.");
            return;
        }

        setActiveFilters(filters);
        setPage(0);
    };

    // Clear all filters
    const clearFilters = () => {
        setKeyword("");
        setMinExperience("");
        setMinFee("");
        setMaxFee("");
        setActiveFilters({});
        setPage(0);
        setError("");
    };

    const formatFee = (fee) => {
        if (fee === null || fee === undefined) return "Not specified";

        return `LKR ${Number(fee).toLocaleString("en-LK")}`;
    };

    const getInitials = (name) => {
        if (!name) return "M";

        return name
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0])
            .join("")
            .toUpperCase();
    };

    const formatExpertise = (expertise) => {
        if (Array.isArray(expertise)) {
            return expertise;
        }

        if (typeof expertise === "string" && expertise.trim()) {
            return expertise
                .split(",")
                .map((item) => item.trim())
                .filter(Boolean);
        }

        return [];
    };

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Page Header */}
            <section className="bg-gradient-to-r from-indigo-700 to-violet-700 px-6 py-14 text-white">
                <div className="mx-auto max-w-7xl">
                    <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-indigo-200">
                        Find your mentor
                    </p>

                    <h1 className="text-3xl font-bold md:text-4xl">
                        Discover Experienced Mentors
                    </h1>

                    <p className="mt-3 max-w-2xl text-indigo-100">
                        Connect with experienced professionals and get
                        guidance to achieve your learning and career goals.
                    </p>

                    <div className="mt-6 flex items-center gap-2 text-sm text-indigo-100">
                        <UserRound size={18} />
                        Explore available mentors and find the right match.
                    </div>
                </div>
            </section>

            <main className="mx-auto max-w-7xl px-6 py-10">
                {/* Search and Filters */}
                <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="mb-5 flex items-center gap-2">
                        <SlidersHorizontal
                            size={20}
                            className="text-indigo-600"
                        />
                        <h2 className="text-lg font-bold text-slate-800">
                            Search and Filter Mentors
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                        {/* Keyword Search */}
                        <form onSubmit={handleSearch}>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Search by keyword
                            </label>

                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={keyword}
                                    onChange={(e) =>
                                        setKeyword(e.target.value)
                                    }
                                    placeholder="Name or expertise..."
                                    className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                />

                                <button
                                    type="submit"
                                    className="rounded-lg bg-indigo-600 px-4 text-white transition hover:bg-indigo-700"
                                    aria-label="Search mentors"
                                >
                                    <Search size={19} />
                                </button>
                            </div>
                        </form>

                        {/* Experience Filter */}
                        <form onSubmit={handleExperienceFilter}>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Minimum experience (years)
                            </label>

                            <div className="flex gap-2">
                                <input
                                    type="number"
                                    min="0"
                                    value={minExperience}
                                    onChange={(e) =>
                                        setMinExperience(e.target.value)
                                    }
                                    placeholder="e.g. 3"
                                    className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                />

                                <button
                                    type="submit"
                                    className="rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white transition hover:bg-indigo-700"
                                >
                                    Apply
                                </button>
                            </div>
                        </form>

                        {/* Fee Filter */}
                        <form onSubmit={handleFeeFilter}>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Session fee range (LKR)
                            </label>

                            <div className="flex gap-2">
                                <input
                                    type="number"
                                    min="0"
                                    value={minFee}
                                    onChange={(e) => setMinFee(e.target.value)}
                                    placeholder="Min"
                                    className="w-1/2 min-w-0 rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                />

                                <input
                                    type="number"
                                    min="0"
                                    value={maxFee}
                                    onChange={(e) => setMaxFee(e.target.value)}
                                    placeholder="Max"
                                    className="w-1/2 min-w-0 rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                />

                                <button
                                    type="submit"
                                    className="rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white transition hover:bg-indigo-700"
                                >
                                    Apply
                                </button>
                            </div>
                        </form>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                        <p className="text-xs text-slate-500">
                            Applying a new search or filter replaces the
                            previous one.
                        </p>

                        <button
                            onClick={clearFilters}
                            type="button"
                            className="flex items-center gap-2 text-sm font-semibold text-indigo-600 transition hover:text-indigo-800"
                        >
                            <RefreshCw size={15} />
                            Clear filters
                        </button>
                    </div>
                </section>

                {/* Results Heading */}
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-900">
                            Available Mentors
                        </h2>

                        {!loading && !error && (
                            <p className="mt-1 text-sm text-slate-500">
                                {totalElements} mentor
                                {totalElements !== 1 ? "s" : ""} found
                            </p>
                        )}
                    </div>

                    {totalPages > 0 && (
                        <p className="text-sm text-slate-500">
                            Page {page + 1} of {totalPages}
                        </p>
                    )}
                </div>

                {/* Error Message */}
                {error && (
                    <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        <p>{error}</p>

                        <button
                            onClick={() => setPage((current) => current)}
                            className="mt-2 font-semibold underline"
                        >
                            Retry
                        </button>
                    </div>
                )}

                {/* Loading */}
                {loading ? (
                    <Loading message="Finding available mentors..." />
                ) : (
                    <>
                        {/* Mentor Cards */}
                        {mentors.length > 0 ? (
                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {mentors.map((mentor) => {
                                    const expertise = formatExpertise(
                                        mentor.expertise
                                    );

                                    return (
                                        <article
                                            key={mentor.id}
                                            className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                                        >
                                            <div className="p-6">
                                                {/* Mentor Profile */}
                                                <div className="flex items-center gap-4">
                                                    {mentor.profileImageUrl ? (
                                                        <img
                                                            src={mentor.profileImageUrl}
                                                            alt={mentor.name}
                                                            className="h-16 w-16 rounded-full border-2 border-indigo-100 object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-100 text-xl font-bold text-indigo-700">
                                                            {getInitials(
                                                                mentor.name
                                                            )}
                                                        </div>
                                                    )}

                                                    <div className="min-w-0">
                                                        <h3 className="truncate text-lg font-bold text-slate-900">
                                                            {mentor.name}
                                                        </h3>

                                                        <p className="mt-1 text-sm text-indigo-600">
                                                            {mentor.categoryName ||
                                                                "Professional Mentor"}
                                                        </p>
                                                    </div>
                                                </div>

                                                {/* Experience */}
                                                <div className="mt-6 flex items-center gap-2 text-sm text-slate-600">
                                                    <BriefcaseBusiness
                                                        size={17}
                                                        className="text-indigo-500"
                                                    />

                                                    <span>
                                                        {mentor.experience ??
                                                            0}{" "}
                                                        years of experience
                                                    </span>
                                                </div>

                                                {/* Education */}
                                                {mentor.educationQualifications && (
                                                    <div className="mt-3 flex items-start gap-2 text-sm text-slate-600">
                                                        <GraduationCap
                                                            size={17}
                                                            className="mt-0.5 shrink-0 text-indigo-500"
                                                        />

                                                        <span className="line-clamp-2">
                                                            {
                                                                mentor.educationQualifications
                                                            }
                                                        </span>
                                                    </div>
                                                )}

                                                {/* Expertise */}
                                                {expertise.length > 0 && (
                                                    <div className="mt-5">
                                                        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                                                            Expertise
                                                        </p>

                                                        <div className="flex flex-wrap gap-2">
                                                            {expertise
                                                                .slice(0, 3)
                                                                .map(
                                                                    (
                                                                        item,
                                                                        index
                                                                    ) => (
                                                                        <span
                                                                            key={`${item}-${index}`}
                                                                            className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700"
                                                                        >
                                                                            {
                                                                                item
                                                                            }
                                                                        </span>
                                                                    )
                                                                )}

                                                            {expertise.length >
                                                                3 && (
                                                                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
                                                                    +
                                                                    {expertise.length -
                                                                        3}{" "}
                                                                    more
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Fee and Profile Button */}
                                            <div className="mt-auto border-t border-slate-100 bg-slate-50 p-5">
                                                <div className="mb-4 flex items-center justify-between">
                                                    <div>
                                                        <p className="text-xs text-slate-500">
                                                            Session fee
                                                        </p>

                                                        <div className="mt-1 flex items-center gap-2">
                                                            <Wallet
                                                                size={17}
                                                                className="text-indigo-600"
                                                            />

                                                            <span className="font-bold text-slate-900">
                                                                {formatFee(
                                                                    mentor.sessionFee
                                                                )}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    {mentor.sessionDuration && (
                                                        <div className="text-right">
                                                            <p className="text-xs text-slate-500">
                                                                Duration
                                                            </p>

                                                            <p className="mt-1 text-sm font-semibold text-slate-800">
                                                                {
                                                                    mentor.sessionDuration
                                                                }{" "}
                                                                minutes
                                                            </p>
                                                        </div>
                                                    )}
                                                </div>

                                                <Link
                                                    href={`/mentors/${mentor.id}`}
                                                    className="flex w-full items-center justify-center rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
                                                >
                                                    View Profile
                                                </Link>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        ) : (
                            !error && (
                                <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-indigo-50">
                                        <UserRound
                                            size={30}
                                            className="text-indigo-500"
                                        />
                                    </div>

                                    <h3 className="mt-5 text-lg font-bold text-slate-900">
                                        No mentors found
                                    </h3>

                                    <p className="mt-2 text-sm text-slate-500">
                                        Try another keyword or clear your
                                        filters to see available mentors.
                                    </p>

                                    <button
                                        onClick={clearFilters}
                                        className="mt-5 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                                    >
                                        Clear filters
                                    </button>
                                </div>
                            )
                        )}

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="mt-10 flex items-center justify-center gap-4">
                                <button
                                    onClick={() =>
                                        setPage((current) =>
                                            Math.max(0, current - 1)
                                        )
                                    }
                                    disabled={page === 0}
                                    className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    <ChevronLeft size={18} />
                                    Previous
                                </button>

                                <span className="text-sm font-medium text-slate-600">
                                    {page + 1} / {totalPages}
                                </span>

                                <button
                                    onClick={() =>
                                        setPage((current) =>
                                            Math.min(
                                                totalPages - 1,
                                                current + 1
                                            )
                                        )
                                    }
                                    disabled={page >= totalPages - 1}
                                    className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Next
                                    <ChevronRight size={18} />
                                </button>
                            </div>
                        )}
                    </>
                )}
            </main>
        </div>
    );
}

export default function BrowseMentorsPage() {
    return (
        <ProtectedRoute allowedRole="STUDENT">
            <BrowseMentorsContent />
        </ProtectedRoute>
    );
}
