// Tämä tiedosto kokoaa kaikki backend-kutsut yhteen paikkaan.
// Komponentit eivät siis kutsu fetch-funktiota suoraan, vaan käyttävät
// tässä tiedostossa määriteltyjä apufunktioita.

import type {
    AiGenerationPayload,
    AiGenerationRecord,
    CourseManifest,
    CourseProgress,
    ExamDocument,
    HealthStatus,
    Language,
    LessonDetail,
} from "./types";

// Backendin osoite luetaan ympäristömuuttujasta. Jos muuttujaa ei ole
// asetettu, käytetään paikallista kehitysosoitetta.
const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

// Yksi yhtenäinen virhetyyppi kaikille backend-virheille.
// status-kentän avulla komponentti voi reagoida esimerkiksi 404-virheeseen.
export class ApiError extends Error {
    status: number;

    constructor(status: number, message: string) {
        super(message);
        this.name = "ApiError";
        this.status = status;
    }
}

// Yrittää lukea backendin virheilmoituksen. FastAPI palauttaa yleensä
// muodossa { "detail": "..." }, mutta jos vastaus ei ole JSONia,
// käytetään tavallista suomenkielistä oletusviestiä.
async function readErrorMessage(response: Response): Promise<string> {
    try {
        const data = (await response.json()) as { detail?: unknown };

        if (typeof data.detail === "string") {
            return data.detail;
        }
    } catch {
        // JSON-jäsennys epäonnistui, joten käytetään oletusviestiä.
    }

    return `Pyyntö epäonnistui (HTTP ${response.status}).`;
}

// Hakee JSON-datan backendistä ja muuntaa virheet ApiError-tyypiksi.
// cache: "no-store" varmistaa, että edistyminen ja sisältö haetaan aina
// tuoreena eikä selain käytä vanhaa välimuistia.
export async function fetchJson<T>(
    path: string,
    init?: RequestInit,
): Promise<T> {
    let response: Response;

    try {
        response = await fetch(`${API_BASE_URL}${path}`, {
            cache: "no-store",
            ...init,
        });
    } catch {
        throw new ApiError(
            0,
            `Backend ei vastaa. Onko FastAPI käynnissä osoitteessa ${API_BASE_URL}?`,
        );
    }

    if (!response.ok) {
        throw new ApiError(response.status, await readErrorMessage(response));
    }

    return (await response.json()) as T;
}

// Terveystarkistus kertoo, onko backend käynnissä ja löytyykö sisältökansio.
export function getHealth(): Promise<HealthStatus> {
    return fetchJson<HealthStatus>("/api/health");
}

// Hakee kaikki kurssit kurssikirjastoa varten.
export function getCourses(): Promise<CourseManifest[]> {
    return fetchJson<CourseManifest[]>("/api/courses");
}

// Hakee yhden kurssin metatiedot.
export function getCourse(courseId: string): Promise<CourseManifest> {
    return fetchJson<CourseManifest>(
        `/api/courses/${encodeURIComponent(courseId)}`,
    );
}

// Hakee oppitunnin sisällön valitulla kielellä.
export function getLesson(
    courseId: string,
    lessonId: string,
    language: Language,
): Promise<LessonDetail> {
    return fetchJson<LessonDetail>(
        `/api/courses/${encodeURIComponent(courseId)}/lessons/${encodeURIComponent(lessonId)}?lang=${language}`,
    );
}

// Hakee kurssin edistymisen.
export function getProgress(courseId: string): Promise<CourseProgress> {
    return fetchJson<CourseProgress>(
        `/api/progress/${encodeURIComponent(courseId)}`,
    );
}

// Merkitsee oppitunnin suoritetuksi.
export function markLessonCompleted(
    courseId: string,
    lessonId: string,
): Promise<CourseProgress> {
    return fetchJson<CourseProgress>(
        `/api/progress/${encodeURIComponent(courseId)}/${encodeURIComponent(lessonId)}`,
        { method: "POST" },
    );
}

// Poistaa oppitunnin suoritusmerkinnän.
export function unmarkLessonCompleted(
    courseId: string,
    lessonId: string,
): Promise<CourseProgress> {
    return fetchJson<CourseProgress>(
        `/api/progress/${encodeURIComponent(courseId)}/${encodeURIComponent(lessonId)}`,
        { method: "DELETE" },
    );
}

// Merkitsee oppitunnin kesken (aloitetuksi).
export function markLessonInProgress(
    courseId: string,
    lessonId: string,
): Promise<CourseProgress> {
    return fetchJson<CourseProgress>(
        `/api/progress/${encodeURIComponent(courseId)}/${encodeURIComponent(lessonId)}/in-progress`,
        { method: "POST" },
    );
}

// Poistaa oppitunnin kesken-merkinnän.
export function unmarkLessonInProgress(
    courseId: string,
    lessonId: string,
): Promise<CourseProgress> {
    return fetchJson<CourseProgress>(
        `/api/progress/${encodeURIComponent(courseId)}/${encodeURIComponent(lessonId)}/in-progress`,
        { method: "DELETE" },
    );
}

// ---------- Sisällöntuotanto (authoring) ----------

export type AuthoringCourseSummary = {
    course_id: string;
    titles: Record<string, string>;
    status: string;
    draft: boolean;
};

function authoringBody<T>(path: string, method: string, body?: unknown): Promise<T> {
    return fetchJson<T>(path, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
    });
}

export function listAuthoringCourses(): Promise<AuthoringCourseSummary[]> {
    return fetchJson<AuthoringCourseSummary[]>("/api/authoring/courses");
}

export function createAuthoringCourse(data: Record<string, unknown>): Promise<CourseManifest> {
    return authoringBody<CourseManifest>("/api/authoring/courses", "POST", data);
}

export function getAuthoringCourse(courseId: string): Promise<CourseManifest> {
    return fetchJson<CourseManifest>(`/api/authoring/courses/${encodeURIComponent(courseId)}`);
}

export function saveAuthoringManifest(courseId: string, manifest: CourseManifest): Promise<CourseManifest> {
    return authoringBody<CourseManifest>(`/api/authoring/courses/${encodeURIComponent(courseId)}`, "PUT", manifest);
}

export function getAuthoringLesson(courseId: string, lessonId: string, language: Language): Promise<LessonDetail> {
    return fetchJson<LessonDetail>(
        `/api/authoring/courses/${encodeURIComponent(courseId)}/lessons/${encodeURIComponent(lessonId)}?lang=${language}`,
    );
}

export function saveAuthoringLesson(courseId: string, lessonId: string, language: Language, lesson: LessonDetail): Promise<LessonDetail> {
    return authoringBody<LessonDetail>(
        `/api/authoring/courses/${encodeURIComponent(courseId)}/lessons/${encodeURIComponent(lessonId)}?lang=${language}`,
        "PUT",
        lesson,
    );
}

export function addAuthoringModule(courseId: string, moduleId: string, titles: Record<string, string>): Promise<CourseManifest> {
    return authoringBody<CourseManifest>(
        `/api/authoring/courses/${encodeURIComponent(courseId)}/modules`,
        "POST",
        { module_id: moduleId, titles },
    );
}

export function addAuthoringLesson(
    courseId: string,
    payload: { module_id: string; lesson_id: string; language: Language; title: string; titles?: Record<string, string>; estimated_minutes?: number; blocks?: LessonDetail["blocks"] },
): Promise<CourseManifest> {
    return authoringBody<CourseManifest>(`/api/authoring/courses/${encodeURIComponent(courseId)}/lessons`, "POST", payload);
}

export function deleteAuthoringLesson(courseId: string, lessonId: string): Promise<CourseManifest> {
    return fetchJson<CourseManifest>(
        `/api/authoring/courses/${encodeURIComponent(courseId)}/lessons/${encodeURIComponent(lessonId)}`,
        { method: "DELETE" },
    );
}

export function deleteAuthoringModule(courseId: string, moduleId: string): Promise<CourseManifest> {
    return fetchJson<CourseManifest>(
        `/api/authoring/courses/${encodeURIComponent(courseId)}/modules/${encodeURIComponent(moduleId)}`,
        { method: "DELETE" },
    );
}

export function copyAuthoringLessonLanguage(courseId: string, lessonId: string, fromLang: Language, toLang: Language): Promise<LessonDetail> {
    return authoringBody<LessonDetail>(
        `/api/authoring/courses/${encodeURIComponent(courseId)}/lessons/${encodeURIComponent(lessonId)}/copy-language`,
        "POST",
        { from_lang: fromLang, to_lang: toLang },
    );
}

export function reviewAuthoringCourse(courseId: string): Promise<CourseManifest> {
    return fetchJson<CourseManifest>(`/api/authoring/courses/${encodeURIComponent(courseId)}/review`, { method: "POST" });
}

export function approveAuthoringCourse(courseId: string): Promise<CourseManifest> {
    return fetchJson<CourseManifest>(`/api/authoring/courses/${encodeURIComponent(courseId)}/approve`, { method: "POST" });
}

export function publishAuthoringCourse(courseId: string): Promise<{ course_id: string; status: string }> {
    return fetchJson<{ course_id: string; status: string }>(`/api/authoring/courses/${encodeURIComponent(courseId)}/publish`, { method: "POST" });
}

export function listAuthoringExams(): Promise<{ exam_id: string; titles: Record<string, string>; status: string; draft: boolean }[]> {
    return fetchJson("/api/authoring/exams");
}

export function getAuthoringExam(examId: string): Promise<ExamDocument> {
    return fetchJson<ExamDocument>(`/api/authoring/exams/${encodeURIComponent(examId)}`);
}

export function saveAuthoringExam(examId: string, doc: ExamDocument): Promise<ExamDocument> {
    return authoringBody<ExamDocument>(`/api/authoring/exams/${encodeURIComponent(examId)}`, "PUT", doc);
}

export function publishAuthoringExam(examId: string): Promise<{ exam_id: string; status: string }> {
    return fetchJson<{ exam_id: string; status: string }>(`/api/authoring/exams/${encodeURIComponent(examId)}/publish`, { method: "POST" });
}

export function createAiRequest(payload: AiGenerationPayload): Promise<AiGenerationRecord> {
    return authoringBody<AiGenerationRecord>("/api/authoring/ai-requests", "POST", payload);
}

export function getAiRequest(requestId: string): Promise<AiGenerationRecord> {
    return fetchJson<AiGenerationRecord>(`/api/authoring/ai-requests/${encodeURIComponent(requestId)}`);
}

export function generateAiRequest(requestId: string): Promise<AiGenerationRecord> {
    return fetchJson<AiGenerationRecord>(`/api/authoring/ai-requests/${encodeURIComponent(requestId)}/generate`, { method: "POST" });
}

export function completeAiRequest(requestId: string, data: { generated_by: string; course_id?: string; lesson_id?: string; exam_id?: string }): Promise<AiGenerationRecord> {
    return authoringBody<AiGenerationRecord>(`/api/authoring/ai-requests/${encodeURIComponent(requestId)}/complete`, "POST", data);
}
