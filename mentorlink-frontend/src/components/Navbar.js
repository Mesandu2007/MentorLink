
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    Menu,
    X,
    User,
    LogOut,
    LayoutDashboard,
    Users,
    CalendarDays,
    BookOpen,
    CreditCard,
    Settings,
} from "lucide-react";

import { logout } from "@/services/authService";

export default function Navbar() {
    const [accountType, setAccountType] = useState(null);
    const [name, setName] = useState("");
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const pathname = usePathname();
    const router = useRouter();

    // Get logged-in account information
    useEffect(() => {
        const updateAuthData = () => {
            const storedAccountType = localStorage.getItem("accountType");
            const storedName = localStorage.getItem("name");

            setAccountType(storedAccountType);
            setName(storedName || "");
        };

        updateAuthData();

        window.addEventListener("storage", updateAuthData);

        return () => {
            window.removeEventListener("storage", updateAuthData);
        };
    }, [pathname]);

    // Role-based navigation links
    const navigationLinks = {
        STUDENT: [
            { name: "Dashboard", href: "/student/dashboard", icon: LayoutDashboard },
            { name: "Browse Mentors", href: "/student/browse-mentors", icon: Users },
            { name: "My Bookings", href: "/student/bookings", icon: CalendarDays },
            { name: "Payments", href: "/student/payments", icon: CreditCard },
            { name: "Profile", href: "/student/profile", icon: User },
        ],

        MENTOR: [
            { name: "Dashboard", href: "/mentor/dashboard", icon: LayoutDashboard },
            { name: "Availability", href: "/mentor/availability", icon: CalendarDays },
            { name: "Bookings", href: "/mentor/bookings", icon: BookOpen },
            { name: "Payments", href: "/mentor/payments", icon: CreditCard },
            { name: "Profile", href: "/mentor/profile", icon: User },
        ],

        ADMIN: [
            { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
            { name: "Students", href: "/admin/students", icon: Users },
            { name: "Mentors", href: "/admin/mentors", icon: User },
            { name: "Categories", href: "/admin/categories", icon: Settings },
        ],
    };

    const isLoggedIn = Boolean(accountType);

    const getDashboardLink = () => {
        if (accountType === "STUDENT") return "/student/dashboard";
        if (accountType === "MENTOR") return "/mentor/dashboard";
        if (accountType === "ADMIN") return "/admin/dashboard";

        return "/";
    };

    const handleLogout = () => {
        logout();
        setAccountType(null);
        setName("");
        setMobileMenuOpen(false);
        router.push("/login");
    };

    const publicLinks = [
        { name: "Home", href: "/" },
        { name: "Browse Mentors", href: "/#mentors" },
    ];

    const links = isLoggedIn
        ? navigationLinks[accountType] || []
        : publicLinks;

    return (
        <nav className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white shadow-sm">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">

                {/* Logo */}
                <Link
                    href={getDashboardLink()}
                    className="flex items-center gap-2"
                >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-xl font-bold text-white">
                        M
                    </div>

                    <span className="text-2xl font-bold tracking-tight text-gray-900">
                        Mentor<span className="text-indigo-600">Link</span>
                    </span>
                </Link>

                {/* Desktop Navigation */}
                <div className="hidden items-center gap-7 md:flex">
                    {links.map((link) => {
                        const Icon = link.icon;

                        const isActive = pathname === link.href;

                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={`flex items-center gap-2 text-sm font-medium transition ${
                                    isActive
                                        ? "text-indigo-600"
                                        : "text-gray-600 hover:text-indigo-600"
                                }`}
                            >
                                {Icon && <Icon size={17} />}
                                {link.name}
                            </Link>
                        );
                    })}
                </div>

                {/* Desktop Authentication */}
                <div className="hidden items-center gap-4 md:flex">
                    {isLoggedIn ? (
                        <>
                            <div className="text-right">
                                <p className="text-sm font-semibold text-gray-800">
                                    {name || "User"}
                                </p>

                                <p className="text-xs text-gray-500">
                                    {accountType}
                                </p>
                            </div>

                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:border-red-500 hover:bg-red-50 hover:text-red-600"
                            >
                                <LogOut size={16} />
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link
                                href="/login"
                                className="text-sm font-semibold text-gray-700 transition hover:text-indigo-600"
                            >
                                Login
                            </Link>

                            <Link
                                href="/register/student"
                                className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                            >
                                Get Started
                            </Link>
                        </>
                    )}
                </div>

                {/* Mobile Menu Button */}
                <button
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    className="rounded-lg p-2 text-gray-700 hover:bg-gray-100 md:hidden"
                    aria-label="Toggle navigation menu"
                >
                    {mobileMenuOpen ? <X size={25} /> : <Menu size={25} />}
                </button>
            </div>

            {/* Mobile Navigation */}
            {mobileMenuOpen && (
                <div className="border-t border-gray-200 bg-white px-5 py-4 md:hidden">

                    {isLoggedIn && (
                        <div className="mb-4 border-b border-gray-100 pb-4">
                            <p className="font-semibold text-gray-800">
                                {name || "User"}
                            </p>
                            <p className="text-xs text-gray-500">
                                {accountType}
                            </p>
                        </div>
                    )}

                    <div className="flex flex-col gap-4">
                        {links.map((link) => {
                            const Icon = link.icon;

                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="flex items-center gap-3 text-sm font-medium text-gray-700 hover:text-indigo-600"
                                >
                                    {Icon && <Icon size={18} />}
                                    {link.name}
                                </Link>
                            );
                        })}
                    </div>

                    <div className="mt-5 border-t border-gray-100 pt-4">
                        {isLoggedIn ? (
                            <button
                                onClick={handleLogout}
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                            >
                                <LogOut size={18} />
                                Logout
                            </button>
                        ) : (
                            <div className="flex flex-col gap-3">
                                <Link
                                    href="/login"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="text-sm font-semibold text-gray-700"
                                >
                                    Login
                                </Link>

                                <Link
                                    href="/register/student"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="rounded-lg bg-indigo-600 px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-indigo-700"
                                >
                                    Get Started
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
}
