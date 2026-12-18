
import { LoaderCircle } from "lucide-react";

export default function Loading({ message = "Loading..." }) {
    return (
        <div className="flex min-h-[50vh] flex-col items-center justify-center">
            <LoaderCircle
                size={42}
                className="animate-spin text-indigo-600"
            />

            <p className="mt-4 text-sm font-medium text-gray-600">
                {message}
            </p>
        </div>
    );
}
