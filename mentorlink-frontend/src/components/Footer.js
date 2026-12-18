
import Link from "next/link";
import { GraduationCap, Mail, ArrowRight } from "lucide-react";

export default function Footer() {
    return (
        <footer className="bg-gray-950 text-gray-300">
            <div className="mx-auto max-w-7xl px-6 py-12">

                <div className="grid grid-cols-1 gap-10 md:grid-cols-3">

                    
                    <div>
                        <Link href="/" className="flex items-center gap-2">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600">
                                <GraduationCap size={23} className="text-white" />
                            </div>

                            <span className="text-2xl font-bold text-white">
                                Mentor<span className="text-indigo-400">Link</span>
                            </span>
                        </Link>

                        <p className="mt-4 max-w-sm text-sm leading-7 text-gray-400">
                            Connect with experienced mentors, develop your
                            skills, and take the next step in your career.
                        </p>
                    </div>

                    
                    <div>
                        <h3 className="mb-5 text-lg font-semibold text-white">
                            Quick Links
                        </h3>

                        <ul className="space-y-3 text-sm">
                            <li>
                                <Link href="/" className="transition hover:text-indigo-400">
                                    Home
                                </Link>
                            </li>

                            <li>
                                <Link href="/login" className="transition hover:text-indigo-400">
                                    Login
                                </Link>
                            </li>

                            <li>
                                <Link href="/register/student" className="transition hover:text-indigo-400">
                                    Student Registration
                                </Link>
                            </li>
                        </ul>
                    </div>

                    
                    <div>
                        <h3 className="mb-5 text-lg font-semibold text-white">
                            Get in Touch
                        </h3>

                        <div className="flex items-center gap-3 text-sm text-gray-400">
                            <Mail size={18} className="text-indigo-400" />
                            <span>Contact MentorLink</span>
                        </div>

                        <Link
                            href="/register/student"
                            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
                        >
                            Get Started
                            <ArrowRight size={17} />
                        </Link>
                    </div>
                </div>

                
                <div className="mt-12 border-t border-gray-800 pt-6 text-center">
                    <p className="text-sm text-gray-500">
                        © {new Date().getFullYear()} MentorLink. All rights reserved.
                    </p>
                </div>

            </div>
        </footer>
    );
}
