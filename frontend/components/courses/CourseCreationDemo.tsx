"use client";

// Kurssin luonnin pääsivu (/luo-kurssi): esittelyteksti, käyttäjän kurssien
// luettelo (Kurssiluettelosi) ja sen alla kurssinhallinnan visuaalinen demo.
// Demo on esitystaso ilman varsinaista tallennusta: välilehdet, materiaalien
// lisäys ja "Luo kurssi" päivittävät vain sivun tilaa (React state).
import { useState } from "react";
import Link from "next/link";

import { useLanguage } from "@/contexts/LanguageProvider";
import { Button, buttonClassName } from "@/components/ui/Button";

const TEXT = {
    fi: {
        step1Title: "1. Kuvaa kurssi",
        step1Text: "Kirjoita kuvaus ja tarkoitus, valitse kohderyhmä, taso ja kieli AI-professorin paneelissa.",
        step2Title: "2. Lisää materiaalit",
        step2Text: "Liitä tekstit, PDF:t, taulukot ja linkit Lähteet ja materiaalit -välilehdellä.",
        step3Title: "3. Muokkaa ja julkaise",
        step3Text: "Muokkaa luonnosta lohko kerrallaan, tarkista lähteet ja julkaise vasta hyväksynnän jälkeen.",
        editorTitle: "Kurssinhallinnan demo",
        topicsHeading: "Kurssin aiheet",
        addCourseLogo: "Lisää kurssilogo",
        addTopic: "+ Aihe",
        addSection: "+ Osio",
        blockHeading: "Otsikko",
        blockText: "Teksti",
        blockTable: "Taulukko",
        blockCallout: "Huomio",
        blockMedia: "Kuva / video / dokumentti",
        blockLink: "Linkki",
        blockTranscript: "Litterointi",
        futureMediaNote: "Tuleva lohko: liitä kuva, upotettu video tai dokumentti. Demossa paikkamerkki.",
        futureLinkNote: "Tuleva lohko: sisäinen tai ulkoinen linkki tähän osioon tai ulkoiseen lähteeseen.",
        futureTranscriptNote: "Tuleva lohko: videon litteroinnista tuotetut segmentit, muokattavissa aikakoodieditorissa ennen julkaisua.",
        addTextBlock: "+ Teksti",
        addTableBlock: "+ Taulukko",
        addCalloutBlock: "+ Huomio",
        validationOk: "✓ 0 estoa",
        validationNotes: "2 huomautusta (lähteen lisenssi, toinen kieliversio puuttuu)",
        saveDraft: "Tallenna luonnos",
        sendReview: "Lähetä tarkistukseen",
        publishHint: "Julkaise aktivoituu vasta, kun osio on hyväksytty-tilassa.",
        savedNote: "Muutokset tallennettu (demo)",
        reviewNote: "Demo: osio lähetettäisiin tarkistukseen. Tässä demossa ei tapahdu oikeaa tallennusta.",
        tabSources: "Lähteet ja materiaalit",
        tabAi: "Luo kurssi AI",
        tabTools: "Muokkaustyökalut",
        sourcesHeading: "Lähteet",
        licenseMissing: "lisenssi puuttuu",
        license: "Lisenssi",
        licenseMissingValue: "[ei määritetty]",
        publicCitation: "Julkinen viite",
        publicCitationValue: "[kyllä / ei]",
        reviewState: "Tarkistustila",
        reviewStateValue: "[tarkistamatta / tarkistettu]",
        materialsHeading: "Lisätyt materiaalit",
        addMaterial: "+ Lisää materiaali",
        remove: "Poista",
        materialsNote: "Materiaalit ovat kurssin pohjana: AI-professori käyttää niitä luonnoksen laatimiseen.",
        aiHeading: "AI-professorin hallintapaneeli",
        aiName: "Kurssin nimi",
        aiNamePlaceholder: "[Kurssin nimi]",
        webAddress: "Kurssin web-osoite",
        addressAvailable: "vapaa",
        addressHint: "Muodostuu kurssin nimestä automaattisesti (demo).",
        aiPurpose: "Kuvaus ja tarkoitus",
        aiPurposePlaceholder: "Kerro, mitä kurssilla halutaan oppia ja miksi: kohde, tavoitteet ja lopputulos.",
        aiAudience: "Kohderyhmä ja lähtötaso",
        aiAudience1: "Aloittelija",
        aiAudience2: "Jatko-opiskelija",
        aiAudience3: "Edistynyt",
        aiLevel: "Tavoitetaso",
        aiLanguage: "Kurssin kieli",
        aiModulesCount: "Opinto-moduulien määrä",
        aiMaterials: "Käytettävät materiaalit",
        aiMatAdded: "Lisätyt materiaalit (Lähteet-välilehti)",
        aiMatLinks: "Verkkosivut ja linkit",
        aiMatVideo: "Videot ja litterointi (Versio 3.0)",
        aiStyle: "Tyyli ja materiaalipohja",
        aiExercises: "Sisällytä harjoitukset ja mallivastaukset",
        aiSourcesAuto: "Lisää lähdeviitteet automaattisesti",
        aiExtra: "Lisäohjeet promptille",
        aiExtraPlaceholder: "Erityistoiveet sisällöstä, rakenteesta tai sävystä.",
        aiStatusDefault: "AI-professori rakentaa luonnoksen antamiesi tietojen ja lisättyjen materiaalien pohjalta. Sinä tarkistat ja hyväksyt lopputuloksen.",
        aiCreate: "Luo kurssi AI",
        aiCreated: "AI-professori loi luonnoksen vasempaan valikkoon. Tarkista ja muokkaa sisältöä keskimmäisessä alueessa, lisää lähteet Lähteet-välilehdellä ja hyväksy lopuksi Muokkaustyökalut-välilehden tilapoluilla.",
        aiCreatedNoPurpose: " Vihje: kuvaus ja tarkoitus -kenttä jäi tyhjäksi – täytä se ennen oikeaa luontia.",
        toolsHeading: "Muokkaustyökalut",
        colorsHeading: "Värit",
        fontColor: "Tekstin väri",
        highlightColor: "Korostusväri",
        noHighlight: "Ei korostusta",
        colorsHint: "Väri kohdistuu valittuun lohkoon – klikkaa lohkoa asiakirjassa.",
        colorPickerHint: "Klikkaa ympyrää avataksesi värinvalinnan.",
        colorDialogTitle: "Valitse väri",
        colorApply: "Käytä väriä",
        addContentHeading: "Lisää sisältöä",
        addImage: "Lisää kuva",
        addVideo: "Lisää video",
        addLinkBlock: "Lisää linkki",
        fontHeading: "Fontti",
        indentDecrease: "Vähennä sisennystä",
        indentIncrease: "Lisää sisennystä",
        addBulletList: "Lisää luettelo",
        addNumberedList: "Lisää numeroitu lista",
        formatting: "Tekstin muotoilu",
        toolBold: "Lihavoi",
        toolItalic: "Kursivoi",
        toolLink: "Linkki",
        toolList: "Luettelo",
        toolSource: "+ Lähdeviite",
        toolNoteDefault: "Työkalut koskevat keskimmäisen alueen valittua lohkoa (demo).",
        toolClicked: "Demo-työkalu: ",
        stateHeading: "Tila",
        metadataHeading: "Metatiedot",
        idLabel: "Tunniste",
        topicLabel: "Aihe",
        languageLabel: "Kieli",
        visibilityLabel: "Näkyvyys",
        visibilityValue: "[Julkinen / yksityinen / ryhmän sisäinen]",
        languageVersions: "Kieliversiot",
        langReady: "✓ valmis",
        langMissing: "puuttuu",
        mainLanguage: "Pääkieli",
        otherLanguages: "Muut kielet",
        translateToHeading: "Käännä seuraaville kielille",
        translateButton: "Käännä valituille kielille",
        translating: "käännettävänä",
        targetLanguages: ["Englanti", "Ruotsi", "Saksa", "Ranska", "Espanja", "Italia", "Japani", "Kiina", "Korea"],
        categoryHeading: "Pääkategoria ja tagit",
        validationHeading: "Validointi",
        vOk: "✓ Lähdeviitteet kunnossa",
        vWarn1: "[SRC-YYY] lisenssitieto puuttuu",
        vWarn2: "Toinen kieliversio puuttuu (FR-31)",
        topicWord: "Aihe",
        sectionWord: "Aiheen osio",
        sectionsWord: "osiota",
        draftSectionTitle: "Luonnoksen otsikko",
        newBlockText: "Uusi tekstikappale (demo). Korvaa tämä teksti sisällölläsi.",
        topicsWord: "aihetta",
        sectionsMeta: "[N] aihetta · [M] osiota · päivitetty [pvm]",
    },
    en: {
        step1Title: "1. Describe the course",
        step1Text: "Write the description and purpose, and choose the audience, level and language in the AI professor panel.",
        step2Title: "2. Add materials",
        step2Text: "Attach texts, PDFs, tables and links on the Sources and materials tab.",
        step3Title: "3. Edit and publish",
        step3Text: "Edit the draft block by block, check the sources and publish only after approval.",
        editorTitle: "Course management demo",
        topicsHeading: "Course topics",
        addCourseLogo: "Add course logo",
        addTopic: "+ Topic",
        addSection: "+ Section",
        blockHeading: "Heading",
        blockText: "Text",
        blockTable: "Table",
        blockCallout: "Callout",
        blockMedia: "Image / video / document",
        blockLink: "Link",
        blockTranscript: "Transcript",
        futureMediaNote: "Upcoming block: attach an image, embedded video or document. Placeholder in the demo.",
        futureLinkNote: "Upcoming block: an internal or external link to this section or an external source.",
        futureTranscriptNote: "Upcoming block: segments produced from video transcription, editable in the time-coded editor before publishing.",
        addTextBlock: "+ Text",
        addTableBlock: "+ Table",
        addCalloutBlock: "+ Callout",
        validationOk: "✓ 0 blockers",
        validationNotes: "2 notes (source licence, second language version missing)",
        saveDraft: "Save draft",
        sendReview: "Send for review",
        publishHint: "Publish activates only when the section is approved.",
        savedNote: "Changes saved (demo)",
        reviewNote: "Demo: the section would be sent for review. No real saving happens in this demo.",
        tabSources: "Sources and materials",
        tabAi: "Create course with AI",
        tabTools: "Editing tools",
        sourcesHeading: "Sources",
        licenseMissing: "licence missing",
        license: "Licence",
        licenseMissingValue: "[not defined]",
        publicCitation: "Public citation",
        publicCitationValue: "[yes / no]",
        reviewState: "Review state",
        reviewStateValue: "[unreviewed / reviewed]",
        materialsHeading: "Added materials",
        addMaterial: "+ Add material",
        remove: "Remove",
        materialsNote: "Materials are the basis of the course: the AI professor uses them to draft the course.",
        aiHeading: "AI professor control panel",
        aiName: "Course name",
        aiNamePlaceholder: "[Course name]",
        webAddress: "Course web address",
        addressAvailable: "available",
        addressHint: "Generated automatically from the course name (demo).",
        aiPurpose: "Description and purpose",
        aiPurposePlaceholder: "Tell what should be learned on the course and why: target, goals and outcome.",
        aiAudience: "Audience and starting level",
        aiAudience1: "Beginner",
        aiAudience2: "Continuing learner",
        aiAudience3: "Advanced",
        aiLevel: "Target level",
        aiLanguage: "Course language",
        aiModulesCount: "Number of study modules",
        aiMaterials: "Materials to use",
        aiMatAdded: "Added materials (Sources tab)",
        aiMatLinks: "Web pages and links",
        aiMatVideo: "Videos and transcription (Version 3.0)",
        aiStyle: "Style and material template",
        aiExercises: "Include exercises and model answers",
        aiSourcesAuto: "Add source references automatically",
        aiExtra: "Additional prompt instructions",
        aiExtraPlaceholder: "Special wishes for content, structure or tone.",
        aiStatusDefault: "The AI professor drafts the course from your input and added materials. You check and approve the result.",
        aiCreate: "Create course with AI",
        aiCreated: "The AI professor created a draft in the left menu. Check and edit the content in the middle area, add sources on the Sources tab and approve at the end with the status path on the Editing tools tab.",
        aiCreatedNoPurpose: " Tip: the description and purpose field was empty – fill it in before real creation.",
        toolsHeading: "Editing tools",
        colorsHeading: "Colours",
        fontColor: "Text colour",
        highlightColor: "Highlight colour",
        noHighlight: "No highlight",
        colorsHint: "The colour applies to the selected block – click a block in the document.",
        colorPickerHint: "Click the circle to open the colour picker.",
        colorDialogTitle: "Choose a colour",
        colorApply: "Apply colour",
        addContentHeading: "Add content",
        addImage: "Add image",
        addVideo: "Add video",
        addLinkBlock: "Add link",
        fontHeading: "Font",
        indentDecrease: "Decrease indent",
        indentIncrease: "Increase indent",
        addBulletList: "Add bullet list",
        addNumberedList: "Add numbered list",
        formatting: "Text formatting",
        toolBold: "Bold",
        toolItalic: "Italic",
        toolLink: "Link",
        toolList: "List",
        toolSource: "+ Source reference",
        toolNoteDefault: "The tools apply to the selected block in the middle area (demo).",
        toolClicked: "Demo tool: ",
        stateHeading: "Status",
        metadataHeading: "Metadata",
        idLabel: "Identifier",
        topicLabel: "Topic",
        languageLabel: "Language",
        visibilityLabel: "Visibility",
        visibilityValue: "[Public / private / group-internal]",
        languageVersions: "Language versions",
        langReady: "✓ ready",
        langMissing: "missing",
        mainLanguage: "Main language",
        otherLanguages: "Other languages",
        translateToHeading: "Translate into the following languages",
        translateButton: "Translate into selected languages",
        translating: "to be translated",
        targetLanguages: ["English", "Swedish", "German", "French", "Spanish", "Italian", "Japanese", "Chinese", "Korean"],
        categoryHeading: "Main category and tags",
        validationHeading: "Validation",
        vOk: "✓ Source references in order",
        vWarn1: "source [SRC-YYY] licence missing",
        vWarn2: "second language version missing (FR-31)",
        topicWord: "Topic",
        sectionWord: "Section of topic",
        sectionsWord: "sections",
        draftSectionTitle: "Draft heading",
        newBlockText: "New text paragraph (demo). Replace this text with your content.",
        topicsWord: "topics",
        sectionsMeta: "[N] topics · [M] sections · updated [date]",
    },
} as const;

type Lang = keyof typeof TEXT;
type CourseStatus = "draft" | "inProgress" | "review" | "approved";
type Lesson = { id: string; title: string; state: CourseStatus };
type Topic = { title: string; lessons: Lesson[] };
type DocBlock = {
    id: number;
    kind:
        | "heading"
        | "paragraph"
        | "table"
        | "callout"
        | "image"
        | "video"
        | "link"
        | "bulletList"
        | "numberedList";
    color?: string;
    bg?: string;
    fontFamily?: string;
    bold?: boolean;
    italic?: boolean;
    indent?: number;
};

const INITIAL_BLOCKS: DocBlock[] = [
    { id: 1, kind: "heading" },
    { id: 2, kind: "paragraph" },
    { id: 3, kind: "table" },
    { id: 4, kind: "callout" },
    { id: 5, kind: "image" },
    { id: 6, kind: "video" },
    { id: 7, kind: "link" },
];

function statusChipClass(status: CourseStatus): string {
    switch (status) {
        case "approved":
            return "border-emerald-300 bg-emerald-100 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-300";
        case "inProgress":
        case "review":
            return "border-yellow-400 bg-yellow-100 text-yellow-800 dark:border-yellow-500/40 dark:bg-yellow-500/10 dark:text-yellow-300";
        default:
            return "border-indigo-300 bg-indigo-100 text-indigo-800 dark:border-indigo-400/40 dark:bg-indigo-400/10 dark:text-indigo-300";
    }
}

const INITIAL_TOPICS: Topic[] = [
    {
        title: "Aihe 1",
        lessons: [
            { id: "[osio-1.1]", title: "Aiheen osio 1.1", state: "inProgress" },
            { id: "[osio-1.2]", title: "Aiheen osio 1.2", state: "draft" },
            { id: "[osio-1.3]", title: "Aiheen osio 1.3", state: "draft" },
        ],
    },
    {
        title: "Aihe 2",
        lessons: [
            { id: "[osio-2.1]", title: "Aiheen osio 2.1", state: "draft" },
            { id: "[osio-2.2]", title: "Aiheen osio 2.2", state: "draft" },
        ],
    },
    {
        title: "Aihe 3",
        lessons: [{ id: "[osio-3.1]", title: "Aiheen osio 3.1", state: "draft" }],
    },
];

const INITIAL_COURSES: { title: string; status: CourseStatus }[] = [
    { title: "Kurssi 1", status: "inProgress" },
    { title: "Kurssi 2", status: "draft" },
    { title: "Kurssi 3", status: "review" },
    { title: "Kurssi 4", status: "approved" },
];

const FONT_FAMILIES = ["Arial", "Calibri", "Times New Roman", "Georgia", "Verdana", "Courier New"];

// GIMP-tyylisen värinvalinnan paletti (demo): kaikki perus- ja teemavärit.
const COLOR_PICKER_PALETTE = [
    "#000000", "#404040", "#808080", "#bfbfbf", "#d9d9d9", "#ffffff", "#1f3864", "#2e75b6",
    "#5b9bd5", "#9dc3e6", "#00b0f0", "#00b050", "#92d050", "#fff2cc", "#ffd966", "#ffc000",
    "#ed7d31", "#e36c0a", "#c55a11", "#843c0c", "#c00000", "#ff0000", "#e91e63", "#7030a0",
    "#7e57c2", "#375623", "#548235", "#a9d08e", "#385723", "#107360", "#bf8f00", "#7f6000",
];

function hexToRgb(hex: string): { r: number; g: number; b: number } {
    const h = hex.replace("#", "");
    const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
    const n = parseInt(full || "000000", 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function rgbToHex(r: number, g: number, b: number): string {
    const part = (v: number) => Math.max(0, Math.min(255, Math.round(v) || 0)).toString(16).padStart(2, "0");
    return `#${part(r)}${part(g)}${part(b)}`;
}

// Muodostaa web-osoitteen loppuosan kurssin nimestä GitHub Pages -tyyliin (demo).
function slugify(value: string): string {
    const slug = value
        .toLowerCase()
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
    return slug || "uusi-kurssi";
}

const MATERIAL_CYCLE = [
    { type: "PDF", label: "[Uusi tiedosto.pdf]" },
    { type: "Teksti", label: "[Uusi tekstitiedosto]" },
    { type: "Linkki", label: "[https://esimerkki.osoite/uusi]" },
    { type: "Taulukko", label: "[Uusi taulukko]" },
    { type: "Kuva", label: "[Uusi kuva]" },
    { type: "Markdown", label: "[Uusi tiedosto.md]" },
];

const STEPS = ["luonnos", "tarkistettu", "hyväksytty", "viety", "julkaistu"] as const;

export function CourseCreationDemo({ mode = "main" }: { mode?: "main" | "editor" }) {
    const { language, t } = useLanguage();
    const L = TEXT[language as Lang];

    const [courses] = useState(INITIAL_COURSES);
    const [topics, setTopics] = useState<Topic[]>(INITIAL_TOPICS);
    const [selected, setSelected] = useState<Lesson>(INITIAL_TOPICS[0].lessons[0]);
    const [selectedTopic, setSelectedTopic] = useState(INITIAL_TOPICS[0].title);
    // Hallintasivulle (/luo-kurssi/hallinta) saavutaan aina kurssin etusivuosiossa.
    const [showFront, setShowFront] = useState(mode === "editor");
    const [courseLogo, setCourseLogo] = useState<string | null>(null);
    const [blocks, setBlocks] = useState<DocBlock[]>(INITIAL_BLOCKS);
    const [selectedBlock, setSelectedBlock] = useState(2);
    const [zoom, setZoom] = useState(100);
    const addBlock = (kind: DocBlock["kind"]) => {
        const id = blocks.reduce((max, b) => Math.max(max, b.id), 0) + 1;
        setBlocks((prev) => [...prev, { id, kind }]);
        setSelectedBlock(id);
    };
    const applyToSelected = (patch: Partial<DocBlock>) =>
        setBlocks((prev) => prev.map((b) => (b.id === selectedBlock ? { ...b, ...patch } : b)));
    const selectedBlockData = blocks.find((b) => b.id === selectedBlock);
    const selectedBlockColor =
        blocks.find((b) => b.id === selectedBlock)?.color || "#000000";
    const [tab, setTab] = useState<"sources" | "ai" | "tools">("sources");
    const [materials, setMaterials] = useState([
        { type: "PDF", label: "[Tiedoston nimi.pdf]" },
        { type: "Teksti", label: "[Tekstitiedoston nimi]" },
        { type: "Linkki", label: "[https://esimerkki.osoite]" },
        {
            type: "Video",
            label:
                language === "en"
                    ? "YouTube video [https://example.address/video] — the video audio is transcribed into text and subtitles as course material (FR-26)"
                    : "YouTube-video [https://esimerkki.osoite/video] — videon ääni litteroidaan tekstiksi ja tekstityksinä kurssimateriaalin pohjaksi (FR-26)",
        },
        { type: "Markdown", label: "[Tiedoston nimi.md]" },
    ]);
    const [matIdx, setMatIdx] = useState(0);
    const [otherLanguages, setOtherLanguages] = useState<{ name: string; status: "missing" | "translating" }[]>([
        { name: "[Kieli 2]", status: "missing" },
    ]);
    const [translateTargets, setTranslateTargets] = useState<string[]>([]);
    const [colorDialogOpen, setColorDialogOpen] = useState(false);
    const [dialogColor, setDialogColor] = useState("#000000");
    const [aiStatus, setAiStatus] = useState<string>(L.aiStatusDefault);
    const [aiName, setAiName] = useState("");
    const [toolNote, setToolNote] = useState<string>(L.toolNoteDefault);
    const [savedNote, setSavedNote] = useState<string | null>(null);

    const statusLabel = (s: CourseStatus) =>
        s === "draft"
            ? t("demoStatusDraft")
            : s === "inProgress"
              ? t("demoStatusInProgress")
              : s === "review"
                ? t("demoStatusReview")
                : t("demoStatusApproved");

    const createWithAi = () => {
        const purposeInput = document.getElementById("ai-purpose") as HTMLTextAreaElement | null;
        const name = aiName.trim() || "[Uusi kurssi]";
        const purpose = purposeInput?.value.trim() || "";
        const newTopic: Topic = {
            title: `${L.topicWord}: ${name}`,
            lessons: [{ id: "[osio-uusi]", title: L.draftSectionTitle, state: "draft" }],
        };
        setTopics((prev) => [...prev, newTopic]);
        setAiStatus(L.aiCreated + (purpose ? "" : L.aiCreatedNoPurpose));
    };

    const currentStepIdx = selected.state === "approved" ? 2 : selected.state === "review" ? 1 : 0;

    // Sivujärjestys navigointia varten: ensin kurssin etusivu, sitten osiot aiheittain.
    const pageList: ({ lesson: Lesson; topic: string } | null)[] = [
        null,
        ...topics.flatMap((topic) => topic.lessons.map((lesson) => ({ lesson, topic: topic.title }))),
    ];
    const currentPage = showFront
        ? 0
        : Math.max(1, pageList.findIndex((p) => p?.lesson.id === selected.id));
    const goToPage = (idx: number) => {
        const target = pageList[idx];
        if (idx === 0 || !target) {
            setShowFront(true);
            return;
        }
        setSelected(target.lesson);
        setSelectedTopic(target.topic);
        setShowFront(false);
    };

    const inputClass =
        "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground";
    const labelClass =
        "mb-1.5 block text-xs font-bold uppercase tracking-wide text-muted";
    const tabButton = (active: boolean) =>
        `flex-1 rounded-lg border px-2 py-2 text-xs font-semibold ${
            active
                ? "border-accent bg-accent text-accent-foreground"
                : "border-border bg-background text-foreground hover:border-accent"
        }`;

    return (
        <div>
            {/* Esittely ja luettelo: näkyy pääsivulla (/luo-kurssi) */}
            {mode === "main" && (
            <>
            <section className="rounded-2xl border border-border bg-surface p-8 shadow-sm">
                <Link href="/" className="mb-4 inline-block text-sm text-accent hover:underline">
                    ← {t("backToFrontPage")}
                </Link>
                <h1 className="text-3xl font-bold tracking-tight text-foreground">
                    {t("courseCreationTitle")}
                </h1>
                <p className="mt-4 max-w-3xl leading-relaxed text-foreground">{t("courseCreationLead")}</p>
                <p className="mt-3 max-w-3xl leading-relaxed text-muted">{t("courseCreationText")}</p>
                <div className="mt-5 flex flex-wrap gap-3">
                    <Link href="/luo-kurssi/hallinta" className={buttonClassName("primary")}>
                        + {t("newCourseButton")}
                    </Link>
                    <a href="#kurssiluettelo" className={buttonClassName("secondary")}>
                        {t("myCoursesTitle")} ↓
                    </a>
                </div>
                <div className="mt-6 grid gap-3 md:grid-cols-3">
                    {[
                        [L.step1Title, L.step1Text],
                        [L.step2Title, L.step2Text],
                        [L.step3Title, L.step3Text],
                    ].map(([title, text]) => (
                        <div key={title} className="rounded-xl border border-border bg-background p-4">
                            <b className="mb-1 block text-sm text-foreground">{title}</b>
                            <span className="text-sm leading-relaxed text-muted">{text}</span>
                        </div>
                    ))}
                </div>
            </section>

            <section id="kurssiluettelo" className="mt-10">
                <h2 className="text-2xl font-bold tracking-tight text-foreground">{t("myCoursesTitle")}</h2>
                <p className="mt-1 text-sm text-muted">{t("myCoursesNote")}</p>
                <div className="mt-4 flex flex-col gap-3">
                    {courses.map((course) => (
                        <article
                            key={course.title}
                            className="flex flex-wrap items-center gap-4 rounded-2xl border border-accent/30 bg-gradient-to-br from-accent/20 via-accent/5 to-transparent p-5 shadow-sm"
                        >
                            <div className="flex h-12 w-12 flex-none items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-xl">
                                📘
                            </div>
                            <div className="min-w-52 flex-1">
                                <h3 className="font-semibold text-foreground">{course.title}</h3>
                                <p className="text-sm text-muted">{L.sectionsMeta}</p>
                                <p className="mt-0.5 font-mono text-xs text-muted">
                                    knowvera.com/{slugify(course.title)}
                                </p>
                            </div>
                            <span
                                className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusChipClass(course.status)}`}
                            >
                                {statusLabel(course.status)}
                            </span>
                            <Link href="/luo-kurssi/hallinta" className={buttonClassName("secondary")}>
                                {t("editCourseButton")}
                            </Link>
                            {/* Vie kokeiden luonnin demoon (FR-21). */}
                            <Link
                                href="/luo-kurssi/kokeet"
                                className="inline-flex items-center justify-center gap-2 rounded-lg border border-orange-500 bg-orange-400 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-orange-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:border-orange-400 dark:bg-orange-500 dark:text-white dark:hover:bg-orange-400"
                            >
                                {t("createExamsAndTests")}
                            </Link>
                        </article>
                    ))}
                </div>
            </section>

            <section
                className="mt-10 rounded-2xl border border-accent/30 bg-gradient-to-br from-accent/20 via-accent/5 to-transparent p-6 shadow-sm"
                aria-labelledby="course-list-guide-heading"
            >
                <h2 id="course-list-guide-heading" className="text-xl font-bold tracking-tight text-foreground">
                    {t("guideTitle")}
                </h2>
                <div className="mt-4 grid gap-4 md:grid-cols-3">
                    <div>
                        <h3 className="font-semibold text-foreground">{t("guideCreateTitle")}</h3>
                        <p className="mt-1 text-sm leading-relaxed text-muted">{t("guideCreateText")}</p>
                    </div>
                    <div>
                        <h3 className="font-semibold text-foreground">{t("guideEditTitle")}</h3>
                        <p className="mt-1 text-sm leading-relaxed text-muted">{t("guideEditText")}</p>
                    </div>
                    <div>
                        <h3 className="font-semibold text-foreground">{t("guideExamsTitle")}</h3>
                        <p className="mt-1 text-sm leading-relaxed text-muted">{t("guideExamsText")}</p>
                    </div>
                </div>
            </section>

            </>
            )}

            {mode === "editor" && (
            <>
            <Link href="/luo-kurssi" className="mb-4 inline-block text-sm text-accent hover:underline">
                ← {language === "fi" ? "Takaisin kurssiluetteloon" : "Back to the course list"}
            </Link>
            <section id="hallintademo">
                <h2 className="text-2xl font-bold tracking-tight text-foreground">{L.editorTitle}</h2>
                <div className="mt-4 grid items-start gap-4 lg:grid-cols-[280px_minmax(0,1fr)_320px]">
                    {/* Vasen: aihevalikko */}
                    <div className="rounded-2xl border border-border bg-background p-4 shadow-sm">
                        <label className="mb-3 flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-border bg-surface p-2.5 hover:border-accent">
                            <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                aria-label={L.addCourseLogo}
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) setCourseLogo(URL.createObjectURL(file));
                                }}
                            />
                            {/* eslint-disable-next-line @next/next/no-img-element -- käyttäjän valitsema demologo */}
                            <img
                                src={courseLogo ?? "/images/logo.png"}
                                alt=""
                                className="h-11 w-auto rounded-md border border-border bg-white object-contain p-0.5"
                            />
                            <span className="text-sm font-medium text-foreground">+ {L.addCourseLogo}</span>
                        </label>
                        <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">
                            {L.topicsHeading} · [Kurssin aihe]
                        </h3>
                        {/* Kurssin etusivu ylimpänä ennen aiheita 1, 2, ... */}
                        <button
                            type="button"
                            onClick={() => setShowFront(true)}
                            className={`mb-1 flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm font-semibold text-foreground hover:bg-accent/10 ${
                                showFront ? "bg-accent/10 outline outline-1 outline-accent" : ""
                            }`}
                        >
                            <span aria-hidden="true">⌂</span>
                            <span className="flex-1">{language === "fi" ? "Etusivu" : "Front page"}</span>
                            <span className="text-xs font-normal text-muted">[Kurssin etusivu]</span>
                        </button>
                        {topics.map((topic) => (
                            <div key={topic.title} className="border-t border-border py-2 first:border-t-0">
                                <div className="flex items-center gap-2 px-1 py-1 text-sm font-semibold text-foreground">
                                    <span>{topic.title}</span>
                                    <span className="ml-auto text-xs font-normal text-muted">
                                        [{topic.lessons.length} {L.sectionsWord}]
                                    </span>
                                </div>
                                {topic.lessons.map((lesson) => (
                                    <button
                                        key={lesson.id}
                                        type="button"
                                        onClick={() => {
                                            setSelected(lesson);
                                            setSelectedTopic(topic.title);
                                            setShowFront(false);
                                        }}
                                        className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 pl-5 text-left text-sm text-foreground hover:bg-accent/10 ${
                                            selected.id === lesson.id ? "bg-accent/10 outline outline-1 outline-accent" : ""
                                        }`}
                                    >
                                        <span
                                            className={`h-2.5 w-2.5 flex-none rounded-full ${
                                                lesson.state === "approved"
                                                    ? "bg-emerald-500"
                                                    : lesson.state === "inProgress"
                                                      ? "bg-yellow-500"
                                                      : "bg-orange-400"
                                            }`}
                                        />
                                        <span className="flex-1">{lesson.title}</span>
                                        <span
                                            className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-semibold ${statusChipClass(lesson.state)}`}
                                        >
                                            {statusLabel(lesson.state)}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        ))}
                        <div className="mt-3 flex gap-2">
                            <Button variant="secondary">{L.addTopic}</Button>
                            <Button variant="secondary">{L.addSection}</Button>
                        </div>
                    </div>

                    {/* Keski: muokattava sisältöalue */}
                    <div className="rounded-2xl border border-border bg-background shadow-sm">
                        <div className="border-b border-border p-5">
                            <h3 className="text-xl font-bold text-foreground">
                                {showFront
                                    ? language === "fi"
                                        ? "Kurssin etusivu"
                                        : "Course front page"
                                    : selected.title}
                            </h3>
                            <p className="mt-1 text-sm text-muted">
                                {showFront
                                    ? `[Kurssin aihe] · ${language === "fi" ? "Etusivu" : "Front page"}`
                                    : `${selectedTopic} · ${L.idLabel} ${selected.id} · ${statusLabel(selected.state)}`}
                            </p>
                        </div>
                        <div className="flex items-center justify-end gap-1.5 border-b border-border px-4 py-2">
                            <button
                                type="button"
                                className="rounded-md border border-border px-2.5 py-1 text-sm text-foreground hover:border-accent"
                                aria-label={language === "fi" ? "Vähennä zoomausta" : "Zoom out"}
                                onClick={() => setZoom((z) => Math.max(50, z - 10))}
                            >
                                −
                            </button>
                            <button
                                type="button"
                                className="min-w-14 rounded-md px-2 py-1 text-center text-sm font-medium text-foreground hover:bg-surface"
                                aria-label={language === "fi" ? "Palauta zoom 100 prosenttiin" : "Reset zoom to 100 percent"}
                                onClick={() => setZoom(100)}
                            >
                                {zoom}%
                            </button>
                            <button
                                type="button"
                                className="rounded-md border border-border px-2.5 py-1 text-sm text-foreground hover:border-accent"
                                aria-label={language === "fi" ? "Lisää zoomausta" : "Zoom in"}
                                onClick={() => setZoom((z) => Math.min(200, z + 10))}
                            >
                                +
                            </button>
                        </div>
                        <div className="bg-slate-200 p-3 dark:bg-slate-800 sm:p-4">
                            <div
                                className="w-full bg-white p-6 font-[Arial,Helvetica,sans-serif] text-slate-900 shadow sm:p-10"
                                style={{ fontSize: `${zoom}%` }}
                            >
                                {showFront ? (
                                    <div>
                                        <h4 className="text-[1.75em] font-bold">[Kurssin aihe]</h4>
                                        <p className="mt-3 leading-relaxed">
                                            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod
                                            tempor incididunt ut labore et dolore magna aliqua. Kurssin kuvaus ja
                                            tarkoitus näkyvät tässä oppijalle suunnitellulla etusivulla.
                                        </p>
                                        <div className="mt-6 flex flex-col gap-3">
                                            {topics.map((topic) => (
                                                <div key={topic.title} className="border border-slate-300 p-4">
                                                    <div className="font-bold">{topic.title}</div>
                                                    <p className="text-[0.875em] text-slate-600">
                                                        [{topic.lessons.length} {L.sectionsWord}]
                                                    </p>
                                                    <ul className="mt-2 flex flex-col gap-1">
                                                        {topic.lessons.map((lesson) => (
                                                            <li key={lesson.id}>
                                                                <button
                                                                    type="button"
                                                                    className="text-[0.875em] text-blue-700 underline"
                                                                    onClick={() => {
                                                                        setSelected(lesson);
                                                                        setSelectedTopic(topic.title);
                                                                        setShowFront(false);
                                                                    }}
                                                                >
                                                                    {lesson.title}
                                                                </button>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex flex-col gap-4">
                                        {blocks.map((block) => (
                                            <DocBlockView
                                                key={block.id}
                                                block={block}
                                                selected={selectedBlock === block.id}
                                                onSelect={() => setSelectedBlock(block.id)}
                                                isFi={language === "fi"}
                                            />
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="flex items-center justify-between border-t border-border px-5 py-3">
                            <Button variant="secondary" disabled={currentPage === 0} onClick={() => goToPage(currentPage - 1)}>
                                ← {language === "fi" ? "Edellinen" : "Previous"}
                            </Button>
                            <span className="text-sm text-muted">
                                {currentPage + 1} / {pageList.length}
                            </span>
                            <Button
                                variant="secondary"
                                disabled={currentPage >= pageList.length - 1}
                                onClick={() => goToPage(currentPage + 1)}
                            >
                                {language === "fi" ? "Seuraava" : "Next"} →
                            </Button>
                        </div>
                        {!showFront && (
                        <>
                        <div className="flex flex-wrap items-center gap-2 px-5 py-3">
                            <span className="text-sm text-muted">
                                <b className="text-emerald-600 dark:text-emerald-400">{L.validationOk}</b> · {L.validationNotes}
                            </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 border-t border-border p-5">
                            <Button variant="secondary" onClick={() => setSavedNote(L.savedNote)}>
                                {L.saveDraft}
                            </Button>
                            <Button variant="secondary" onClick={() => setSavedNote(L.reviewNote)}>
                                {L.sendReview}
                            </Button>
                            <Button disabled>{language === "fi" ? "Julkaise" : "Publish"}</Button>
                            <span className="text-sm text-muted">{savedNote ?? L.publishHint}</span>
                        </div>
                        </>
                        )}
                    </div>

                    {/* Oikea: välilehdet */}
                    <div className="rounded-2xl border border-border bg-background shadow-sm">
                        <div className="flex gap-1.5 p-3 pb-0" role="tablist" aria-label={L.toolsHeading}>
                            <button type="button" role="tab" aria-selected={tab === "sources"} className={tabButton(tab === "sources")} onClick={() => setTab("sources")}>
                                {L.tabSources}
                            </button>
                            <button type="button" role="tab" aria-selected={tab === "ai"} className={tabButton(tab === "ai")} onClick={() => setTab("ai")}>
                                {L.tabAi}
                            </button>
                            <button type="button" role="tab" aria-selected={tab === "tools"} className={tabButton(tab === "tools")} onClick={() => setTab("tools")}>
                                {L.tabTools}
                            </button>
                        </div>

                        {tab === "sources" && (
                            <div className="p-4" role="tabpanel">
                                <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">
                                    {L.sourcesHeading}{" "}
                                    <span className="ml-1 inline-block rounded-full border border-yellow-400 bg-yellow-100 px-2 py-0.5 text-[11px] font-semibold text-yellow-800 dark:bg-yellow-500/10 dark:text-yellow-300">
                                        {L.licenseMissing}
                                    </span>
                                </h3>
                                <div className="mb-2">
                                    <span className="mr-1 rounded-md bg-accent/10 px-2 py-0.5 text-xs font-semibold text-accent">[SRC-XXX]</span>
                                    <span className="mr-1 rounded-md bg-accent/10 px-2 py-0.5 text-xs font-semibold text-accent">[SRC-YYY]</span>
                                </div>
                                <Kv label={L.license} value={L.licenseMissingValue} />
                                <Kv label={L.publicCitation} value={L.publicCitationValue} />
                                <Kv label={L.reviewState} value={L.reviewStateValue} />
                                <h3 className="mb-1 mt-4 text-xs font-bold uppercase tracking-wide text-muted">
                                    {L.materialsHeading}
                                </h3>
                                <div>
                                    {materials.map((m, i) => (
                                        <div key={`${m.type}-${i}`} className="my-1.5 flex items-center gap-2 rounded-lg border border-border px-2.5 py-1.5 text-sm">
                                            <span className="text-[11px] font-bold uppercase tracking-wide text-accent">{m.type}</span>
                                            <span className="flex-1 text-foreground">{m.label}</span>
                                            <Button
                                                variant="secondary"
                                                className="px-2 py-1 text-xs"
                                                onClick={() => setMaterials((prev) => prev.filter((_, j) => j !== i))}
                                            >
                                                {L.remove}
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                                <Button
                                    variant="secondary"
                                    className="mt-2"
                                    onClick={() => {
                                        setMaterials((prev) => [...prev, MATERIAL_CYCLE[matIdx % MATERIAL_CYCLE.length]]);
                                        setMatIdx((n) => n + 1);
                                    }}
                                >
                                    {L.addMaterial}
                                </Button>
                                <p className="mt-2 text-sm text-muted">{L.materialsNote}</p>
                            </div>
                        )}

                        {tab === "ai" && (
                            <div className="p-4" role="tabpanel">
                                <h3 className="mb-1 text-xs font-bold uppercase tracking-wide text-muted">{L.aiHeading}</h3>
                                <div className="border-t border-border py-2.5">
                                    <label htmlFor="ai-course-name" className={labelClass}>{L.aiName}</label>
                                    <input
                                        id="ai-course-name"
                                        type="text"
                                        placeholder={L.aiNamePlaceholder}
                                        className={inputClass}
                                        value={aiName}
                                        onChange={(e) => setAiName(e.target.value)}
                                    />
                                    <div className="mt-2 rounded-lg border border-border bg-surface px-3 py-2">
                                        <span className={labelClass}>{L.webAddress}</span>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="font-mono text-sm text-foreground">
                                                knowvera.com/<b>{slugify(aiName)}</b>
                                            </span>
                                            <span className="inline-block rounded-full border border-emerald-300 bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-300">
                                                ✓ {L.addressAvailable}
                                            </span>
                                        </div>
                                        <p className="mt-1 text-xs text-muted">{L.addressHint}</p>
                                    </div>
                                </div>
                                <div className="border-t border-border py-2.5">
                                    <label htmlFor="ai-purpose" className={labelClass}>{L.aiPurpose}</label>
                                    <textarea id="ai-purpose" placeholder={L.aiPurposePlaceholder} rows={4} className={inputClass} />
                                </div>
                                <div className="border-t border-border py-2.5">
                                    <label htmlFor="ai-audience" className={labelClass}>{L.aiAudience}</label>
                                    <select id="ai-audience" className={inputClass} defaultValue={L.aiAudience2}>
                                        <option>{L.aiAudience1}</option>
                                        <option>{L.aiAudience2}</option>
                                        <option>{L.aiAudience3}</option>
                                    </select>
                                </div>
                                <div className="border-t border-border py-2.5">
                                    <label htmlFor="ai-level" className={labelClass}>{L.aiLevel}</label>
                                    <select id="ai-level" className={inputClass} defaultValue="[Taso B]">
                                        <option>[Taso A]</option>
                                        <option>[Taso B]</option>
                                        <option>[Taso C]</option>
                                    </select>
                                </div>
                                <div className="border-t border-border py-2.5">
                                    <label htmlFor="ai-language" className={labelClass}>{L.aiLanguage}</label>
                                    <select id="ai-language" className={inputClass} defaultValue="[Kieli 1]">
                                        <option>[Kieli 1]</option>
                                        <option>[Kieli 2]</option>
                                    </select>
                                </div>
                                <div className="border-t border-border py-2.5">
                                    <label htmlFor="ai-modules" className={labelClass}>{L.aiModulesCount}</label>
                                    <select id="ai-modules" className={inputClass} defaultValue="6">
                                        <option>2</option>
                                        <option>4</option>
                                        <option>6</option>
                                        <option>8</option>
                                    </select>
                                </div>
                                <div className="border-t border-border py-2.5">
                                    <span className={labelClass}>{L.aiMaterials}</span>
                                    <label className="flex items-center gap-2 py-0.5 text-sm text-foreground">
                                        <input type="checkbox" defaultChecked /> {L.aiMatAdded}
                                    </label>
                                    <label className="flex items-center gap-2 py-0.5 text-sm text-foreground">
                                        <input type="checkbox" /> {L.aiMatLinks}
                                    </label>
                                    <label className="flex items-center gap-2 py-0.5 text-sm text-foreground">
                                        <input type="checkbox" /> {L.aiMatVideo}
                                    </label>
                                </div>
                                <div className="border-t border-border py-2.5">
                                    <label htmlFor="ai-style" className={labelClass}>{L.aiStyle}</label>
                                    <select id="ai-style" className={inputClass} defaultValue="[Peruspohja]">
                                        <option>[Peruspohja]</option>
                                        <option>[Pohja 2]</option>
                                        <option>[Oma brändipohja]</option>
                                    </select>
                                </div>
                                <div className="border-t border-border py-2.5">
                                    <label className="flex items-center gap-2 py-0.5 text-sm text-foreground">
                                        <input type="checkbox" /> {L.aiExercises}
                                    </label>
                                    <label className="flex items-center gap-2 py-0.5 text-sm text-foreground">
                                        <input type="checkbox" defaultChecked /> {L.aiSourcesAuto}
                                    </label>
                                </div>
                                <div className="border-t border-border py-2.5">
                                    <label htmlFor="ai-extra" className={labelClass}>{L.aiExtra}</label>
                                    <textarea id="ai-extra" placeholder={L.aiExtraPlaceholder} rows={2} className={inputClass} />
                                </div>
                                <p className="mt-1 text-sm text-muted">{aiStatus}</p>
                                <Button className="mt-3 w-full py-2.5" onClick={createWithAi}>
                                    {L.aiCreate}
                                </Button>
                            </div>
                        )}

                        {tab === "tools" && (
                            <div className="p-4" role="tabpanel">
                                <h3 className="mb-1 text-xs font-bold uppercase tracking-wide text-muted">
                                    {L.toolsHeading}
                                </h3>
                                <div className="border-t border-border py-2.5">
                                    <span className={labelClass}>{L.colorsHeading}</span>
                                    <span className="mb-1 block text-sm text-foreground">{L.fontColor}</span>
                                    <div className="flex items-center gap-3">
                                        <button
                                            type="button"
                                            aria-label={L.fontColor}
                                            title={L.colorPickerHint}
                                            onClick={() => {
                                                setDialogColor(selectedBlockColor);
                                                setColorDialogOpen(true);
                                            }}
                                            className="relative h-16 w-16 flex-none rounded-full border border-border shadow-sm"
                                            style={{
                                                background:
                                                    "conic-gradient(#ff0000, #ff8000, #ffff00, #00d000, #00b0f0, #0000ff, #8000ff, #ff00a8, #ff0000)",
                                            }}
                                        >
                                            <span
                                                className="absolute inset-0 m-auto h-9 w-9 rounded-full border-2 border-white shadow"
                                                style={{ backgroundColor: selectedBlockColor }}
                                            />
                                        </button>
                                        <div>
                                            <div className="font-mono text-sm uppercase text-foreground">
                                                {selectedBlockColor}
                                            </div>
                                            <div className="text-sm text-muted">{L.colorPickerHint}</div>
                                        </div>
                                    </div>
                                    <span className="mb-1 mt-3 block text-sm text-foreground">{L.highlightColor}</span>
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        <Button variant="secondary" className="px-2 py-1 text-xs" onClick={() => applyToSelected({ bg: undefined })}>
                                            {L.noHighlight}
                                        </Button>
                                        {["#fef08a", "#bbf7d0", "#fbcfe8", "#bfdbfe", "#fed7aa"].map((hex) => (
                                            <button
                                                key={hex}
                                                type="button"
                                                aria-label={hex}
                                                onClick={() => applyToSelected({ bg: hex })}
                                                className="h-8 w-8 rounded-full border border-border"
                                                style={{ backgroundColor: hex }}
                                            />
                                        ))}
                                    </div>
                                    <p className="mt-2 text-sm text-muted">{L.colorsHint}</p>
                                </div>
                                {colorDialogOpen && (
                                    <div
                                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                                        role="presentation"
                                        onClick={() => setColorDialogOpen(false)}
                                    >
                                        <div
                                            role="dialog"
                                            aria-modal="true"
                                            aria-label={L.colorDialogTitle}
                                            className="w-full max-w-md rounded-2xl border border-border bg-background p-5 shadow-lg"
                                            onClick={(event) => event.stopPropagation()}
                                        >
                                            <div className="mb-3 flex items-start justify-between">
                                                <h4 className="text-lg font-bold text-foreground">{L.colorDialogTitle}</h4>
                                                <button
                                                    type="button"
                                                    onClick={() => setColorDialogOpen(false)}
                                                    className="rounded-md px-2 py-1 text-muted hover:bg-surface hover:text-foreground"
                                                    aria-label={t("loginCancel")}
                                                >
                                                    ✕
                                                </button>
                                            </div>
                                            <div
                                                className="h-20 w-full rounded-lg border border-border"
                                                style={{ backgroundColor: dialogColor }}
                                            />
                                            <div className="mt-1 text-right font-mono text-sm uppercase text-muted">
                                                {dialogColor}
                                            </div>
                                            <div className="mt-3 grid grid-cols-8 gap-1.5">
                                                {COLOR_PICKER_PALETTE.map((hex) => (
                                                    <button
                                                        key={hex}
                                                        type="button"
                                                        aria-label={hex}
                                                        onClick={() => setDialogColor(hex)}
                                                        className={`h-8 rounded border border-border ${
                                                            dialogColor.toLowerCase() === hex.toLowerCase()
                                                                ? "ring-2 ring-accent ring-offset-1"
                                                                : ""
                                                        }`}
                                                        style={{ backgroundColor: hex }}
                                                    />
                                                ))}
                                            </div>
                                            <div className="mt-4 grid grid-cols-4 gap-2">
                                                {(["r", "g", "b"] as const).map((key) => (
                                                    <label key={key} className="text-xs font-bold uppercase text-muted">
                                                        {key}
                                                        <input
                                                            type="number"
                                                            min={0}
                                                            max={255}
                                                            value={hexToRgb(dialogColor)[key]}
                                                            onChange={(e) => {
                                                                const rgb = hexToRgb(dialogColor);
                                                                rgb[key] = Number(e.target.value);
                                                                setDialogColor(rgbToHex(rgb.r, rgb.g, rgb.b));
                                                            }}
                                                            className="mt-1 w-full rounded-lg border border-border bg-background px-2 py-1.5 text-sm normal-case text-foreground"
                                                        />
                                                    </label>
                                                ))}
                                                <label className="text-xs font-bold uppercase text-muted">
                                                    HEX
                                                    <input
                                                        type="text"
                                                        value={dialogColor.toUpperCase()}
                                                        onChange={(e) => {
                                                            const v = e.target.value.trim();
                                                            if (/^#?[0-9a-fA-F]{6}$/.test(v)) {
                                                                setDialogColor(v.startsWith("#") ? v : `#${v}`);
                                                            }
                                                        }}
                                                        className="mt-1 w-full rounded-lg border border-border bg-background px-2 py-1.5 font-mono text-sm normal-case text-foreground"
                                                    />
                                                </label>
                                            </div>
                                            <div className="mt-5 flex justify-end gap-2">
                                                <Button variant="secondary" onClick={() => setColorDialogOpen(false)}>
                                                    {t("loginCancel")}
                                                </Button>
                                                <Button
                                                    onClick={() => {
                                                        applyToSelected({ color: dialogColor });
                                                        setColorDialogOpen(false);
                                                    }}
                                                >
                                                    {L.colorApply}
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div className="border-t border-border py-2.5">
                                    <span className={labelClass}>{L.addContentHeading}</span>
                                    <div className="flex flex-wrap gap-1.5">
                                        <Button variant="secondary" onClick={() => addBlock("image")}>{L.addImage}</Button>
                                        <Button variant="secondary" onClick={() => addBlock("video")}>{L.addVideo}</Button>
                                        <Button variant="secondary" onClick={() => addBlock("paragraph")}>{L.addTextBlock}</Button>
                                        <Button variant="secondary" onClick={() => addBlock("table")}>{L.addTableBlock}</Button>
                                        <Button variant="secondary" onClick={() => addBlock("callout")}>{L.addCalloutBlock}</Button>
                                        <Button variant="secondary" onClick={() => addBlock("link")}>{L.addLinkBlock}</Button>
                                        <Button variant="secondary" onClick={() => addBlock("bulletList")}>{L.addBulletList}</Button>
                                        <Button variant="secondary" onClick={() => addBlock("numberedList")}>{L.addNumberedList}</Button>
                                    </div>
                                </div>
                                <div className="border-t border-border py-2.5">
                                    <span className={labelClass}>{L.fontHeading}</span>
                                    <select
                                        className={inputClass}
                                        value={selectedBlockData?.fontFamily || "Arial"}
                                        onChange={(e) => applyToSelected({ fontFamily: e.target.value })}
                                        aria-label={L.fontHeading}
                                    >
                                        {FONT_FAMILIES.map((font) => (
                                            <option key={font} value={font} style={{ fontFamily: font }}>
                                                {font}
                                            </option>
                                        ))}
                                    </select>
                                    <span className="mb-1 mt-3 block text-sm text-foreground">{L.toolList === "Luettelo" ? "Sisennys" : "Indent"}</span>
                                    <div className="flex gap-1.5">
                                        <Button
                                            variant="secondary"
                                            className="px-2.5 py-1.5"
                                            onClick={() =>
                                                applyToSelected({
                                                    indent: Math.max(0, (selectedBlockData?.indent || 0) - 1),
                                                })
                                            }
                                        >
                                            {"←"} {L.indentDecrease}
                                        </Button>
                                        <Button
                                            variant="secondary"
                                            className="px-2.5 py-1.5"
                                            onClick={() =>
                                                applyToSelected({
                                                    indent: Math.min(4, (selectedBlockData?.indent || 0) + 1),
                                                })
                                            }
                                        >
                                            {"→"} {L.indentIncrease}
                                        </Button>
                                    </div>
                                </div>
                                <div className="border-t border-border py-2.5">
                                    <span className={labelClass}>{L.formatting}</span>
                                    <div className="flex flex-wrap gap-1.5">
<Button
                                            variant={selectedBlockData?.bold ? "primary" : "secondary"}
                                            className="px-3 py-1.5 font-bold"
                                            aria-pressed={!!selectedBlockData?.bold}
                                            aria-label={L.toolBold}
                                            onClick={() => applyToSelected({ bold: !selectedBlockData?.bold })}
                                        >
                                            B
                                        </Button>
                                        <Button
                                            variant={selectedBlockData?.italic ? "primary" : "secondary"}
                                            className="px-3 py-1.5 italic"
                                            aria-pressed={!!selectedBlockData?.italic}
                                            aria-label={L.toolItalic}
                                            onClick={() => applyToSelected({ italic: !selectedBlockData?.italic })}
                                        >
                                            I
                                        </Button>
                                        <Button variant="secondary" className="px-2.5 py-1.5" onClick={() => addBlock("link")}>
                                            {L.toolLink}
                                        </Button>
                                        <Button variant="secondary" className="px-2.5 py-1.5" onClick={() => addBlock("bulletList")}>
                                            {L.toolList}
                                        </Button>
                                        <Button
                                            variant="secondary"
                                            className="px-2.5 py-1.5"
                                            onClick={() => setToolNote(`${L.toolClicked}${L.toolSource} (demo)`)}
                                        >
                                            {L.toolSource}
                                        </Button>
                                    </div>
                                    <p className="mt-2 text-sm text-muted">{toolNote}</p>
                                </div>
                                <div className="border-t border-border py-2.5">
                                    <span className={labelClass}>{L.stateHeading}</span>
                                    <div className="flex flex-wrap gap-1.5">
                                        {STEPS.map((step, i) => (
                                            <span
                                                key={step}
                                                className={`rounded-full border px-2.5 py-0.5 text-[11px] ${
                                                    i === currentStepIdx
                                                        ? "border-accent bg-accent font-bold text-accent-foreground"
                                                        : "border-border text-muted"
                                                }`}
                                            >
                                                {step}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                <div className="border-t border-border py-2.5">
                                    <span className={labelClass}>{L.metadataHeading}</span>
                                    <Kv label={L.idLabel} value={selected.id} />
                                    <Kv label={L.topicLabel} value={selectedTopic} />
                                    <Kv label={L.languageLabel} value="[Kieli 1]" />
                                    <Kv label={L.visibilityLabel} value={L.visibilityValue} />
                                    <Kv
                                        label={L.webAddress}
                                        value={`knowvera.com/${slugify(aiName || "[Kurssin aihe]")}`}
                                    />
                                </div>
                                <div className="border-t border-border py-2.5">
                                    <span className={labelClass}>{L.languageVersions}</span>
                                    <span className="mb-1 block text-sm font-medium text-foreground">{L.mainLanguage}</span>
                                    <Kv label="[Kieli 1]" value={L.langReady} />
                                    <span className="mb-1 mt-3 block text-sm font-medium text-foreground">{L.otherLanguages}</span>
                                    {otherLanguages.map((lang) => (
                                        <Kv
                                            key={lang.name}
                                            label={lang.name}
                                            value={lang.status === "missing" ? L.langMissing : L.translating}
                                        />
                                    ))}
                                    <span className="mb-1 mt-4 block text-sm font-medium text-foreground">
                                        {L.translateToHeading}
                                    </span>
                                    <div className="flex flex-col gap-1">
                                        {L.targetLanguages.map((name) => (
                                            <label key={name} className="flex items-center gap-2 text-sm text-foreground">
                                                <input
                                                    type="checkbox"
                                                    checked={translateTargets.includes(name)}
                                                    disabled={otherLanguages.some((l) => l.name === name)}
                                                    onChange={(e) =>
                                                        setTranslateTargets((prev) =>
                                                            e.target.checked
                                                                ? [...prev, name]
                                                                : prev.filter((n) => n !== name),
                                                        )
                                                    }
                                                />
                                                {name}
                                            </label>
                                        ))}
                                    </div>
                                    <Button
                                        variant="secondary"
                                        className="mt-3"
                                        disabled={translateTargets.length === 0}
                                        onClick={() => {
                                            setOtherLanguages((prev) => [
                                                ...prev,
                                                ...translateTargets
                                                    .filter((name) => !prev.some((l) => l.name === name))
                                                    .map((name) => ({
                                                        name,
                                                        status: "translating" as const,
                                                    })),
                                            ]);
                                            setTranslateTargets([]);
                                        }}
                                    >
                                        {L.translateButton}
                                    </Button>
                                </div>
                                <div className="border-t border-border py-2.5">
                                    <span className={labelClass}>{L.categoryHeading}</span>
                                    <Tag>[Pääkategoria]</Tag>
                                    <div className="mt-1">
                                        <Tag>[tagi 1]</Tag>
                                        <Tag>[tagi 2]</Tag>
                                        <Tag>[tagi 3]</Tag>
                                    </div>
                                </div>
                                <div className="border-t border-border py-2.5">
                                    <span className={labelClass}>{L.validationHeading}</span>
                                    <ul className="list-disc pl-5 text-sm leading-relaxed text-foreground">
                                        <li>{L.vOk}</li>
                                        <li>! {L.vWarn1}</li>
                                        <li>! {L.vWarn2}</li>
                                    </ul>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </section>
            </>
            )}
        </div>
    );
}

const IMAGE_PLACEHOLDER =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
          <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#7dd3fc"/><stop offset="1" stop-color="#e0f2fe"/>
          </linearGradient></defs>
          <rect width="800" height="450" fill="url(#sky)"/>
          <circle cx="640" cy="90" r="42" fill="#fde047"/>
          <path d="M0 450 L220 220 L420 450 Z" fill="#38bdf8"/>
          <path d="M260 450 L520 170 L800 450 Z" fill="#0284c7"/>
          <path d="M480 450 L660 280 L800 450 Z" fill="#075985"/>
        </svg>`,
    );

// Puhdas asiakirjanäkymä (Word-tyyli): ei lohkojen tyyppimerkintöjä tai handleja.
// Valittu lohko korostuu vain tilapäisesti, kun sitä klikataan muokkausta varten.
function DocBlockView({
    block,
    selected,
    onSelect,
    isFi,
}: {
    block: DocBlock;
    selected: boolean;
    onSelect: () => void;
    isFi: boolean;
}) {
    const style: React.CSSProperties = {
        color: block.color,
        backgroundColor: block.bg,
        fontFamily: block.fontFamily,
        fontWeight: block.bold ? 700 : undefined,
        fontStyle: block.italic ? "italic" : undefined,
        marginLeft: block.indent ? block.indent * 28 : undefined,
    };
    const cls = `cursor-text ${selected ? "ring-2 ring-accent ring-offset-2" : ""}`;

    if (block.kind === "heading") {
        return (
            <div className={cls} style={style} onClick={onSelect}>
                <h4 className="text-[1.5em] font-bold">Lorem ipsum dolor sit amet</h4>
            </div>
        );
    }
    if (block.kind === "table") {
        return (
            <div className={cls} style={style} onClick={onSelect}>
                <table className="w-full border-collapse text-[0.875em]">
                    <thead>
                        <tr>
                            {["Lorem", "Ipsum", "Dolor"].map((h) => (
                                <th key={h} className="border border-slate-400 px-2.5 py-1.5 text-left font-bold">
                                    {h}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td className="border border-slate-400 px-2.5 py-1.5">Sit amet</td>
                            <td className="border border-slate-400 px-2.5 py-1.5">Consectetur adipiscing elit</td>
                            <td className="border border-slate-400 px-2.5 py-1.5">Sed do eiusmod</td>
                        </tr>
                        <tr>
                            <td className="border border-slate-400 px-2.5 py-1.5">Tempor incididunt</td>
                            <td className="border border-slate-400 px-2.5 py-1.5">Ut labore et dolore</td>
                            <td className="border border-slate-400 px-2.5 py-1.5">Magna aliqua</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        );
    }
    if (block.kind === "callout") {
        return (
            <div className={cls} style={style} onClick={onSelect}>
                <p className="border-l-4 border-blue-600 px-4 py-2" style={{ backgroundColor: block.bg ?? "#eff6ff" }}>
                    <b>{isFi ? "Huomio:" : "Note:"}</b> Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor
                    incididunt ut labore et dolore magna aliqua.
                </p>
            </div>
        );
    }
    if (block.kind === "image") {
        return (
            <figure className={cls} style={style} onClick={onSelect}>
                {/* eslint-disable-next-line @next/next/no-img-element -- demo-paikkakuva data-URI-muodossa */}
                <img src={IMAGE_PLACEHOLDER} alt="Esimerkkikuva (demo)" className="w-full" />
                <figcaption className="mt-1 text-center text-[0.875em] text-slate-500">{isFi ? "Kuva 1" : "Image 1"}</figcaption>
            </figure>
        );
    }
    if (block.kind === "video") {
        return (
            <figure className={cls} style={style} onClick={onSelect}>
                <div className="flex aspect-video w-full items-center justify-center bg-black">
                    <span className="text-[3em] text-white" aria-hidden="true">
                        &#9654;
                    </span>
                </div>
                <figcaption className="mt-1 text-center text-[0.875em] text-slate-500">Video 1</figcaption>
            </figure>
        );
    }
    if (block.kind === "bulletList" || block.kind === "numberedList") {
        const items = [
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit",
            "Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua",
            "Ut enim ad minim veniam, quis nostrud exercitation ullamco",
        ];
        return (
            <div className={cls} style={style} onClick={onSelect}>
                {block.kind === "bulletList" ? (
                    <ul className="list-disc pl-6 leading-relaxed">
                        {items.map((item) => (
                            <li key={item}>{item}</li>
                        ))}
                    </ul>
                ) : (
                    <ol className="list-decimal pl-6 leading-relaxed">
                        {items.map((item) => (
                            <li key={item}>{item}</li>
                        ))}
                    </ol>
                )}
            </div>
        );
    }
        if (block.kind === "link") {
        return (
            <p className={cls} style={style} onClick={onSelect}>
                <span className="text-blue-700 underline">{isFi ? "[Linkin teksti – https://esimerkki.osoite]" : "[Link text – https://example.address]"}</span>
            </p>
        );
    }
    return (
        <p className={`${cls} leading-relaxed`} style={style} onClick={onSelect}>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et
            dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip
            ex ea commodo consequat.
        </p>
    );
}

function Kv({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex justify-between gap-3 py-0.5 text-sm">
            <span className="text-muted">{label}</span>
            <b className="text-right text-foreground">{value}</b>
        </div>
    );
}

function Tag({ children }: { children: React.ReactNode }) {
    return (
        <span className="mr-1 inline-block rounded-full border border-border bg-surface px-2.5 py-0.5 text-xs text-foreground">
            {children}
        </span>
    );
}
