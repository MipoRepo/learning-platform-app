// Kurssikirjaston koko sivun lataustila. Samaa näkymää käytetään
// juuren loading.tsx-tiedostossa ja kirjaston Suspense-rajassa, jotta
// latauksen ulkoasu pysyy yhtenäisenä.

import { CourseGridSkeleton } from "./CourseGridSkeleton";

export function CourseLibrarySkeleton() {
    return (
        <div aria-hidden="true" className="space-y-10">
            <div className="max-w-2xl space-y-3">
                <div className="h-4 w-32 animate-pulse rounded bg-border" />
                <div className="h-9 w-64 animate-pulse rounded bg-border" />
                <div className="h-4 w-full animate-pulse rounded bg-border" />
                <div className="h-4 w-4/5 animate-pulse rounded bg-border" />
            </div>

            <CourseGridSkeleton />
        </div>
    );
}
