"use client";

// Kurssireitin virheraja. Next.js 16 välittää error- ja retry-propit.
// retry yrittää renderöidä kurssin sisällön uudelleen.

import { useEffect } from "react";

import { ErrorState } from "@/components/ui/ErrorState";

export default function CourseError({
    error,
    retry,
}: {
    error: unknown;
    retry: () => void;
}) {
    useEffect(() => {
        console.error(error);
    }, [error]);

    return (
        <ErrorState
            details={error instanceof Error ? error.message : undefined}
            onRetry={retry}
        />
    );
}
