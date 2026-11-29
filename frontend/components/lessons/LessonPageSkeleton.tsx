// Oppitunnin lataustila. Samaa skeleton-näkymää käytetään sekä reitin
// loading.tsx-tiedostossa että sivun Suspense-rajassa.

export function LessonPageSkeleton() {
    return (
        <div aria-hidden="true" className="space-y-8">
            <div className="space-y-3 border-b border-border pb-8">
                <div className="h-4 w-28 animate-pulse rounded bg-border" />
                <div className="h-4 w-40 animate-pulse rounded bg-border" />
                <div className="h-9 w-2/3 animate-pulse rounded bg-border" />
                <div className="h-4 w-48 animate-pulse rounded bg-border" />
            </div>

            <div className="h-10 w-full animate-pulse rounded-lg bg-border" />

            <div className="grid gap-8 lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]">
                <div className="h-64 animate-pulse rounded-xl border border-border bg-surface" />
                <div className="space-y-4 rounded-xl border border-border bg-background p-6 sm:p-8">
                    <div className="h-7 w-1/2 animate-pulse rounded bg-border" />
                    <div className="h-4 w-full animate-pulse rounded bg-border" />
                    <div className="h-4 w-5/6 animate-pulse rounded bg-border" />
                    <div className="h-4 w-2/3 animate-pulse rounded bg-border" />
                    <div className="h-40 animate-pulse rounded-xl border border-border bg-surface" />
                </div>
            </div>
        </div>
    );
}
