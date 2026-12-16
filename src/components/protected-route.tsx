"use client";

import { useAuth } from "@/context/auth-context";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
    const { isAuthenticated, isLoading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isLoading && !isAuthenticated) {
            router.push("/login");
        }
    }, [isAuthenticated, isLoading, router]);

    if (isLoading) {
        return (
            <div className="signin" role="status">
                <span className="spinner" aria-hidden="true" />
                <span className="sr-only">Checking your session</span>
            </div>
        );
    }

    if (!isAuthenticated) {
        return null;
    }

    return children;
}
