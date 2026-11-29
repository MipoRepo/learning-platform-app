// Oppituntikohtainen 404-näkymä. Se renderöityy kurssireitin layoutin
// sisään, joten erillistä main-elementtiä ei tarvita.

import { NotFoundState } from "@/components/ui/NotFoundState";

export default function LessonNotFound() {
    return (
        <NotFoundState
            titleKey="lessonNotFoundTitle"
            textKey="lessonNotFoundText"
        />
    );
}
