"use client";

// Oppituntireitin virheraja. Next.js 16 välittää error- ja retry-propit.
// retry yrittää renderöidä oppitunnin sisällön uudelleen.

import { useEffect } from "react";

import { ErrorState } from "@/components/ui/ErrorState";

export default function LessonError({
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
