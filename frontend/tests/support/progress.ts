import type { APIRequestContext } from "@playwright/test";

// Backend pyörii E2E-ajossa portissa 8100.
const API_URL = "http://localhost:8100";

// Poistaa oppitunnin suoritusmerkinnän ennen testiä tai sen jälkeen.
// 404 on hyväksyttävä vastaus: silloin merkintää ei ollut valmiiksi.
export async function resetLessonProgress(
    request: APIRequestContext,
    courseId: string,
    lessonId: string,
): Promise<void> {
    const response = await request.delete(
        `${API_URL}/api/progress/${courseId}/${lessonId}`,
    );

    if (response.status() !== 200 && response.status() !== 404) {
        throw new Error(
            `Edistymisen nollaus epäonnistui: ${response.status()}`,
        );
    }
}
