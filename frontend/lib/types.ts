// Tämä tiedosto peilaa backendin Pydantic-skeemoja (backend/schemas.py).
// Kun backendin skeema muuttuu, myös nämä tyypit päivitetään käsin.

// Sovelluksessa tuetut kielet. Käyttöliittymän kieli ja kurssin kieli
// käyttävät molemmat samoja kielikoodeja.
export type Language = "fi" | "en";

// Yksi oppitunnin sisältölohko. Backend palauttaa lohkot tässä muodossa.
export type ContentBlock = {
    // Lohkon yksilöllinen tunniste, esimerkiksi "b1".
    id: string;
    // Lohkon tyyppi. Backendin skeemassa tämä on merkkijono, joten
    // tuntematon tyyppi on varauduttu käsittelemään renderöinnissä.
    // Tunnettuja tyyppejä ovat "heading", "paragraph", "table" ja "callout".
    type: string;
    // Tekstisisältö, käytössä otsikko- ja kappalelohkoissa.
    text?: string;
    // Otsikkotaso, esimerkiksi 2 tarkoittaa h2-elementtiä.
    level?: number;
    // Taulukon sarakeotsikot.
    headers?: string[];
    // Taulukon rivit. Jokainen rivi on lista solujen tekstejä.
    rows?: string[][];
    // Vinkkilaatikon tyyli.
    variant?: "info" | "tip" | "warning";
    // Vinkkilaatikon oma otsikko.
    title?: string;
    // Editorin muotoilukentät
    color?: string;
    bg?: string;
    font_family?: string;
    font_size?: string;
    align?: string;
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
    strike?: boolean;
    items?: string[];
    url?: string;
    alt?: string;
    indent?: number;
};

// Kurssin yleiskartassa (course.json) oleva oppitunnin viitetieto.
export type LessonReference = {
    lesson_id: string;
    order: number;
    titles: Record<Language, string>;
    files: Record<Language, string>;
    estimated_minutes: number;
};

// Yksi kurssimoduuli, joka sisältää joukon oppitunteja.
export type ModuleInfo = {
    module_id: string;
    order: number;
    titles: Record<Language, string>;
    lessons: LessonReference[];
};

// Koko kurssin metatiedot.
export type CourseManifest = {
    course_id: string;
    available_languages: Language[];
    default_language: Language;
    titles: Record<Language, string>;
    descriptions: Record<Language, string>;
    estimated_hours: number;
    modules: ModuleInfo[];
    status?: string;
    doc_bg?: string;
    sources?: SourceReference[];
};

// Yksittäisen oppitunnin sisältö valitulla kielellä.
export type LessonDetail = {
    lesson_id: string;
    language: Language;
    title: string;
    estimated_minutes: number;
    blocks: ContentBlock[];
};

// Kurssin edistyminen. Backend laskee prosentin valmiiksi.
export type CourseProgress = {
    preferred_course_language: Language;
    completed_lessons: string[];
    in_progress_lessons: string[];
    last_accessed_lesson: string | null;
    completion_percentage: number;
};

// Backendin terveystarkistuksen vastaus.
export type HealthStatus = {
    status: string;
    message: string;
    content_dir_exists: boolean;
};

// Kurssin lähde- tai materiaaliviite (paketin metatieto).
export type SourceReference = {
    source_id: string;
    title: string;
    kind?: string;
    url?: string;
    license?: string;
};

// Koeasiakirjan tehtävälohko (peilaa backendin ExamItem-skeemaa).
export type ExamItem = {
    id: number;
    kind: string;
    text?: string;
    level?: number;
    headers?: string[];
    rows?: string[][];
    items?: string[];
    options?: string[];
    answer?: string;
    explanation?: string;
    variant?: string;
    title?: string;
    url?: string;
    alt?: string;
    color?: string;
    bg?: string;
    font_family?: string;
    font_size?: string;
    align?: string;
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
    strike?: boolean;
    indent?: number;
};

// Koeasiakirja (authoring-luonnos ja julkaistu tiedosto).
export type ExamDocument = {
    exam_id: string;
    titles: Record<string, string>;
    default_language: string;
    items: ExamItem[];
    status?: string;
    doc_bg?: string;
};

// AI-generointipyynnön materiaalinäyte.
export type AiMaterial = {
    title: string;
    excerpt?: string;
};

// AI-generointipyynnön sisältö (kurssioppitunti tai koe).
export type AiGenerationPayload = {
    kind: string;
    topic?: string;
    course_id?: string;
    lesson_id?: string;
    exam_id?: string;
    language?: Language;
    materials?: AiMaterial[];
};

// Tallennettu AI-generointipyyntö tiloineen.
export type AiGenerationRecord = {
    id: string;
    kind: string;
    status: string;
    payload: AiGenerationPayload;
    generated_by?: string | null;
    course_id?: string | null;
    lesson_id?: string | null;
    exam_id?: string | null;
    error?: string | null;
    created_at?: string | null;
};
