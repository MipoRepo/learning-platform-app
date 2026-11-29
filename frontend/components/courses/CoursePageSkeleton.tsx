// Kurssin lataustila. Samaa skeleton-näkymää käytetään sekä reitin
// loading.tsx-tiedostossa että sivun Suspense-rajassa.

export function CoursePageSkeleton() {
    return (
        <div aria-hidden="true" className="space-y-8">
            <div className="space-y-3 border-b border-border pb-8">
                <div className="h-4 w-24 animate-pulse rounded bg-border" />
                <div className="h-9 w-2/3 animate-pulse rounded bg-border" />
                <div className="h-4 w-full max-w-2xl animate-pulse rounded bg-border" />
            </div>

            <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                <div className="space-y-5">
                    <div className="h-6 w-32 animate-pulse rounded bg-border" />
                    <div className="h-40 animate-pulse rounded-xl border border-border bg-surface" />
                    <div className="h-40 animate-pulse rounded-xl border border-border bg-surface" />
                </div>
                <div className="h-52 animate-pulse rounded-xl border border-border bg-surface" />
            </div>
        </div>
    );
}
