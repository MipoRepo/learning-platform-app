// Kurssiruudukon lataustila. Kortit ovat harmaita laatikoita, joten
// skeleton ei tarvitse tekstiä eikä siten kielikontekstia.

export function CourseGridSkeleton() {
    return (
        <div
            aria-hidden="true"
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
            {[0, 1, 2].map((index) => (
                <div
                    key={index}
                    className="h-64 animate-pulse rounded-xl border border-border bg-surface"
                />
            ))}
        </div>
    );
}
