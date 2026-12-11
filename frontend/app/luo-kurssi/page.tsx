import { CourseCreationDemo } from "@/components/courses/CourseCreationDemo";

// Kurssin luonnin pääsivu. Sivulle saavutaan etusivun "Luo kurssi" -moduulin
// demo-kirjautumisen kautta; varsinaista tunnistautumista ei tapahdu.
// Sivulla on luonnin esittely, Kurssiluettelosi ja sen alla
// kurssinhallinnan visuaalinen demo (FR-28).
export default function CourseCreationPage() {
    return (
        <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <CourseCreationDemo />
        </main>
    );
}
