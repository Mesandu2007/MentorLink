
"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

import {
    ArrowLeft,
    ArrowRight,
    GraduationCap,
    BriefcaseBusiness,
    Clock,
    Wallet,
    UserRound,
    BookOpen,
    Award,
    AlertCircle,
    CheckCircle2,
    CalendarDays,
    CalendarCheck,
    LoaderCircle,
} from "lucide-react";

import { getMentorById } from "@/services/mentorService";
import { getAvailableSlotsByMentor } from "@/services/availabilityService";
import { createBooking } from "@/services/bookingService";

import ProtectedRoute from "@/components/ProtectedRoute";
import Loading from "@/components/Loading";


const formatTime = (time) => {
    if (!time) return "";

    const [hours, minutes] = time.split(":");

    const date = new Date();
    date.setHours(Number(hours), Number(minutes), 0, 0);

    return date.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
    });
};

// Format date: 2026-12-05 -> Saturday, December 5
const formatDate = (dateString) => {
    const date = new Date(`${dateString}T00:00:00`);

    return date.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
    });
};

function MentorDetailsContent() {
    const { id } = useParams();

    const [mentor, setMentor] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    // Availability states
    const [availableSlots, setAvailableSlots] = useState([]);
    const [isAvailabilityLoading, setIsAvailabilityLoading] = useState(true);
    const [availabilityError, setAvailabilityError] = useState("");
    const [selectedDate, setSelectedDate] = useState("");
    const [selectedSlotId, setSelectedSlotId] = useState(null);

    // Booking states
    const [isBooking, setIsBooking] = useState(false);
    const [bookingError, setBookingError] = useState("");
    const [bookingSuccess, setBookingSuccess] = useState("");

    // Fetch mentor details
    useEffect(() => {
        const fetchMentor = async () => {
            try {
                setIsLoading(true);
                setError("");

                const data = await getMentorById(id);
                setMentor(data);
            } catch (err) {
                console.error("Failed to fetch mentor:", err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load mentor details. Please try again."
                );
            } finally {
                setIsLoading(false);
            }
        };

        if (id) {
            fetchMentor();
        }
    }, [id]);

    
    const fetchAvailability = useCallback(async () => {
        if (!id) return;

        try {
            setIsAvailabilityLoading(true);
            setAvailabilityError("");

            const data = await getAvailableSlotsByMentor(id);

            setAvailableSlots(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Failed to fetch availability:", err);

            setAvailabilityError(
                err.response?.data?.message ||
                "Unable to load available sessions. Please try again."
            );
        } finally {
            setIsAvailabilityLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchAvailability();
    }, [fetchAvailability]);

    
    const availableDates = [
        ...new Set(
            availableSlots
                .filter((slot) => slot.available)
                .map((slot) => slot.date)
        ),
    ].sort();

    
    useEffect(() => {
        if (availableDates.length === 0) {
            setSelectedDate("");
            setSelectedSlotId(null);
            return;
        }

        if (!availableDates.includes(selectedDate)) {
            setSelectedDate(availableDates[0]);
            setSelectedSlotId(null);
        }
    }, [availableSlots, selectedDate]);

    
    const selectedDateSlots = availableSlots
        .filter(
            (slot) =>
                slot.available &&
                slot.date === selectedDate
        )
        .sort((a, b) => a.startTime.localeCompare(b.startTime));

    
    const selectedSlot = availableSlots.find(
        (slot) => slot.id === selectedSlotId
    );

    
    const handleBooking = async () => {
        if (!selectedSlot) {
            setBookingError("Please select an available time slot.");
            return;
        }

        try {
            setIsBooking(true);
            setBookingError("");
            setBookingSuccess("");

            const response = await createBooking(selectedSlot.id);

            setBookingSuccess(
                `Your booking request has been submitted successfully! Booking ID: ${response.id}. The mentor will review your request.`
            );

            setSelectedSlotId(null);

            // Refresh availability after successful booking
            await fetchAvailability();

        } catch (err) {
            console.error("Booking failed:", err);

            setBookingError(
                err.response?.data?.message ||
                "Unable to create your booking. The selected slot may no longer be available. Please try again."
            );

            // Refresh in case the slot was booked by someone else
            await fetchAvailability();
        } finally {
            setIsBooking(false);
        }
    };

    if (isLoading) {
        return <Loading message="Loading mentor profile..." />;
    }

    if (error || !mentor) {
        return (
            <div className="flex min-h-[65vh] items-center justify-center px-6">
                <div className="max-w-md text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500">
                        <AlertCircle size={32} />
                    </div>

                    <h2 className="mt-6 text-2xl font-bold text-gray-900">
                        Mentor Not Found
                    </h2>

                    <p className="mt-3 text-gray-600">
                        {error || "We couldn't find this mentor's profile."}
                    </p>

                    <Link
                        href="/student/browse-mentors"
                        className="mt-7 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700"
                    >
                        <ArrowLeft size={18} />
                        Browse Mentors
                    </Link>
                </div>
            </div>
        );
    }

    const formattedFee =
        mentor.sessionFee != null
            ? `LKR ${Number(mentor.sessionFee).toLocaleString("en-LK")}`
            : "Not specified";

    const expertiseList = mentor.expertise
        ? mentor.expertise.split(",").map((item) => item.trim()).filter(Boolean)
        : [];

    return (
        <main className="min-h-screen bg-gray-50">

            {/* TOP NAVIGATION */}
            <section className="border-b border-gray-200 bg-white">
                <div className="mx-auto max-w-7xl px-6 py-5">
                    <Link
                        href="/student/browse-mentors"
                        className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-indigo-600"
                    >
                        <ArrowLeft size={18} />
                        Back to Mentors
                    </Link>
                </div>
            </section>

            {/* MENTOR HEADER */}
            <section className="bg-gradient-to-br from-indigo-700 via-indigo-600 to-purple-700">
                <div className="mx-auto max-w-7xl px-6 py-14">
                    <div className="flex flex-col items-center gap-8 md:flex-row md:items-start">

                        <div className="h-36 w-36 shrink-0 overflow-hidden rounded-3xl border-4 border-white/30 bg-white/20 shadow-xl">
                            {mentor.profileImageUrl ? (
                                <img
                                    src={mentor.profileImageUrl}
                                    alt={`${mentor.name}'s profile`}
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <div className="flex h-full w-full items-center justify-center text-white">
                                    <UserRound size={65} />
                                </div>
                            )}
                        </div>

                        <div className="flex-1 text-center md:text-left">

                            <div className="mb-4 flex flex-wrap items-center justify-center gap-3 md:justify-start">
                                <span className="rounded-full bg-white/15 px-4 py-1.5 text-sm font-medium text-white">
                                    {mentor.categoryName || "Mentor"}
                                </span>

                                {mentor.active && (
                                    <span className="flex items-center gap-1.5 rounded-full bg-green-400/20 px-3 py-1.5 text-sm font-medium text-green-100">
                                        <CheckCircle2 size={15} />
                                        Active Mentor
                                    </span>
                                )}
                            </div>

                            <h1 className="text-3xl font-extrabold text-white sm:text-4xl">
                                {mentor.name}
                            </h1>

                            <p className="mt-3 text-lg text-indigo-100">
                                {mentor.expertise || "Professional Mentor"}
                            </p>

                            <div className="mt-6 flex flex-wrap justify-center gap-6 text-sm text-indigo-100 md:justify-start">
                                <div className="flex items-center gap-2">
                                    <Award size={18} />
                                    {mentor.experience ?? 0} Years Experience
                                </div>

                                <div className="flex items-center gap-2">
                                    <Clock size={18} />
                                    {mentor.sessionDuration ?? "N/A"} Minutes per Session
                                </div>
                            </div>

                        </div>
                    </div>
                </div>
            </section>

            {/* MAIN CONTENT */}
            <section className="mx-auto grid max-w-7xl gap-8 px-6 py-12 lg:grid-cols-3">

                {/* LEFT CONTENT */}
                <div className="space-y-8 lg:col-span-2">

                    {/* ABOUT */}
                    <div className="rounded-2xl border border-gray-200 bg-white p-7 shadow-sm sm:p-9">
                        <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                                <UserRound size={22} />
                            </div>

                            <h2 className="text-xl font-bold text-gray-900">
                                About the Mentor
                            </h2>
                        </div>

                        <p className="mt-6 whitespace-pre-line text-base leading-8 text-gray-600">
                            {mentor.bio || "No biography has been provided yet."}
                        </p>
                    </div>

                    {/* EXPERTISE */}
                    <div className="rounded-2xl border border-gray-200 bg-white p-7 shadow-sm sm:p-9">
                        <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                                <BookOpen size={22} />
                            </div>

                            <h2 className="text-xl font-bold text-gray-900">
                                Areas of Expertise
                            </h2>
                        </div>

                        {expertiseList.length > 0 ? (
                            <div className="mt-6 flex flex-wrap gap-3">
                                {expertiseList.map((skill, index) => (
                                    <span
                                        key={index}
                                        className="rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-2.5 text-sm font-medium text-indigo-700"
                                    >
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        ) : (
                            <p className="mt-6 text-gray-500">
                                No expertise information provided.
                            </p>
                        )}
                    </div>

                    {/* EDUCATION */}
                    <div className="rounded-2xl border border-gray-200 bg-white p-7 shadow-sm sm:p-9">
                        <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                <GraduationCap size={23} />
                            </div>

                            <h2 className="text-xl font-bold text-gray-900">
                                Education & Qualifications
                            </h2>
                        </div>

                        <p className="mt-6 whitespace-pre-line leading-8 text-gray-600">
                            {mentor.educationQualifications ||
                                "Education details have not been provided."}
                        </p>
                    </div>

                    {/* EXPERIENCE */}
                    <div className="rounded-2xl border border-gray-200 bg-white p-7 shadow-sm sm:p-9">
                        <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                                <BriefcaseBusiness size={22} />
                            </div>

                            <h2 className="text-xl font-bold text-gray-900">
                                Professional Experience
                            </h2>
                        </div>

                        <p className="mt-6 whitespace-pre-line leading-8 text-gray-600">
                            {mentor.workExperience ||
                                "Professional experience details have not been provided."}
                        </p>
                    </div>

                </div>

                {/* RIGHT SIDEBAR */}
                <aside className="space-y-6">
                    <div className="sticky top-6 rounded-2xl border border-gray-200 bg-white p-7 shadow-sm">

                        <h2 className="text-xl font-bold text-gray-900">
                            Session Information
                        </h2>

                        <p className="mt-2 text-sm text-gray-500">
                            Details about this mentor's sessions.
                        </p>

                        {/* SESSION FEE */}
                        <div className="mt-7 rounded-2xl bg-indigo-50 p-5">
                            <p className="text-sm font-medium text-indigo-600">
                                Session Fee
                            </p>

                            <p className="mt-2 text-3xl font-extrabold text-gray-900">
                                {formattedFee}
                            </p>

                            <p className="mt-1 text-sm text-gray-500">
                                Per session
                            </p>
                        </div>

                        {/* DURATION */}
                        <div className="mt-6 flex items-center justify-between border-b border-gray-100 pb-5">
                            <div className="flex items-center gap-3 text-gray-600">
                                <Clock size={20} />
                                <span className="text-sm">Session Duration</span>
                            </div>

                            <span className="font-semibold text-gray-900">
                                {mentor.sessionDuration ?? "N/A"} min
                            </span>
                        </div>

                        {/* EXPERIENCE */}
                        <div className="flex items-center justify-between border-b border-gray-100 py-5">
                            <div className="flex items-center gap-3 text-gray-600">
                                <Award size={20} />
                                <span className="text-sm">Experience</span>
                            </div>

                            <span className="font-semibold text-gray-900">
                                {mentor.experience ?? 0} years
                            </span>
                        </div>

                        {/* CATEGORY */}
                        <div className="flex items-center justify-between py-5">
                            <div className="flex items-center gap-3 text-gray-600">
                                <BookOpen size={20} />
                                <span className="text-sm">Category</span>
                            </div>

                            <span className="text-right text-sm font-semibold text-gray-900">
                                {mentor.categoryName || "Not specified"}
                            </span>
                        </div>

                        {/* BOOKING SECTION */}
                        <div className="mt-5 border-t border-gray-100 pt-6">

                            <div className="flex items-center gap-2 text-indigo-700">
                                <CalendarCheck size={21} />

                                <h3 className="text-lg font-bold text-gray-900">
                                    Book a Session
                                </h3>
                            </div>

                            <p className="mt-2 text-sm leading-6 text-gray-500">
                                Select an available date and time to request a session with this mentor.
                            </p>

                            {/* AVAILABILITY LOADING */}
                            {isAvailabilityLoading ? (
                                <div className="flex flex-col items-center justify-center py-10">
                                    <LoaderCircle
                                        size={30}
                                        className="animate-spin text-indigo-600"
                                    />

                                    <p className="mt-3 text-sm text-gray-500">
                                        Loading available sessions...
                                    </p>
                                </div>
                            ) : availabilityError ? (
                                <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4">
                                    <div className="flex items-start gap-2 text-red-600">
                                        <AlertCircle size={19} className="mt-0.5 shrink-0" />

                                        <p className="text-sm">
                                            {availabilityError}
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={fetchAvailability}
                                        className="mt-3 text-sm font-semibold text-red-700 underline"
                                    >
                                        Try again
                                    </button>
                                </div>
                            ) : !mentor.active ? (
                                <div className="mt-5 rounded-xl border border-gray-200 bg-gray-50 p-4 text-center">
                                    <p className="text-sm text-gray-600">
                                        This mentor is currently inactive and cannot receive booking requests.
                                    </p>
                                </div>
                            ) : availableDates.length === 0 ? (
                                <div className="mt-5 rounded-xl border border-gray-200 bg-gray-50 p-5 text-center">
                                    <CalendarDays
                                        size={30}
                                        className="mx-auto text-gray-400"
                                    />

                                    <p className="mt-3 font-semibold text-gray-700">
                                        No Available Sessions
                                    </p>

                                    <p className="mt-1 text-sm text-gray-500">
                                        This mentor has no upcoming available time slots.
                                    </p>

                                    <button
                                        type="button"
                                        onClick={fetchAvailability}
                                        className="mt-4 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                                    >
                                        Refresh availability
                                    </button>
                                </div>
                            ) : (
                                <div className="mt-5 space-y-5">

                                    {/* DATE SELECTION */}
                                    <div>
                                        <label className="mb-3 block text-sm font-semibold text-gray-800">
                                            Select a Date
                                        </label>

                                        <div className="grid grid-cols-2 gap-2">
                                            {availableDates.map((date) => {
                                                const isSelected = selectedDate === date;

                                                return (
                                                    <button
                                                        key={date}
                                                        type="button"
                                                        onClick={() => {
                                                            setSelectedDate(date);
                                                            setSelectedSlotId(null);
                                                            setBookingError("");
                                                            setBookingSuccess("");
                                                        }}
                                                        className={`rounded-xl border px-3 py-3 text-left text-xs font-semibold transition ${
                                                            isSelected
                                                                ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                                                                : "border-gray-200 bg-white text-gray-600 hover:border-indigo-300"
                                                        }`}
                                                    >
                                                        <CalendarDays
                                                            size={17}
                                                            className="mb-2"
                                                        />

                                                        {formatDate(date)}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* TIME SELECTION */}
                                    <div>
                                        <label className="mb-3 block text-sm font-semibold text-gray-800">
                                            Select a Time
                                        </label>

                                        {selectedDateSlots.length > 0 ? (
                                            <div className="grid grid-cols-2 gap-2">
                                                {selectedDateSlots.map((slot) => {
                                                    const isSelected =
                                                        selectedSlotId === slot.id;

                                                    return (
                                                        <button
                                                            key={slot.id}
                                                            type="button"
                                                            onClick={() => {
                                                                setSelectedSlotId(slot.id);
                                                                setBookingError("");
                                                                setBookingSuccess("");
                                                            }}
                                                            className={`rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                                                                isSelected
                                                                    ? "border-indigo-600 bg-indigo-600 text-white"
                                                                    : "border-gray-200 bg-white text-gray-700 hover:border-indigo-400 hover:bg-indigo-50"
                                                            }`}
                                                        >
                                                            {formatTime(slot.startTime)}
                                                            <span className="mt-1 block text-xs font-normal">
                                                                to {formatTime(slot.endTime)}
                                                            </span>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        ) : (
                                            <p className="rounded-xl bg-gray-50 p-4 text-center text-sm text-gray-500">
                                                No available times for this date.
                                            </p>
                                        )}
                                    </div>

                                    {/* SELECTED SLOT SUMMARY */}
                                    {selectedSlot && (
                                        <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-4">
                                            <p className="text-sm font-semibold text-indigo-800">
                                                Booking Summary
                                            </p>

                                            <div className="mt-3 space-y-2 text-sm text-gray-700">
                                                <div className="flex justify-between gap-3">
                                                    <span>Date</span>
                                                    <span className="text-right font-medium">
                                                        {formatDate(selectedSlot.date)}
                                                    </span>
                                                </div>

                                                <div className="flex justify-between">
                                                    <span>Time</span>
                                                    <span className="font-medium">
                                                        {formatTime(selectedSlot.startTime)} - {formatTime(selectedSlot.endTime)}
                                                    </span>
                                                </div>

                                                <div className="flex justify-between">
                                                    <span>Duration</span>
                                                    <span className="font-medium">
                                                        {mentor.sessionDuration ?? "N/A"} minutes
                                                    </span>
                                                </div>

                                                <div className="flex justify-between border-t border-indigo-200 pt-3">
                                                    <span>Session Fee</span>
                                                    <span className="font-bold text-indigo-700">
                                                        {formattedFee}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* BOOKING ERROR */}
                                    {bookingError && (
                                        <div className="rounded-xl border border-red-200 bg-red-50 p-3">
                                            <div className="flex items-start gap-2 text-sm text-red-700">
                                                <AlertCircle
                                                    size={18}
                                                    className="mt-0.5 shrink-0"
                                                />
                                                <p>{bookingError}</p>
                                            </div>
                                        </div>
                                    )}

                                    {/* BOOKING SUCCESS */}
                                    {bookingSuccess && (
                                        <div className="rounded-xl border border-green-200 bg-green-50 p-4">
                                            <div className="flex items-start gap-2 text-sm text-green-700">
                                                <CheckCircle2
                                                    size={19}
                                                    className="mt-0.5 shrink-0"
                                                />

                                                <p>{bookingSuccess}</p>
                                            </div>

                                            <Link
                                                href="/student/bookings"
                                                className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-green-800 hover:underline"
                                            >
                                                View My Bookings
                                                <ArrowRight size={16} />
                                            </Link>
                                        </div>
                                    )}

                                    {/* CONFIRM BOOKING */}
                                    <button
                                        type="button"
                                        onClick={handleBooking}
                                        disabled={!selectedSlot || isBooking}
                                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-gray-300"
                                    >
                                        {isBooking ? (
                                            <>
                                                <LoaderCircle
                                                    size={19}
                                                    className="animate-spin"
                                                />
                                                Submitting Booking...
                                            </>
                                        ) : (
                                            <>
                                                Confirm Booking
                                                <ArrowRight size={18} />
                                            </>
                                        )}
                                    </button>

                                    <p className="text-center text-xs leading-5 text-gray-500">
                                        Your booking will initially be marked as pending until the mentor responds.
                                    </p>

                                </div>
                            )}
                        </div>

                        {/* EXPLORE OTHER MENTORS */}
                        <Link
                            href="/student/browse-mentors"
                            className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl border border-gray-300 px-5 py-3 font-semibold text-gray-700 transition hover:border-indigo-500 hover:text-indigo-600"
                        >
                            Explore Other Mentors
                            <ArrowRight size={18} />
                        </Link>

                    </div>
                </aside>
            </section>
        </main>
    );
}

export default function MentorDetailsPage() {
    return (
        <ProtectedRoute allowedRole="STUDENT">
            <MentorDetailsContent />
        </ProtectedRoute>
    );
}
