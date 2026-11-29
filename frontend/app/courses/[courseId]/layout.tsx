// Kurssireitin yhteinen kehys. Kurssin etusivu, lataustila, virhetila
// ja 404-näkymä renderöityvät tämän main-elementin sisään.

export default function CourseLayout({
    children,
}: LayoutProps<"/courses/[courseId]">) {
    return (
        <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            {children}
        </main>
    );
}
