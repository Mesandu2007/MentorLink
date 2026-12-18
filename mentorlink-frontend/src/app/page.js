
import Link from "next/link";
import {
    ArrowRight,
    Search,
    CalendarCheck,
    GraduationCap,
    UserRoundCheck,
    Target,
    Clock,
    ShieldCheck,
    BookOpen,
    Sparkles,
    CheckCircle2,
    BriefcaseBusiness,
    CalendarDays,
    ClipboardList,
} from "lucide-react";

export default function Home() {
    return (
        <main className="overflow-hidden bg-white">

            {/* HERO SECTION */}
            <section className="relative bg-gradient-to-br from-indigo-50 via-white to-purple-50">
                <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-24 md:grid-cols-2 md:py-32">

                    <div>
                        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-4 py-2 text-sm font-medium text-indigo-700 shadow-sm">
                            <Sparkles size={16} />
                            Your journey to success starts here
                        </div>

                        <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
                            Learn from the best.
                            <span className="block text-indigo-600">
                                Become your best.
                            </span>
                        </h1>

                        <p className="mt-6 max-w-xl text-lg leading-8 text-gray-600">
                            Connect with experienced mentors who can guide
                            you, share their knowledge, and help you achieve
                            your personal and professional goals.
                        </p>

                        <div className="mt-9 flex flex-wrap gap-4">
                            <Link
                                href="/register/student"
                                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-7 py-4 font-semibold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-1 hover:bg-indigo-700"
                            >
                                Get Started
                                <ArrowRight size={19} />
                            </Link>

                            <Link
                                href="#how-it-works"
                                className="inline-flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-7 py-4 font-semibold text-gray-700 transition hover:border-indigo-500 hover:text-indigo-600"
                            >
                                Explore How It Works
                            </Link>
                        </div>

                        <div className="mt-9 flex flex-wrap gap-5 text-sm text-gray-600">
                            <span className="flex items-center gap-2">
                                <CheckCircle2 size={17} className="text-green-600" />
                                Personalized guidance
                            </span>

                            <span className="flex items-center gap-2">
                                <CheckCircle2 size={17} className="text-green-600" />
                                Flexible sessions
                            </span>
                        </div>
                    </div>

                    {/* HERO VISUAL */}
                    <div className="relative mx-auto w-full max-w-lg">
                        <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-purple-200 opacity-50 blur-3xl"></div>
                        <div className="absolute -bottom-8 -left-8 h-40 w-40 rounded-full bg-indigo-200 opacity-60 blur-3xl"></div>

                        <div className="relative rounded-3xl border border-white bg-white p-6 shadow-2xl shadow-indigo-100 sm:p-9">

                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-500">
                                        Your learning journey
                                    </p>
                                    <h3 className="mt-1 text-2xl font-bold text-gray-900">
                                        Grow with guidance
                                    </h3>
                                </div>

                                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
                                    <GraduationCap size={27} />
                                </div>
                            </div>

                            <div className="mt-9 space-y-5">

                                <div className="flex items-center gap-4 rounded-2xl bg-indigo-50 p-4">
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
                                        <Search size={23} />
                                    </div>

                                    <div>
                                        <h4 className="font-semibold text-gray-900">
                                            Discover mentors
                                        </h4>
                                        <p className="mt-1 text-sm text-gray-600">
                                            Find guidance in your field.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-4 rounded-2xl bg-purple-50 p-4">
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-purple-600 text-white">
                                        <CalendarCheck size={23} />
                                    </div>

                                    <div>
                                        <h4 className="font-semibold text-gray-900">
                                            Book a session
                                        </h4>
                                        <p className="mt-1 text-sm text-gray-600">
                                            Choose a suitable time.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-4 rounded-2xl bg-blue-50 p-4">
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
                                        <Target size={23} />
                                    </div>

                                    <div>
                                        <h4 className="font-semibold text-gray-900">
                                            Achieve your goals
                                        </h4>
                                        <p className="mt-1 text-sm text-gray-600">
                                            Learn and develop your skills.
                                        </p>
                                    </div>
                                </div>

                            </div>

                            <div className="mt-7 rounded-xl bg-gray-900 p-5 text-center text-white">
                                <p className="text-lg font-semibold">
                                    Your potential has no limits.
                                </p>
                                <p className="mt-1 text-sm text-gray-400">
                                    Take the first step today.
                                </p>
                            </div>
                        </div>
                    </div>

                </div>
            </section>

            {/* ABOUT MENTORLINK */}
            <section className="bg-white px-6 py-20">
                <div className="mx-auto max-w-4xl text-center">
                    <span className="text-sm font-bold uppercase tracking-widest text-indigo-600">
                        About MentorLink
                    </span>

                    <h2 className="mt-4 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
                        The right guidance can change everything.
                    </h2>

                    <p className="mx-auto mt-6 max-w-3xl text-lg leading-8 text-gray-600">
                        MentorLink brings students and experienced mentors
                        together. Whether you want to develop new skills,
                        explore career opportunities, or overcome challenges,
                        find guidance that supports your journey.
                    </p>
                </div>
            </section>

            {/* HOW IT WORKS - STUDENTS */}
            <section
                id="how-it-works"
                className="bg-gray-50 px-6 py-24"
            >
                <div className="mx-auto max-w-7xl">

                    <div className="text-center">
                        <span className="text-sm font-bold uppercase tracking-widest text-indigo-600">
                            Simple Process
                        </span>

                        <h2 className="mt-4 text-3xl font-bold text-gray-900 sm:text-4xl">
                            How MentorLink Works
                        </h2>

                        <p className="mx-auto mt-4 max-w-2xl text-gray-600">
                            Getting started with mentorship is simple.
                            Follow three steps to begin your journey.
                        </p>
                    </div>

                    <div className="mt-16 grid gap-8 md:grid-cols-3">

                        <StepCard
                            number="01"
                            icon={Search}
                            title="Find Your Mentor"
                            description="Explore mentor profiles and discover someone whose experience and expertise match your learning goals."
                        />

                        <StepCard
                            number="02"
                            icon={CalendarCheck}
                            title="Book a Session"
                            description="Choose an available session, submit your booking request, and follow the payment process."
                        />

                        <StepCard
                            number="03"
                            icon={GraduationCap}
                            title="Start Learning"
                            description="Connect with your mentor, gain valuable insights, and work towards achieving your goals."
                        />

                    </div>
                </div>
            </section>

            {/* WHY MENTORLINK */}
            <section className="bg-white px-6 py-24">
                <div className="mx-auto max-w-7xl">

                    <div className="text-center">
                        <span className="text-sm font-bold uppercase tracking-widest text-indigo-600">
                            Why MentorLink
                        </span>

                        <h2 className="mt-4 text-3xl font-bold text-gray-900 sm:text-4xl">
                            Designed for your growth
                        </h2>

                        <p className="mx-auto mt-4 max-w-2xl text-gray-600">
                            Everything you need to make your mentorship
                            experience meaningful.
                        </p>
                    </div>

                    <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">

                        <FeatureCard
                            icon={UserRoundCheck}
                            title="Expert Guidance"
                            description="Learn from mentors with relevant knowledge and professional experience."
                        />

                        <FeatureCard
                            icon={Clock}
                            title="Flexible Scheduling"
                            description="Choose from available sessions that fit your schedule."
                        />

                        <FeatureCard
                            icon={ShieldCheck}
                            title="Structured Bookings"
                            description="Manage your mentorship bookings and payment submissions in one place."
                        />

                        <FeatureCard
                            icon={BookOpen}
                            title="Continuous Learning"
                            description="Develop your knowledge and work towards your personal goals."
                        />

                    </div>
                </div>
            </section>

            {/* FOR MENTORS */}
            <section className="bg-indigo-50 px-6 py-24">
                <div className="mx-auto max-w-7xl">

                    <div className="grid items-center gap-14 lg:grid-cols-2">

                        {/* LEFT CONTENT */}
                        <div>
                            <span className="text-sm font-bold uppercase tracking-widest text-indigo-600">
                                For Mentors
                            </span>

                            <h2 className="mt-4 text-3xl font-bold leading-tight text-gray-900 sm:text-4xl">
                                Share your knowledge.
                                <span className="block text-indigo-600">
                                    Make a difference.
                                </span>
                            </h2>

                            <p className="mt-6 max-w-xl leading-8 text-gray-600">
                                Become part of MentorLink and help students
                                achieve their goals. Share your professional
                                knowledge, guide learners, and make a positive
                                impact through personalized mentoring sessions.
                            </p>

                            <div className="mt-8 flex flex-wrap gap-4">
                                <Link
                                    href="/login"
                                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 font-semibold text-white transition hover:bg-indigo-700"
                                >
                                    Mentor Login
                                    <ArrowRight size={18} />
                                </Link>
                            </div>

                            <p className="mt-4 text-sm text-gray-500">
                                Mentor accounts are created by the MentorLink
                                administrator. Contact the administrator for
                                account access.
                            </p>
                        </div>

                        {/* RIGHT CONTENT */}
                        <div className="rounded-3xl border border-indigo-100 bg-white p-7 shadow-xl shadow-indigo-100/50 sm:p-9">

                            <h3 className="text-xl font-bold text-gray-900">
                                How to use MentorLink as a Mentor
                            </h3>

                            <p className="mt-2 text-sm text-gray-500">
                                Follow these steps to manage your mentorship journey.
                            </p>

                            <div className="mt-8 space-y-7">

                                <MentorStep
                                    icon={UserRoundCheck}
                                    number="01"
                                    title="Get Your Mentor Account"
                                    description="Your account is created by the MentorLink administrator. Receive your login credentials to get started."
                                />

                                <MentorStep
                                    icon={BriefcaseBusiness}
                                    number="02"
                                    title="Complete Your Profile"
                                    description="Add your biography, expertise, educational qualifications, work experience, and profile image."
                                />

                                <MentorStep
                                    icon={CalendarDays}
                                    number="03"
                                    title="Manage Your Availability"
                                    description="Create and manage available time slots so students can request mentorship sessions."
                                />

                                <MentorStep
                                    icon={ClipboardList}
                                    number="04"
                                    title="Manage Bookings and Payments"
                                    description="Review booking requests, accept or reject them, and verify submitted payment receipts."
                                />

                            </div>
                        </div>

                    </div>
                </div>
            </section>

            {/* CALL TO ACTION */}
            <section className="px-6 py-24">
                <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-700 to-purple-700 px-7 py-16 text-center shadow-xl shadow-indigo-100 sm:px-16">

                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 text-white">
                        <GraduationCap size={34} />
                    </div>

                    <h2 className="mx-auto mt-7 max-w-3xl text-3xl font-bold text-white sm:text-4xl">
                        Ready to take the next step in your journey?
                    </h2>

                    <p className="mx-auto mt-5 max-w-2xl leading-7 text-indigo-100">
                        Join MentorLink and start connecting with mentors
                        who can help you unlock your potential.
                    </p>

                    <Link
                        href="/register/student"
                        className="mt-9 inline-flex items-center gap-2 rounded-xl bg-white px-8 py-4 font-bold text-indigo-700 shadow-lg transition hover:-translate-y-1 hover:bg-indigo-50"
                    >
                        Create Your Account
                        <ArrowRight size={19} />
                    </Link>

                </div>
            </section>

        </main>
    );
}


// HOW IT WORKS CARD
function StepCard({ number, icon: Icon, title, description }) {
    return (
        <div className="group rounded-2xl border border-gray-200 bg-white p-8 transition duration-300 hover:-translate-y-2 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-50">

            <div className="flex items-center justify-between">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white">
                    <Icon size={27} />
                </div>

                <span className="text-4xl font-extrabold text-gray-100">
                    {number}
                </span>
            </div>

            <h3 className="mt-7 text-xl font-bold text-gray-900">
                {title}
            </h3>

            <p className="mt-3 leading-7 text-gray-600">
                {description}
            </p>
        </div>
    );
}


// FEATURE CARD
function FeatureCard({ icon: Icon, title, description }) {
    return (
        <div className="rounded-2xl border border-gray-100 bg-white p-7 transition duration-300 hover:-translate-y-2 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-50">

            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                <Icon size={27} />
            </div>

            <h3 className="mt-6 text-lg font-bold text-gray-900">
                {title}
            </h3>

            <p className="mt-3 text-sm leading-7 text-gray-600">
                {description}
            </p>
        </div>
    );
}


// MENTOR INSTRUCTION CARD
function MentorStep({ icon: Icon, number, title, description }) {
    return (
        <div className="flex gap-4">

            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                <Icon size={23} />
            </div>

            <div className="flex-1">
                <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-indigo-600">
                        {number}
                    </span>

                    <h4 className="font-semibold text-gray-900">
                        {title}
                    </h4>
                </div>

                <p className="mt-2 text-sm leading-6 text-gray-600">
                    {description}
                </p>
            </div>

        </div>
    );
}
