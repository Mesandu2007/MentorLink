
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function ProtectedRoute({ children, allowedRole }) {
    const router = useRouter();
    const [authorized, setAuthorized] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem("token");
        const accountType = localStorage.getItem("accountType");

        
        if (!token || !accountType) {
            router.replace("/login");
            return;
        }

        
        if (accountType !== allowedRole) {
            const dashboardRoutes = {
                STUDENT: "/student/dashboard",
                MENTOR: "/mentor/dashboard",
                ADMIN: "/admin/dashboard",
            };

            router.replace(dashboardRoutes[accountType] || "/login");
            return;
        }

        
        setAuthorized(true);

    }, [router, allowedRole]);

    
    if (!authorized) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <div className="text-center">
                    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
                    <p className="mt-4 text-sm text-gray-600">
                        Checking access...
                    </p>
                </div>
            </div>
        );
    }

    return children;
}
