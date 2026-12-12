"use client";

// Kokeiden ja testien luontisivut (FR-21 / FR-10): etusivu koepohjineen ja
// kolmipaneelinen hallintademo. Rakenne seuraa kurssinhallinnan demoa
// (vasen aihevalikko, keskellä asiakirja, oikealla välilehdet), mutta
// kohteina ovat kokeet, testit ja harjoitukset. Vain demo: AI-analyysi ja
// lisäykset päivittävät sivun tilaa, varsinaista tekoälyä ei käytetä.
import { useEffect, useRef, useState, type PointerEvent } from "react";
import Link from "next/link";
import {
    ApiError,
    createAiRequest,
    generateAiRequest,
    getAiRequest,
    getAuthoringExam,
    publishAuthoringExam,
    saveAuthoringExam,
} from "@/lib/api";
import { FormattedText, wrapInlineSelection } from "@/lib/formatText";
import { CURATED_SYSTEM_FONTS, loadGoogleFont, loadLocalSystemFonts, preloadCustomFonts, rememberCustomFont } from "@/lib/fonts";
import type { ExamDocument, ExamItem as BackendExamItem } from "@/lib/types";

import { useLanguage } from "@/contexts/LanguageProvider";
import { Button, buttonClassName } from "@/components/ui/Button";

const TEXT = {
    fi: {
        back: "← Takaisin kurssin luonnin pääsivulle",
        title: "Luo kokeita ja testejä",
        lead: "Laadi kokeet, testit ja harjoitukset kurssimateriaalista valmiilla pohjilla tai tyhjästä. AI-professori analysoi kurssimateriaalin ja ehdottaa aiheet sekä koe-, testi- ja harjoitusvaihtoehdot — sinä hyväksyt ehdotukset ja muokkaat dokumentteja haluamaasi muotoon.",
        text: "Jokainen koe, testi ja harjoitus rakentuu kysymyslohkoista: monivalinnoista, aukkotehtävistä, avoimista vastauksista ja pisteytyksestä. Lähteet ja materiaalit pysyvät mukana koko työn ajan, ja julkaisu tapahtuu vasta hyväksynnän jälkeen.",
        step1Title: "1. Valitse koepohja",
        step1Text: "Valitse monivalinta-, aukkotehtävä-, testi-, essee- tai sekapohja — tai aloita tyhjästä.",
        step2Title: "2. Analysoi materiaali",
        step2Text: "AI-professori käy kurssimateriaalin läpi ja ehdottaa aiheet sekä koe-, testi- ja harjoitusvaihtoehdot.",
        step3Title: "3. Muokkaa ja julkaise",
        step3Text: "Muokkaa kysymyksiä ja pisteytystä dokumentissa, tarkista lähteet ja julkaise vasta hyväksynnän jälkeen.",
        templatesHeading: "Valitse koepohja",
        templatesNote: "Eri pohjia eri tarkoituksiin. Valinta avaa hallinnan, jossa AI-professori voi ehdottaa materiaaliin sopivat aiheet ja kysymykset.",
        chooseTemplate: "Valitse pohja",
        myExamsTitle: "Omat kokeet, testit ja harjoitukset",
        myExamsNote: "Kaikki luomasi kokeet, testit ja harjoitukset yhdessä paikassa. Klikkaa Muokkaa avataksesi kohteen kokeiden hallinnassa.",
        newExam: "+ Luo uusi koe",
        edit: "Muokkaa",
        questionsMeta: "[N] kysymystä · [pohjan nimi] · päivitetty [pvm]",
        backToList: "← Takaisin kurssiluetteloon",
        examplesHeading: "Kurssinhallinnan demo",
        frontPage: "Etusivu",
        courseFront: "Kurssin etusivu",
        prev: "Edellinen",
        next: "Seuraava",
        tabSources: "Lähteet ja materiaalit",
        tabAi: "Luo kurssi AI",
        tabTools: "Muokkaustyökalut",
        sourcesHeading: "Lähteet",
        licenseMissing: "lisenssi puuttuu",
        license: "Lisenssi",
        licenseMissingValue: "[ei määritetty]",
        publicCitation: "Julkinen viite",
        reviewState: "Tarkistustila",
        materialsHeading: "Lisätyt materiaalit",
        courseSourcesHeading: "Kurssin lähteet",
        sourcesListHeading: "Kurssin lähdemateriaaliluettelo",
        addMaterialsHeading: "Lisää materiaalia",
        addMaterial: "+ Lisää materiaali",
        remove: "Poista",
        materialsNote: "Materiaalit ovat kurssin pohjana: AI-professori käyttää niitä ehdotusten laatimiseen.",
        aiHeading: "AI-professorin hallintapaneeli",
        analyze: "Analysoi kurssimateriaali ja luo koe-ehdotus",
        manualTypesHeading: "Valitse koetyypit itse",
        createFromMyTypes: "Luo koe valituista tyypeistä",
        analyzeHint: "AI-professori käy lisätyt materiaalit läpi ja ehdottaa aiheet sekä koe-, testi- ja harjoitusvaihtoehdot.",
        analyzeDone: "Analyysi valmis (demo): keskeiset aiheet ja koemuoto näkyvät alla.",
        analysisHeading: "Kurssin keskeiset aiheet ja koemuoto",
        chooseExamType: "Valitse koetyyppi",
        examTypeWord: "Tyyppi",
        addTypeSection: "lisää uusi osio tyyppi",
        createFromSelectedTypes: "AI-professorin ehdotus kokeesta valitsemistasi koetyypeistä perusteella — LUO",
        createOverallProposal: "AI-professorin ehdotus kokonaisehdotus koesisällöstä ja tyypeistä — LUO",
        createdFromTypesMsg: "Luotu kokeet valitsemiesi koetyyppien perusteella (demo).",
        createdOverallMsg: "Luotu kokonaisehdotus koesisällöstä ja tyypeistä (demo).",
        addSelected: "Lisää valitut vasempaan valikkoon",
        addedMsg: "Lisätty ehdotukset vasempaan valikkoon (demo).",
        noProposalMsg: "Valitse vähintään yksi ehdotus ensin Analysoi-painikkeella.",
        toolsHeading: "Muokkaustyökalut",
        colorsHeading: "Värit",
        fontColor: "Fontin väri",
        colorPickerHint: "Klikkaa ympyrää avataksesi värinvalinnan.",
        colorDialogTitle: "Valitse väri", colorSpectrumLabel: "Kylläsyys ja kirkkaus", colorHueLabel: "Sävy", docBackground: "Asiakirjan tausta", colorTheme: "Väriteema", themePlaceholder: "Valitse teema…",
        colorApply: "Käytä väriä",
        cancel: "Peruuta",
        highlightColor: "Fontin tausta",
        noHighlight: "Ei korostusta",
        fontHeading: "Fontti",
        indentDecrease: "Vähennä sisennystä",
        indentIncrease: "Lisää sisennystä",
        formatting: "Tekstin muotoilu",
        bold: "Lihavoi",
        italic: "Kursivoi",
        link: "Linkki",
        list: "Luettelo",
        sourceRef: "+ Lähdeviite",
        addContentHeading: "Lisää sisältöä",
        addImage: "Lisää kuva",
        addVideo: "Lisää video",
        addText: "Lisää teksti",
        addTable: "Lisää taulukko",
        addCallout: "Lisää huomio",
        addLinkBlock: "Lisää linkki",
        addBulletList: "Lisää luettelo",
        addNumberedList: "Lisää numeroitu lista",
        scoringHeading: "Pisteytys",
        totalPoints: "Kokonaispisteet",
        passPoints: "Läpäisypisteet",
        stateHeading: "Tila",
        metadataHeading: "Metatiedot",
        idLabel: "Tunniste",
        typeLabel: "Tyyppi",
        languageLabel: "Kieli",
        visibilityLabel: "Näkyvyys",
        visibilityValue: "[Julkinen / yksityinen / ryhmän sisäinen]",
        languageVersions: "Kieliversiot",
        mainLanguage: "Pääkieli",
        otherLanguages: "Muut kielet",
        langReady: "✓ valmis",
        langMissing: "puuttuu",
        translateToHeading: "Käännä seuraaville kielille",
        translateButton: "Käännä valituille kielille",
        translating: "käännettävänä",
        categoryHeading: "Pääkategoria ja tagit",
        validationHeading: "Validointi",
        validationOk: "✓ 0 estoa",
        validationNotes: "2 huomautusta (lähteen lisenssi, toinen kieliversio puuttuu)",
        saveDraft: "Tallenna luonnos", toolBold: "Lihavointi", toolItalic: "Kursivointi", toolLink: "Linkki",
        saveButton: "Tallenna luonnos",
        createExamButton: "Luo koe",
        deleteAll: "Poista kaikki",
        sendReview: "Lähetä tarkistukseen",
        publish: "Julkaise",
        publishHint: "Julkaise aktivoituu vasta, kun kohde on hyväksytty-tilassa.",
        savedNote: "Muutokset tallennettu (demo)",
        reviewNote: "Demo: kohde lähetettäisiin tarkistukseen. Tässä demossa ei tapahdu oikeaa tallennusta.",
        instructions: "Ohjeet:",
        examTitle: "Koe 1 — [Monivalintapohja]",
        scoringTable: "Pisteytys",
        points: "Pisteet",
        questionWord: "Kysymys",
        demoStatusDraft: "luonnos",
        demoStatusInProgress: "kesken",
        demoStatusReview: "tarkistuksessa",
        demoStatusApproved: "hyväksytty",
    },
    en: {
        back: "← Back to the course creation page",
        title: "Create exams and tests",
        lead: "Create exams, tests and exercises from course material with ready templates or from scratch. The AI professor analyses the material and proposes topics and exam, test and exercise options — you approve the proposals and edit the documents.",
        text: "Every exam, test and exercise is built from question blocks: multiple choice, gap fills, open answers and scoring. Sources and materials stay attached throughout, and publishing happens only after approval.",
        step1Title: "1. Choose a template",
        step1Text: "Choose a multiple-choice, gap-fill, test, essay or mixed template — or start empty.",
        step2Title: "2. Analyse the material",
        step2Text: "The AI professor goes through the course material and proposes topics and exam, test and exercise options.",
        step3Title: "3. Edit and publish",
        step3Text: "Edit questions and scoring in the document, check the sources and publish only after approval.",
        templatesHeading: "Choose an exam template",
        templatesNote: "Different templates for different purposes. Choosing one opens the management view where the AI professor can propose topics and questions.",
        chooseTemplate: "Choose template",
        myExamsTitle: "Your exams, tests and exercises",
        myExamsNote: "All your exams, tests and exercises in one place. Click Edit to open the item in exam management.",
        newExam: "+ Create a new exam",
        edit: "Edit",
        questionsMeta: "[N] questions · [template name] · updated [date]",
        backToList: "← Back to the course list",
        examplesHeading: "Course management demo",
        frontPage: "Front page",
        courseFront: "Course front page",
        prev: "Previous",
        next: "Next",
        tabSources: "Sources and materials",
        tabAi: "Create course with AI",
        tabTools: "Editing tools",
        sourcesHeading: "Sources",
        licenseMissing: "licence missing",
        license: "Licence",
        licenseMissingValue: "[not defined]",
        publicCitation: "Public citation",
        reviewState: "Review state",
        materialsHeading: "Added materials",
        courseSourcesHeading: "Course sources",
        sourcesListHeading: "Course source material list",
        addMaterialsHeading: "Add materials",
        addMaterial: "+ Add material",
        remove: "Remove",
        materialsNote: "Materials are the basis of the course: the AI professor uses them to draft proposals.",
        aiHeading: "AI professor control panel",
        analyze: "Analyse course material and create an exam proposal",
        manualTypesHeading: "Choose the exam types yourself",
        createFromMyTypes: "Create exam from the selected types",
        analyzeHint: "The AI professor goes through the added materials and proposes topics and exam, test and exercise options.",
        analyzeDone: "Analysis ready (demo): the key topics and exam format are shown below.",
        analysisHeading: "Key course topics and exam format",
        chooseExamType: "Choose exam type",
        examTypeWord: "Type",
        addTypeSection: "add a new section type",
        createFromSelectedTypes: "AI professor proposal for an exam based on your selected exam types — CREATE",
        createOverallProposal: "AI professor overall proposal for exam content and types — CREATE",
        createdFromTypesMsg: "Created exams based on your selected exam types (demo).",
        createdOverallMsg: "Created an overall proposal for exam content and types (demo).",
        addSelected: "Add selected to the left menu",
        addedMsg: "Proposals added to the left menu (demo).",
        noProposalMsg: "Select at least one proposal first with the Analyse button.",
        toolsHeading: "Editing tools",
        colorsHeading: "Colours",
        fontColor: "Font colour",
        colorPickerHint: "Click the circle to open the colour picker.",
        colorDialogTitle: "Choose a colour", colorSpectrumLabel: "Saturation and brightness", colorHueLabel: "Hue", docBackground: "Document background", colorTheme: "Colour theme", themePlaceholder: "Choose a theme…",
        colorApply: "Apply colour",
        cancel: "Cancel",
        highlightColor: "Font background",
        noHighlight: "No highlight",
        fontHeading: "Font",
        indentDecrease: "Decrease indent",
        indentIncrease: "Increase indent",
        formatting: "Text formatting",
        bold: "Bold",
        italic: "Italic",
        link: "Link",
        list: "List",
        sourceRef: "+ Source reference",
        addContentHeading: "Add content",
        addImage: "Add image",
        addVideo: "Add video",
        addText: "Add text",
        addTable: "Add table",
        addCallout: "Add callout",
        addLinkBlock: "Add link",
        addBulletList: "Add bullet list",
        addNumberedList: "Add numbered list",
        scoringHeading: "Scoring",
        totalPoints: "Total points",
        passPoints: "Pass threshold",
        stateHeading: "Status",
        metadataHeading: "Metadata",
        idLabel: "Identifier",
        typeLabel: "Type",
        languageLabel: "Language",
        visibilityLabel: "Visibility",
        visibilityValue: "[Public / private / group-internal]",
        languageVersions: "Language versions",
        mainLanguage: "Main language",
        otherLanguages: "Other languages",
        langReady: "✓ ready",
        langMissing: "missing",
        translateToHeading: "Translate into the following languages",
        translateButton: "Translate into selected languages",
        translating: "to be translated",
        categoryHeading: "Main category and tags",
        validationHeading: "Validation",
        validationOk: "✓ 0 blockers",
        validationNotes: "2 notes (source licence, second language version missing)",
        saveDraft: "Save draft", toolBold: "Bold", toolItalic: "Italic", toolLink: "Link",
        saveButton: "Save draft",
        createExamButton: "Create exam",
        deleteAll: "Delete all",
        sendReview: "Send for review",
        publish: "Publish",
        publishHint: "Publish activates only when the item is approved.",
        savedNote: "Changes saved (demo)",
        reviewNote: "Demo: the item would be sent for review. No real saving happens in this demo.",
        instructions: "Instructions:",
        examTitle: "Exam 1 — [Multiple-choice template]",
        scoringTable: "Scoring",
        points: "Points",
        questionWord: "Question",
        demoStatusDraft: "draft",
        demoStatusInProgress: "in progress",
        demoStatusReview: "under review",
        demoStatusApproved: "approved",
    },
} as const;

type Lang = keyof typeof TEXT;
type Status = "draft" | "inProgress" | "review" | "approved";
type ExamItem = { id: string; titleFi: string; titleEn: string; state: Status };
type ExamGroup = { id: string; titleFi: string; titleEn: string; items: ExamItem[] };

const GROUPS: ExamGroup[] = [
    {
        id: "koe",
        titleFi: "Kokeet",
        titleEn: "Exams",
        items: [
            { id: "[koe-1]", titleFi: "Koe 1 — Monivalinta", titleEn: "Exam 1 — Multiple choice", state: "inProgress" },
            { id: "[koe-2]", titleFi: "Koe 2 — Sekapohja", titleEn: "Exam 2 — Mixed", state: "draft" },
        ],
    },
    {
        id: "testi",
        titleFi: "Testit",
        titleEn: "Tests",
        items: [{ id: "[testi-1]", titleFi: "Testi 1 — Oikein/väärin", titleEn: "Test 1 — True/false", state: "draft" }],
    },
    {
        id: "harjoitus",
        titleFi: "Harjoitukset",
        titleEn: "Exercises",
        items: [{ id: "[harjoitus-1]", titleFi: "Harjoitus 1 — Aukkotehtävät", titleEn: "Exercise 1 — Gap fills", state: "approved" }],
    },
];

const TYPE_PAIRS = [
    { fi: "Monivalinta", en: "Multiple choice" },
    { fi: "Aukkotehtävä", en: "Gap fill" },
    { fi: "Oikein/väärin", en: "True/false" },
    { fi: "Yhdistäminen", en: "Matching" },
    { fi: "Avoin vastaus", en: "Open answer" },
    { fi: "Sekapohja", en: "Mixed" },
];

const TOPIC_ANALYSIS = [
    {
        fiTitle: "Aihe 1 — [Keskeinen aihe]",
        enTitle: "Topic 1 — [Key topic]",
        fiDesign: "Koe tehdään monivalintana (8 × 1 p) ja kahdella aukkotehtävällä (5 × 1 p) keskeisistä käsitteistä.",
        enDesign: "Exam as multiple choice (8 × 1 pt) and two gap-fill tasks (5 × 1 pt) on the key concepts.",
        fiPoints: ["[Keskeinen sisältökohta 1]", "[Keskeinen sisältökohta 2]", "[Keskeinen esimerkki]"],
        enPoints: ["[Key content point 1]", "[Key content point 2]", "[Key example]"],
    },
    {
        fiTitle: "Aihe 2 — [Keskeinen aihe]",
        enTitle: "Topic 2 — [Key topic]",
        fiDesign: "Testi tehdään oikein/väärin-väittäminä (6 × 1 p) keskeisistä säännöistä ja rakenteista.",
        enDesign: "Test as true/false statements (6 × 1 pt) on the key rules and structures.",
        fiPoints: ["[Keskeinen sääntö]", "[Keskeinen rakenne]"],
        enPoints: ["[Key rule]", "[Key structure]"],
    },
    {
        fiTitle: "Aihe 3 — [Keskeinen aihe]",
        enTitle: "Topic 3 — [Key topic]",
        fiDesign: "Koe tehdään avoimella tehtävällä (0–6 p pisteytysohjeineen) ja yhdistämistehtävällä (4 paria).",
        enDesign: "Exam as an open task (0–6 pts with scoring guide) and a matching exercise (4 pairs).",
        fiPoints: ["[Soveltava sisältökohta]", "[Yhdistettävät parit]"],
        enPoints: ["[Applied content point]", "[Pairs to match]"],
    },
];

const TEMPLATES = [
    { fi: "Monivalintakoe", en: "Multiple choice", fiText: "Kysymyksiä vastausvaihtoehdoineen (A–D), yksi oikea vastaus.", enText: "Questions with answer options (A–D), one correct answer." },
    { fi: "Aukkotehtäväkoe", en: "Gap-fill exam", fiText: "Täydennettävät kohdat lauseissa ja tekstikappaleissa.", enText: "Fill-in points in sentences and text paragraphs." },
    { fi: "Oikein/väärin-testi", en: "True/false test", fiText: "Nopeat väittämät — soveltuu kertaus- ja diagnostiikkakäyttöön.", enText: "Quick statements — suitable for revision and diagnostics." },
    { fi: "Yhdistämistehtävä", en: "Matching exercise", fiText: "Parit ja niiden yhdistäminen — käsitteet ja määritelmät.", enText: "Pairs and matching them — concepts and definitions." },
    { fi: "Avoin vastaus / essee", en: "Open answer / essay", fiText: "Kirjoitustehtävät ja pisteytysohjeet arvioijalle.", enText: "Writing tasks and scoring instructions for the assessor." },
    { fi: "Sekapohja", en: "Mixed template", fiText: "Yhdistelmä monivalintoja, aukkoja ja avoimia tehtäviä.", enText: "A combination of multiple choice, gap fills and open tasks." },
    { fi: "Tyhjä pohja", en: "Blank template", fiText: "Aloita pelkällä otsikolla ja lisää kysymykset itse.", enText: "Start with just a heading and add the questions yourself." },
];

type DocBlock = {
    id: number;
    kind: "heading" | "instructions" | "paragraph" | "question" | "gap" | "table" | "open" | "callout" | "image" | "video" | "link" | "bulletList" | "numberedList";
    color?: string;
    bg?: string;
    fontFamily?: string;
    bold?: boolean;
    italic?: boolean;
    indent?: number;
    text?: string;
    level?: number;
    align?: string;
    fontSize?: string;
    underline?: boolean;
    strike?: boolean;
    items?: string[];
    options?: string[];
    answer?: string;
    explanation?: string;
    url?: string;
    alt?: string;
    headers?: string[];
    rows?: string[][];
    variant?: string;
    title?: string;
};

const INITIAL_BLOCKS: DocBlock[] = [
    { id: 1, kind: "heading" },
    { id: 2, kind: "instructions" },
    { id: 3, kind: "question" },
    { id: 4, kind: "gap" },
    { id: 5, kind: "table" },
    { id: 6, kind: "open" },
];

const FONT_FAMILIES = ["Arial", "Calibri", "Times New Roman", "Georgia", "Verdana", "Courier New"];
const COLOR_THEMES: { id: string; fi: string; en: string; text: string; bg: string | undefined; doc: string }[] = [
    { id: "klassinen", fi: "Klassinen", en: "Classic", text: "#111827", bg: undefined, doc: "#ffffff" },
    { id: "tumma", fi: "Tumma lukutila", en: "Dark reading", text: "#e6edf3", bg: "#1f3864", doc: "#0d1117" },
    { id: "seepia", fi: "Seepia paperi", en: "Sepia paper", text: "#3b2f2f", bg: "#f5e6c8", doc: "#f7f0e1" },
    { id: "kontrasti", fi: "Korkea kontrasti", en: "High contrast", text: "#000000", bg: "#ffff00", doc: "#ffffff" },
    { id: "yosininen", fi: "Yösininen", en: "Midnight blue", text: "#dbeafe", bg: "#1e3a5f", doc: "#0f1f38" },
    { id: "luonto", fi: "Luonto", en: "Nature", text: "#1a2e1a", bg: "#d9e8c8", doc: "#f2f7ea" },
];

const COLOR_PICKER_PALETTE = [
    "#000000", "#404040", "#808080", "#bfbfbf", "#d9d9d9", "#ffffff", "#1f3864", "#2e75b6",
    "#5b9bd5", "#9dc3e6", "#00b0f0", "#00b050", "#92d050", "#fff2cc", "#ffd966", "#ffc000",
    "#ed7d31", "#e36c0a", "#c55a11", "#843c0c", "#c00000", "#ff0000", "#e91e63", "#7030a0",
    "#7e57c2", "#375623", "#548235", "#a9d08e", "#385723", "#107360", "#bf8f00", "#7f6000",
];

function hexToRgb(hex: string) {
    const n = parseInt(hex.replace("#", ""), 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
function rgbToHex(r: number, g: number, b: number) {
    const part = (v: number) => Math.max(0, Math.min(255, Math.round(v) || 0)).toString(16).padStart(2, "0");
    return `#${part(r)}${part(g)}${part(b)}`;
}

function rgbToHsv(r: number, g: number, b: number): { h: number; s: number; v: number } {
    const rn = r / 255, gn = g / 255, bn = b / 255;
    const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
    const d = max - min;
    let h = 0;
    if (d !== 0) {
        if (max === rn) h = ((gn - bn) / d) % 6;
        else if (max === gn) h = (bn - rn) / d + 2;
        else h = (rn - gn) / d + 4;
        h *= 60;
        if (h < 0) h += 360;
    }
    return { h, s: max === 0 ? 0 : (d / max) * 100, v: max * 100 };
}

function hsvToRgb(h: number, s: number, v: number): { r: number; g: number; b: number } {
    const sn = Math.max(0, Math.min(100, s)) / 100;
    const vn = Math.max(0, Math.min(100, v)) / 100;
    const c = vn * sn;
    const x = c * (1 - Math.abs(((h % 360) / 60) % 2 - 1));
    const m = vn - c;
    let rp = 0, gp = 0, bp = 0;
    if (h < 60) { rp = c; gp = x; }
    else if (h < 120) { rp = x; gp = c; }
    else if (h < 180) { gp = c; bp = x; }
    else if (h < 240) { gp = x; bp = c; }
    else if (h < 300) { rp = x; bp = c; }
    else { rp = c; bp = x; }
    return { r: Math.round((rp + m) * 255), g: Math.round((gp + m) * 255), b: Math.round((bp + m) * 255) };
}

// Yksinkertaistettu GIMP-tyylinen värinvalinta: HSV-kenttä (kylläisyys/kirkkaus) + sävypalkki.
// Koko RGB-avaruus on valittavissa raahaamalla tai nuolinäppäimillä.
function SpectrumPicker({ value, onChange, spectrumLabel, hueLabel }: {
    value: string;
    onChange: (hex: string) => void;
    spectrumLabel: string;
    hueLabel: string;
}) {
    const { r, g, b } = hexToRgb(value);
    const { h, s, v } = rgbToHsv(r, g, b);
    const apply = (nh: number, ns: number, nv: number) => {
        const rgb = hsvToRgb(nh, ns, nv);
        onChange(rgbToHex(rgb.r, rgb.g, rgb.b));
    };
    const fromPointerSV = (e: PointerEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
        const y = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
        apply(h, x * 100, (1 - y) * 100);
    };
    const fromPointerHue = (e: PointerEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const y = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
        apply((1 - y) * 360, s, v);
    };
    return (
        <div className="mt-3 flex gap-2">
            <div
                role="slider"
                aria-label={spectrumLabel}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(s)}
                tabIndex={0}
                className="relative h-44 flex-1 cursor-crosshair touch-none rounded-lg border border-border outline-none focus:ring-2 focus:ring-accent"
                style={{ background: `linear-gradient(to top, #000000, transparent), linear-gradient(to right, #ffffff, hsl(${h} 100% 50%))` }}
                onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); fromPointerSV(e); }}
                onPointerMove={(e) => { if (e.buttons === 1) fromPointerSV(e); }}
                onKeyDown={(e) => {
                    const step = e.shiftKey ? 10 : 2;
                    if (e.key === "ArrowLeft") { e.preventDefault(); apply(h, s - step, v); }
                    else if (e.key === "ArrowRight") { e.preventDefault(); apply(h, s + step, v); }
                    else if (e.key === "ArrowUp") { e.preventDefault(); apply(h, s, v + step); }
                    else if (e.key === "ArrowDown") { e.preventDefault(); apply(h, s, v - step); }
                }}
            >
                <div
                    className="absolute h-4 w-4 -translate-x-1/2 translate-y-1/2 rounded-full border-2 border-white shadow"
                    style={{ left: `${s}%`, bottom: `${v}%`, backgroundColor: value }}
                />
            </div>
            <div
                role="slider"
                aria-label={hueLabel}
                aria-valuemin={0}
                aria-valuemax={360}
                aria-valuenow={Math.round(h)}
                tabIndex={0}
                className="relative w-5 shrink-0 cursor-pointer touch-none rounded-lg border border-border outline-none focus:ring-2 focus:ring-accent"
                style={{ background: "linear-gradient(to top, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)" }}
                onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); fromPointerHue(e); }}
                onPointerMove={(e) => { if (e.buttons === 1) fromPointerHue(e); }}
                onKeyDown={(e) => {
                    const step = e.shiftKey ? 10 : 2;
                    if (e.key === "ArrowUp") { e.preventDefault(); apply((h + step) % 360, s, v); }
                    else if (e.key === "ArrowDown") { e.preventDefault(); apply((h - step + 360) % 360, s, v); }
                }}
            >
                <div
                    className="absolute left-0 right-0 h-1.5 -translate-y-1/2 rounded bg-white shadow"
                    style={{ top: `${100 - (h / 360) * 100}%` }}
                />
            </div>
        </div>
    );
}

function examItemToDocBlock(item: BackendExamItem): DocBlock {
    return {
        id: item.id,
        kind: item.kind as DocBlock["kind"],
        text: item.text ?? "",
        level: item.level,
        headers: item.headers,
        rows: item.rows,
        items: item.items,
        options: item.options,
        answer: item.answer,
        explanation: item.explanation,
        variant: item.variant,
        title: item.title,
        url: item.url,
        alt: item.alt,
        color: item.color,
        bg: item.bg,
        fontFamily: item.font_family,
        fontSize: item.font_size,
        align: item.align,
        bold: item.bold,
        italic: item.italic,
        underline: item.underline,
        strike: item.strike,
        indent: item.indent,
    };
}

function docBlockToExamItem(block: DocBlock): BackendExamItem {
    return {
        id: block.id,
        kind: block.kind,
        text: block.text || undefined,
        level: block.level,
        headers: block.headers,
        rows: block.rows,
        items: block.items,
        options: block.options,
        answer: block.answer,
        explanation: block.explanation,
        variant: block.variant,
        title: block.title,
        url: block.url,
        alt: block.alt,
        color: block.color,
        bg: block.bg,
        font_family: block.fontFamily,
        font_size: block.fontSize,
        align: block.align,
        bold: block.bold,
        italic: block.italic,
        underline: block.underline,
        strike: block.strike,
        indent: block.indent,
    };
}

const FONT_SIZE_CSS: Record<string, string> = { s: "0.875em", m: "1em", l: "1.2em" };

const IMAGE_PLACEHOLDER =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7dd3fc"/><stop offset="1" stop-color="#e0f2fe"/></linearGradient></defs><rect width="800" height="450" fill="url(#sky)"/><circle cx="640" cy="90" r="42" fill="#fde047"/><path d="M0 450 L220 220 L420 450 Z" fill="#38bdf8"/><path d="M260 450 L520 170 L800 450 Z" fill="#0284c7"/></svg>`,
    );

function statusChipClass(status: Status): string {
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

const STEPS = ["luonnos", "tarkistettu", "hyväksytty", "viety", "julkaistu"] as const;

export function ExamsFrontPage() {
    const { language } = useLanguage();
    const L = TEXT[language as Lang];
    const [items] = useState([
        { title: language === "fi" ? "Koe 1 — Monivalinta" : "Exam 1 — Multiple choice", status: "inProgress" as Status },
        { title: language === "fi" ? "Testi 1 — Oikein/väärin" : "Test 1 — True/false", status: "draft" as Status },
        { title: language === "fi" ? "Harjoitus 1 — Aukkotehtävät" : "Exercise 1 — Gap fills", status: "review" as Status },
        { title: language === "fi" ? "Koe 2 — Sekapohja" : "Exam 2 — Mixed", status: "approved" as Status },
    ]);

    const statusLabel = (s: Status) =>
        s === "draft" ? L.demoStatusDraft : s === "inProgress" ? L.demoStatusInProgress : s === "review" ? L.demoStatusReview : L.demoStatusApproved;

    return (
        <div>
            <section className="rounded-2xl border border-border bg-surface p-8 shadow-sm">
                <Link href="/luo-kurssi" className="mb-4 inline-block text-sm text-accent hover:underline">
                    {L.back}
                </Link>
                <h1 className="text-3xl font-bold tracking-tight text-foreground">{L.title}</h1>
                <p className="mt-4 max-w-3xl leading-relaxed text-foreground">{L.lead}</p>
                <p className="mt-3 max-w-3xl leading-relaxed text-muted">{L.text}</p>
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

            <h2 className="mt-10 text-2xl font-bold tracking-tight text-foreground">{L.templatesHeading}</h2>
            <p className="mt-1 text-sm text-muted">{L.templatesNote}</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {TEMPLATES.map((tpl) => (
                    <div key={tpl.fi} className="rounded-2xl border border-border bg-background p-5 shadow-sm">
                        <h3 className="text-base font-semibold text-foreground">{language === "fi" ? tpl.fi : tpl.en}</h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-muted">{language === "fi" ? tpl.fiText : tpl.enText}</p>
                        <Link href="/luo-kurssi/kokeet/hallinta" className={`${buttonClassName("secondary")} mt-3`}>
                            {L.chooseTemplate}
                        </Link>
                    </div>
                ))}
            </div>

            <section className="mt-12">
                <div className="flex flex-wrap items-center gap-3">
                    <h2 className="text-2xl font-bold tracking-tight text-foreground">{L.myExamsTitle}</h2>
                    <Link href="/luo-kurssi/kokeet/hallinta" className={buttonClassName("primary")}>
                        {L.newExam}
                    </Link>
                </div>
                <p className="mt-1 text-sm text-muted">{L.myExamsNote}</p>
                <div className="mt-4 flex flex-col gap-3">
                    {items.map((item) => (
                        <article
                            key={item.title}
                            className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-background p-4 shadow-sm"
                        >
                            <div className="flex h-12 w-12 flex-none items-center justify-center rounded-xl bg-accent/10 text-xl">
                                📝
                            </div>
                            <div className="min-w-52 flex-1">
                                <h3 className="font-semibold text-foreground">{item.title}</h3>
                                <p className="text-sm text-muted">{L.questionsMeta}</p>
                            </div>
                            <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusChipClass(item.status)}`}>
                                {statusLabel(item.status)}
                            </span>
                            <Link href="/luo-kurssi/kokeet/hallinta" className={buttonClassName("secondary")}>
                                {L.edit}
                            </Link>
                        </article>
                    ))}
                </div>
            </section>
        </div>
    );
}

export function ExamsManagementDemo() {
    const { language } = useLanguage();
    const L = TEXT[language as Lang];
    const isFi = language === "fi";

    const [groups, setGroups] = useState<ExamGroup[]>(GROUPS);
    const [showFront, setShowFront] = useState(true);
    const [selected, setSelected] = useState<ExamItem>(GROUPS[0].items[0]);
    const [selectedGroup, setSelectedGroup] = useState(GROUPS[0].titleFi);
    const [blocks, setBlocks] = useState<DocBlock[]>(INITIAL_BLOCKS);
    const [selectedBlock, setSelectedBlock] = useState(2);
    const [zoom, setZoom] = useState(100);
    const [tab, setTab] = useState<"sources" | "ai" | "tools">("sources");
    const [materials, setMaterials] = useState([
        { type: "PDF", label: "[Tiedoston nimi.pdf]" },
        { type: "Teksti", label: "[Tekstitiedoston nimi]" },
        { type: "Linkki", label: "[https://esimerkki.osoite]" },
        { type: "Video", label: isFi ? "YouTube-video [https://esimerkki.osoite/video] — litterointi (FR-26)" : "YouTube video — transcription (FR-26)" },
        { type: "Markdown", label: "[Tiedoston nimi.md]" },
    ]);
    const [matIdx, setMatIdx] = useState(0);
    const [aiStatus, setAiStatus] = useState<string>(L.analyzeHint);
    const [examTypeIdxs, setExamTypeIdxs] = useState<number[]>([0]);
    const [analyzed, setAnalyzed] = useState(false);
    const [toolNote, setToolNote] = useState<string | null>(null);
    const [savedNote, setSavedNote] = useState<string | null>(null);
    const [colorDialogOpen, setColorDialogOpen] = useState(false);
    const [dialogColor, setDialogColor] = useState("#000000");
    const [colorTarget, setColorTarget] = useState<"text" | "bg" | "doc">("text");
    const [docBg, setDocBg] = useState("#ffffff");
    const [examStatus, setExamStatus] = useState<string>("draft");
    const [examTitles, setExamTitles] = useState<Record<string, string>>({ fi: "Koe 1", en: "Exam 1" });
    const [fontsList, setFontsList] = useState<string[]>(FONT_FAMILIES);
    const [newFontName, setNewFontName] = useState("");
    const [pastBlocks, setPastBlocks] = useState<DocBlock[][]>([]);
    const [futureBlocks, setFutureBlocks] = useState<DocBlock[][]>([]);
    const [aiRequestId, setAiRequestId] = useState<string | null>(null);
    const blockTextRef = useRef<HTMLTextAreaElement | null>(null);
    const [otherLanguages, setOtherLanguages] = useState<{ name: string; status: "missing" | "translating" }[]>([
        { name: "[Kieli 2]", status: "missing" },
    ]);
    const [translateTargets, setTranslateTargets] = useState<string[]>([]);

    const selectedBlockData = blocks.find((b) => b.id === selectedBlock);
    const selectedBlockColor = selectedBlockData?.color || "#000000";

    const EXAM_ID = "kokeet-demo";

    const saveCurrentExam = async (statusOverride?: string): Promise<ExamDocument> => {
        const doc: ExamDocument = {
            exam_id: EXAM_ID,
            titles: examTitles,
            default_language: language,
            items: blocks.map(docBlockToExamItem),
            status: statusOverride ?? examStatus,
            doc_bg: docBg,
        };
        const saved = await saveAuthoringExam(EXAM_ID, doc);
        setExamStatus(saved.status || "draft");
        return saved;
    };

    // Fontit: paikalliset järjestelmäfontit automaattisesti + aiemmin lisätyt Google-fontit.
    useEffect(() => {
        let cancelled = false;
        (async () => {
            const customs = await preloadCustomFonts();
            const locals = await loadLocalSystemFonts();
            if (!cancelled) {
                setFontsList([...new Set([...FONT_FAMILIES, ...CURATED_SYSTEM_FONTS, ...locals, ...customs])]);
            }
        })();
        return () => { cancelled = true; };
    }, []);

    // Lataa koeasiakirja backendistä (fallback: demo-lohkot pysyvät).
    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                const doc = await getAuthoringExam(EXAM_ID);
                if (cancelled) return;
                if (doc.items.length > 0) {
                    setBlocks(doc.items.map(examItemToDocBlock));
                    setPastBlocks([]);
                    setFutureBlocks([]);
                    setSelectedBlock(doc.items[0].id);
                }
                setExamTitles(doc.titles);
                setExamStatus(doc.status || "draft");
                if (doc.doc_bg) setDocBg(doc.doc_bg);
            } catch {
                // Backend ei saatavilla: demo-data jää käyttöön.
            }
        })();
        return () => { cancelled = true; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const commitBlocks = (next: DocBlock[]) => {
        setPastBlocks((prev) => [...prev.slice(-49), blocks]);
        setFutureBlocks([]);
        setBlocks(next);
    };
    const addBlock = (kind: DocBlock["kind"]) => {
        const id = blocks.reduce((max, b) => Math.max(max, b.id), 0) + 1;
        commitBlocks([...blocks, { id, kind, text: "" }]);
        setSelectedBlock(id);
        setShowFront(false);
    };
    const applyToSelected = (patch: Partial<DocBlock>) =>
        commitBlocks(blocks.map((b) => (b.id === selectedBlock ? { ...b, ...patch } : b)));
    const undoBlocks = () => {
        const prev = pastBlocks[pastBlocks.length - 1];
        if (!prev) return;
        setFutureBlocks((f) => [blocks, ...f]);
        setPastBlocks((p) => p.slice(0, -1));
        setBlocks(prev);
    };
    const redoBlocks = () => {
        const next = futureBlocks[0];
        if (!next) return;
        setPastBlocks((p) => [...p, blocks]);
        setFutureBlocks((f) => f.slice(1));
        setBlocks(next);
    };
    const deleteSelectedBlock = () => {
        if (blocks.length <= 1) return;
        const idx = blocks.findIndex((b) => b.id === selectedBlock);
        commitBlocks(blocks.filter((b) => b.id !== selectedBlock));
        setSelectedBlock(blocks[Math.max(0, idx - 1)]?.id ?? blocks[0].id);
    };
    const duplicateSelectedBlock = () => {
        const idx = blocks.findIndex((b) => b.id === selectedBlock);
        const src = blocks[idx];
        if (!src) return;
        const id = blocks.reduce((max, b) => Math.max(max, b.id), 0) + 1;
        const next = [...blocks];
        next.splice(idx + 1, 0, { ...src, id });
        commitBlocks(next);
        setSelectedBlock(id);
    };
    const moveSelectedBlock = (dir: -1 | 1) => {
        const idx = blocks.findIndex((b) => b.id === selectedBlock);
        const target = idx + dir;
        if (idx < 0 || target < 0 || target >= blocks.length) return;
        const next = [...blocks];
        const [moved] = next.splice(idx, 1);
        next.splice(target, 0, moved);
        commitBlocks(next);
    };
    const wrapSelectionWith = (before: string, after: string) => {
        const ta = blockTextRef.current;
        if (!ta || !selectedBlockData) return;
        const result = wrapInlineSelection(selectedBlockData.text ?? "", ta.selectionStart ?? 0, ta.selectionEnd ?? 0, before, after);
        applyToSelected({ text: result.text });
        requestAnimationFrame(() => {
            ta.focus();
            ta.setSelectionRange(result.selStart, result.selEnd);
        });
    };
    const openColorDialog = (target: "text" | "bg" | "doc") => {
        setColorTarget(target);
        setDialogColor(target === "text" ? selectedBlockColor : target === "bg" ? (selectedBlockData?.bg ?? "#fef08a") : docBg);
        setColorDialogOpen(true);
    };

    const pageList: ({ item: ExamItem; group: string } | null)[] = [
        null,
        ...groups.flatMap((g) =>
            g.items.map((item) => ({ item, group: isFi ? g.titleFi : g.titleEn })),
        ),
    ];
    const currentPage = showFront ? 0 : Math.max(1, pageList.findIndex((p) => p?.item.id === selected.id));
    const goToPage = (idx: number) => {
        const target = pageList[idx];
        if (idx === 0 || !target) {
            setShowFront(true);
            return;
        }
        setSelected(target.item);
        setSelectedGroup(target.group);
        setShowFront(false);
    };

    const statusLabel = (s: Status) =>
        s === "draft" ? L.demoStatusDraft : s === "inProgress" ? L.demoStatusInProgress : s === "review" ? L.demoStatusReview : L.demoStatusApproved;
    const currentStepIdx = selected.state === "approved" ? 2 : selected.state === "review" ? 1 : 0;

    const titleOf = (item: ExamItem) => (isFi ? item.titleFi : item.titleEn);

    const inputClass =
        "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground";
    const labelClass = "mb-1.5 block text-xs font-bold uppercase tracking-wide text-muted";
    const tabButton = (active: boolean) =>
        `flex-1 rounded-lg border px-2 py-2 text-xs font-semibold ${
            active
                ? "border-accent bg-accent text-accent-foreground"
                : "border-border bg-background text-foreground hover:border-accent"
        }`;


    const dialogRgb = hexToRgb(dialogColor);

    return (
        <div>
            <Link href="/luo-kurssi/kokeet" className="mb-4 inline-block text-sm text-accent hover:underline">
                {L.back}
            </Link>
            <section
                className="mb-4 rounded-2xl border border-border bg-surface p-4 shadow-sm"
                aria-labelledby="exam-sources-heading"
            >
                <div className="flex flex-wrap items-center gap-2">
                    <h2 id="exam-sources-heading" className="text-base font-bold text-foreground">
                        {L.sourcesHeading}
                    </h2>
                    <span className="inline-block rounded-full border border-yellow-400 bg-yellow-100 px-2 py-0.5 text-[11px] font-semibold text-yellow-800 dark:bg-yellow-500/10 dark:text-yellow-300">
                        {L.licenseMissing}
                    </span>
                </div>
                <div className="mt-2">
                    <span className="mr-1 rounded-md bg-accent/10 px-2 py-0.5 text-xs font-semibold text-accent">[SRC-XXX]</span>
                    <span className="mr-1 rounded-md bg-accent/10 px-2 py-0.5 text-xs font-semibold text-accent">[SRC-YYY]</span>
                </div>
                <div className="mt-2 max-w-md">
                    <Kv label={L.license} value={L.licenseMissingValue} />
                    <Kv label={L.publicCitation} value="[kyllä / ei]" />
                    <Kv label={L.reviewState} value="[tarkistamatta / tarkistettu]" />
                </div>
                <hr className="my-4 border-border" />
                <h3 className="text-sm font-bold uppercase tracking-wide text-muted">{L.sourcesListHeading}</h3>
                <ul className="mt-2 list-disc pl-5 text-sm leading-relaxed text-foreground">
                    {materials.slice(0, 3).map((m, i) => (
                        <li key={`src-${i}`}>{m.label}</li>
                    ))}
                </ul>
                <hr className="my-4 border-border" />
                <h3 className="text-sm font-bold uppercase tracking-wide text-muted">{L.addMaterialsHeading}</h3>
                <div className="mt-2">
                    {materials.map((m, i) => (
                        <div key={`top-${m.type}-${i}`} className="my-1.5 flex items-center gap-2 rounded-lg border border-border bg-background px-2.5 py-1.5 text-sm">
                            <span className="text-[11px] font-bold uppercase tracking-wide text-accent">{m.type}</span>
                            <span className="flex-1 text-foreground">{m.label}</span>
                            <Button variant="secondary" className="px-2 py-1 text-xs" onClick={() => setMaterials((prev) => prev.filter((_, j) => j !== i))}>
                                {L.remove}
                            </Button>
                        </div>
                    ))}
                </div>
                <Button
                    variant="secondary"
                    className="mt-2"
                    onClick={() => {
                        const cycle = [
                            { type: "PDF", label: "[Uusi tiedosto.pdf]" },
                            { type: "Teksti", label: "[Uusi tekstitiedosto]" },
                            { type: "Linkki", label: "[https://esimerkki.osoite/uusi]" },
                            { type: "Markdown", label: "[Uusi tiedosto.md]" },
                            { type: "Video", label: "YouTube-video [https://esimerkki.osoite/video]" },
                        ];
                        setMaterials((prev) => [...prev, cycle[matIdx % cycle.length]]);
                        setMatIdx((n) => n + 1);
                    }}
                >
                    {L.addMaterial}
                </Button>
                <p className="mt-2 text-sm text-muted">{L.materialsNote}</p>
            </section>

            <div className="grid items-start gap-4 lg:grid-cols-[280px_minmax(0,1fr)_320px]">
                {/* Vasen: kokeiden valikko */}
                <div className="rounded-2xl border border-border bg-background p-4 shadow-sm">
                    <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">
                        {isFi ? "Kokeet, testit ja harjoitukset" : "Exams, tests and exercises"}
                    </h3>
                    <button
                        type="button"
                        onClick={() => setShowFront(true)}
                        className={`mb-1 flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm font-semibold text-foreground hover:bg-accent/10 ${
                            showFront ? "bg-accent/10 outline outline-1 outline-accent" : ""
                        }`}
                    >
                        <span aria-hidden="true">⌂</span>
                        <span className="flex-1">{L.frontPage}</span>
                        <span className="text-xs font-normal text-muted">[Kurssin etusivu]</span>
                    </button>
                    {groups.map((group) => (
                        <div key={group.id} className="border-t border-border py-2 first:border-t-0">
                            <div className="flex items-center gap-2 px-1 py-1 text-sm font-semibold text-foreground">
                                <span>{isFi ? group.titleFi : group.titleEn}</span>
                                <span className="ml-auto text-xs font-normal text-muted">[{group.items.length}]</span>
                            </div>
                            {group.items.map((item) => (
                                <div key={item.id} className="flex items-center gap-1">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSelected(item);
                                            setSelectedGroup(isFi ? group.titleFi : group.titleEn);
                                            setShowFront(false);
                                        }}
                                        className={`flex min-w-0 flex-1 items-center gap-2 rounded-lg px-2 py-1.5 pl-5 text-left text-sm text-foreground hover:bg-accent/10 ${
                                            !showFront && selected.id === item.id ? "bg-accent/10 outline outline-1 outline-accent" : ""
                                        }`}
                                    >
                                        <span
                                            className={`h-2.5 w-2.5 flex-none rounded-full ${
                                                item.state === "approved" ? "bg-emerald-500" : item.state === "inProgress" ? "bg-yellow-500" : "bg-orange-400"
                                            }`}
                                        />
                                        <span className="flex-1 truncate">{titleOf(item)}</span>
                                        <span className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-semibold ${statusChipClass(item.state)}`}>
                                            {statusLabel(item.state)}
                                        </span>
                                    </button>
                                    <button
                                        type="button"
                                        aria-label={L.edit}
                                        title={L.edit}
                                        onClick={() => {
                                            setSelected(item);
                                            setSelectedGroup(isFi ? group.titleFi : group.titleEn);
                                            setShowFront(false);
                                        }}
                                        className="flex-none rounded-md border border-border px-2 py-1 text-sm text-muted hover:border-accent hover:text-foreground"
                                    >
                                        ✎
                                    </button>
                                    <button
                                        type="button"
                                        aria-label={L.remove}
                                        title={L.remove}
                                        onClick={() => {
                                            setGroups((prev) =>
                                                prev.map((g) =>
                                                    g.id === group.id
                                                        ? { ...g, items: g.items.filter((it) => it.id !== item.id) }
                                                        : g,
                                                ),
                                            );
                                            if (selected.id === item.id) setShowFront(true);
                                        }}
                                        className="flex-none rounded-md border border-border px-2 py-1 text-sm text-muted hover:border-red-400 hover:text-red-600 dark:hover:text-red-400"
                                    >
                                        🗑
                                    </button>
                                </div>
                            ))}
                        </div>
                    ))}
                    <div className="mt-3 flex flex-wrap gap-2 border-t border-border pt-3">
                        <Button onClick={async () => {
                                try {
                                    await saveCurrentExam();
                                    setSavedNote(isFi ? "Luonnos tallennettu." : "Draft saved.");
                                } catch (err) {
                                    setSavedNote(isFi ? `Tallennus epäonnistui: ${(err as Error).message}` : `Save failed: ${(err as Error).message}`);
                                }
                            }}>{L.saveDraft}</Button>
                        <Button
                            variant="secondary"
                            className="border-emerald-600 bg-emerald-500 font-semibold text-white hover:bg-emerald-600 hover:text-white dark:border-emerald-400 dark:bg-emerald-600 dark:text-white dark:hover:bg-emerald-500"
                            onClick={() => {
                                const nro = groups[0].items.length + 1;
                                const newItem: ExamItem = {
                                    id: `[koe-uusi-${nro}]`,
                                    titleFi: `Koe ${nro} — Monivalinta`,
                                    titleEn: `Exam ${nro} — Multiple choice`,
                                    state: "draft",
                                };
                                setGroups((prev) =>
                                    prev.map((g, gi) => (gi === 0 ? { ...g, items: [...g.items, newItem] } : g)),
                                );
                                setSelected(newItem);
                                setSelectedGroup(isFi ? groups[0].titleFi : groups[0].titleEn);
                                setShowFront(false);
                            }}
                        >
                            {L.createExamButton}
                        </Button>
                        <Button
                            variant="secondary"
                            className="border-red-300 text-red-700 hover:border-red-400 dark:border-red-500/40 dark:text-red-300"
                            onClick={() => {
                                setGroups((prev) => prev.map((g) => ({ ...g, items: [] })));
                                setShowFront(true);
                            }}
                        >
                            {L.deleteAll}
                        </Button>
                    </div>
                </div>

                {/* Keski: asiakirjaeditori */}
                <div className="rounded-2xl border border-border bg-background shadow-sm">
                    <div className="border-b border-border p-5">
                        <h3 className="text-xl font-bold text-foreground">
                            {showFront ? L.courseFront : titleOf(selected)}
                        </h3>
                        <p className="mt-1 text-sm text-muted">
                            {showFront ? "[Kurssin aihe]" : `${selectedGroup} · ${L.idLabel} ${selected.id} · ${statusLabel(selected.state)}`}
                        </p>
                    </div>
                    <div className="flex items-center justify-end gap-1.5 border-b border-border px-4 py-2">
                        <button type="button" className="rounded-md border border-border px-2.5 py-1 text-sm text-foreground hover:border-accent" aria-label={isFi ? "Vähennä zoomausta" : "Zoom out"} onClick={() => setZoom((z) => Math.max(50, z - 10))}>
                            −
                        </button>
                        <button type="button" className="min-w-14 rounded-md px-2 py-1 text-center text-sm font-medium text-foreground hover:bg-surface" aria-label={isFi ? "Palauta zoom 100 prosenttiin" : "Reset zoom to 100 percent"} onClick={() => setZoom(100)}>
                            {zoom}%
                        </button>
                        <button type="button" className="rounded-md border border-border px-2.5 py-1 text-sm text-foreground hover:border-accent" aria-label={isFi ? "Lisää zoomausta" : "Zoom in"} onClick={() => setZoom((z) => Math.min(200, z + 10))}>
                            +
                        </button>
                    </div>
                    <div className="bg-slate-200 p-3 dark:bg-slate-800 sm:p-4">
                        <div className="w-full bg-white p-6 font-[Arial,Helvetica,sans-serif] text-slate-900 shadow sm:p-10" style={{ fontSize: `${zoom}%` }}>
                            {showFront ? (
                                <div>
                                    <h4 className="text-[1.75em] font-bold">[Kurssin aihe]</h4>
                                    <p className="mt-3 leading-relaxed">
                                        Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et
                                        dolore magna aliqua. {isFi ? "Kurssin kuvaus ja tarkoitus näkyvät tässä oppijalle suunnitellulla etusivulla." : "The course description and purpose are shown here on the learner-facing front page."}
                                    </p>
                                    <div className="mt-6 flex flex-col gap-3">
                                        {groups.map((group) => (
                                            <div key={group.id} className="border border-slate-300 p-4">
                                                <div className="font-bold">{isFi ? group.titleFi : group.titleEn}</div>
                                                <ul className="mt-2 flex flex-col gap-1">
                                                    {group.items.map((item) => (
                                                        <li key={item.id}>
                                                            <button
                                                                type="button"
                                                                className="text-[0.875em] text-blue-700 underline"
                                                                onClick={() => {
                                                                    setSelected(item);
                                                                    setSelectedGroup(isFi ? group.titleFi : group.titleEn);
                                                                    setShowFront(false);
                                                                }}
                                                            >
                                                                {titleOf(item)}
                                                            </button>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-col gap-4" style={{ backgroundColor: docBg }}>
                                    {blocks.map((block) => (
                                        <DocBlockView key={block.id} block={block} selected={selectedBlock === block.id} onSelect={() => setSelectedBlock(block.id)} isFi={isFi} />
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="flex items-center justify-between border-t border-border px-5 py-3">
                        <Button variant="secondary" disabled={currentPage === 0} onClick={() => goToPage(currentPage - 1)}>
                            ← {L.prev}
                        </Button>
                        <span className="text-sm text-muted">
                            {currentPage + 1} / {pageList.length}
                        </span>
                        <Button variant="secondary" disabled={currentPage >= pageList.length - 1} onClick={() => goToPage(currentPage + 1)}>
                            {L.next} →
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
                                <Button variant="secondary" onClick={async () => {
                                try {
                                    await saveCurrentExam();
                                    setSavedNote(isFi ? "Luonnos tallennettu." : "Draft saved.");
                                } catch (err) {
                                    setSavedNote(isFi ? `Tallennus epäonnistui: ${(err as Error).message}` : `Save failed: ${(err as Error).message}`);
                                }
                            }}>
                                    {L.saveDraft}
                                </Button>
                                <Button variant="secondary" onClick={async () => {
                                    try {
                                        await saveCurrentExam("review");
                                        setSavedNote(isFi ? "Lähetetty tarkistukseen." : "Sent for review.");
                                    } catch (err) {
                                        setSavedNote(isFi ? `Lähetys epäonnistui: ${(err as Error).message}` : `Sending failed: ${(err as Error).message}`);
                                    }
                                }}>
                                    {L.sendReview}
                                </Button>
                                <Button
                                    variant="secondary"
                                    disabled={examStatus !== "review"}
                                    onClick={async () => {
                                        try {
                                            await saveCurrentExam("approved");
                                            setSavedNote(isFi ? "Hyväksytty — voit julkaista." : "Approved — you can publish.");
                                        } catch (err) {
                                            setSavedNote(isFi ? `Hyväksyntä epäonnistui: ${(err as Error).message}` : `Approval failed: ${(err as Error).message}`);
                                        }
                                    }}
                                >
                                    {isFi ? "Hyväksy" : "Approve"}
                                </Button>
                                <Button
                                    disabled={examStatus !== "approved"}
                                    onClick={async () => {
                                        try {
                                            await saveCurrentExam();
                                            await publishAuthoringExam(EXAM_ID);
                                            setExamStatus("published");
                                            setSavedNote(isFi ? "Koe julkaistu tiedostovientiin." : "Exam published to file export.");
                                        } catch (err) {
                                            setSavedNote(isFi ? `Julkaisu epäonnistui: ${(err as Error).message}` : `Publishing failed: ${(err as Error).message}`);
                                        }
                                    }}
                                >
                                    {L.publish}
                                </Button>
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
                            <Kv label={L.publicCitation} value="[kyllä / ei]" />
                            <Kv label={L.reviewState} value="[tarkistamatta / tarkistettu]" />
                            <h3 className="mb-1 mt-4 text-xs font-bold uppercase tracking-wide text-muted">{L.materialsHeading}</h3>
                            <div>
                                {materials.map((m, i) => (
                                    <div key={`${m.type}-${i}`} className="my-1.5 flex items-center gap-2 rounded-lg border border-border px-2.5 py-1.5 text-sm">
                                        <span className="text-[11px] font-bold uppercase tracking-wide text-accent">{m.type}</span>
                                        <span className="flex-1 text-foreground">{m.label}</span>
                                        <Button variant="secondary" className="px-2 py-1 text-xs" onClick={() => setMaterials((prev) => prev.filter((_, j) => j !== i))}>
                                            {L.remove}
                                        </Button>
                                    </div>
                                ))}
                            </div>
                            <Button
                                variant="secondary"
                                className="mt-2"
                                onClick={() => {
                                    const cycle = [
                                        { type: "PDF", label: "[Uusi tiedosto.pdf]" },
                                        { type: "Teksti", label: "[Uusi tekstitiedosto]" },
                                        { type: "Linkki", label: "[https://esimerkki.osoite/uusi]" },
                                        { type: "Markdown", label: "[Uusi tiedosto.md]" },
                                        { type: "Video", label: "YouTube-video [https://esimerkki.osoite/video]" },
                                    ];
                                    setMaterials((prev) => [...prev, cycle[matIdx % cycle.length]]);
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
                                <Button
                                    className="w-full py-2.5"
                                    onClick={() => {
                                        setAnalyzed(true);
                                        setAiStatus(L.analyzeDone);
                                    }}
                                >
                                    {L.analyze}
                                </Button>
                                <p className="mt-2 text-sm text-muted">{aiStatus}</p>
                                {analyzed && (
                                    <div className="mt-3 flex flex-col gap-3">
                                        <h4 className="text-sm font-bold text-foreground">{L.analysisHeading}</h4>
                                        {TOPIC_ANALYSIS.map((topic) => (
                                            <div key={topic.fiTitle} className="rounded-lg border border-border bg-surface p-3">
                                                <div className="text-sm font-semibold text-foreground">
                                                    {isFi ? topic.fiTitle : topic.enTitle}
                                                </div>
                                                <p className="mt-1 text-sm text-muted">
                                                    {isFi ? topic.fiDesign : topic.enDesign}
                                                </p>
                                                <ul className="mt-1 list-disc pl-5 text-sm text-foreground">
                                                    {(isFi ? topic.fiPoints : topic.enPoints).map((pt) => (
                                                        <li key={pt}>{pt}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        ))}
                                        <Button
                                            onClick={() => {
                                                const mk = (gi: number, typeIdx: number, prefixFi: string, prefixEn: string) => {
                                                    const pair = TYPE_PAIRS[typeIdx];
                                                    const nro = groups[gi].items.length + 1;
                                                    return {
                                                        id: `[uusi-${gi}-${nro}]`,
                                                        titleFi: `${prefixFi} ${nro} — ${pair.fi}`,
                                                        titleEn: `${prefixEn} ${nro} — ${pair.en}`,
                                                        state: "draft" as Status,
                                                    };
                                                };
                                                setGroups((prev) =>
                                                    prev.map((g, gi) => ({
                                                        ...g,
                                                        items: [
                                                            ...g.items,
                                                            gi === 0
                                                                ? mk(0, 0, "Koe", "Exam")
                                                                : gi === 1
                                                                  ? mk(1, 2, "Testi", "Test")
                                                                  : mk(2, 1, "Harjoitus", "Exercise"),
                                                        ],
                                                    })),
                                                );
                                                setAiStatus(L.addedMsg);
                                            }}
                                        >
                                            {L.addSelected}
                                        </Button>
                                    </div>
                                )}
                                <div className="border-t border-border py-2.5">
                                    <span className={labelClass}>{isFi ? "Kokeen generointi (AI-demo)" : "Exam generation (AI demo)"}</span>
                                    <p className="text-sm text-muted">
                                        {isFi
                                            ? "Luo koeluonnos OpenRouterilla (backendin avaimella) tai paikallisella Claude Code -sillalla. Luonnos avautuu tarkistettavaksi editoriin."
                                            : "Create an exam draft with OpenRouter (backend key) or the local Claude Code bridge. The draft opens in the editor for review."}
                                    </p>
                                    <Button
                                        className="mt-2 w-full py-2.5"
                                        onClick={async () => {
                                            try {
                                                const topic = `${selectedGroup} (${examTypeIdxs.map((i) => TYPE_PAIRS[i]?.fi || i).join(", ")})`;
                                                const request = await createAiRequest({
                                                    kind: "exam",
                                                    topic,
                                                    exam_id: EXAM_ID,
                                                    language,
                                                    materials: materials.map((m) => ({ title: m.label, excerpt: m.label })),
                                                });
                                                setAiRequestId(request.id);
                                                setAiStatus(isFi ? "Generointipyyntö luotu. Ajetaan generointi (OpenRouter)..." : "Generation request created. Running generation (OpenRouter)...");
                                                try {
                                                    const done = await generateAiRequest(request.id);
                                                    const doc = await getAuthoringExam(EXAM_ID);
                                                    setBlocks(doc.items.map(examItemToDocBlock));
                                                    setExamTitles(doc.titles);
                                                    setExamStatus(doc.status || "draft");
                                                    setPastBlocks([]);
                                                    setFutureBlocks([]);
                                                    setAiStatus(isFi ? `Koeluonnos valmis (${done.generated_by ?? "AI"}). Tarkista ja muokkaa editorissa.` : `Exam draft ready (${done.generated_by ?? "AI"}). Review and edit it in the editor.`);
                                                } catch (genError) {
                                                    if (genError instanceof ApiError && genError.status === 503) {
                                                        setAiStatus(isFi ? "Pyyntö odottaa: aseta OPENROUTER_API_KEY tai täytä luonnos Claude Code -istunnossa. Päivitä tila alta." : "Request pending: set OPENROUTER_API_KEY or fulfil the draft in a Claude Code session. Refresh the status below.");
                                                    } else {
                                                        setAiStatus(isFi ? `Generointi epäonnistui: ${(genError as Error).message}` : `Generation failed: ${(genError as Error).message}`);
                                                    }
                                                }
                                            } catch (err) {
                                                setAiStatus(isFi ? `Virhe: ${(err as Error).message}` : `Error: ${(err as Error).message}`);
                                            }
                                        }}
                                    >
                                        {isFi ? "Luo koe AI:lla" : "Create exam with AI"}
                                    </Button>
                                    {aiRequestId && (
                                        <Button
                                            variant="secondary"
                                            className="mt-2 px-2.5 py-1.5"
                                            onClick={async () => {
                                                try {
                                                    const rec = await getAiRequest(aiRequestId);
                                                    if (rec.status === "done") {
                                                        const doc = await getAuthoringExam(EXAM_ID);
                                                        setBlocks(doc.items.map(examItemToDocBlock));
                                                        setExamTitles(doc.titles);
                                                        setExamStatus(doc.status || "draft");
                                                        setPastBlocks([]);
                                                        setFutureBlocks([]);
                                                        setAiStatus(isFi ? "Koeluonnos ladattu tarkistettavaksi." : "Exam draft loaded for review.");
                                                    } else {
                                                        setAiStatus(isFi ? `Pyynnön tila: ${rec.status}.` : `Request status: ${rec.status}.`);
                                                    }
                                                } catch (err) {
                                                    setAiStatus(isFi ? `Tilan haku epäonnistui: ${(err as Error).message}` : `Status check failed: ${(err as Error).message}`);
                                                }
                                            }}
                                        >
                                            {isFi ? "Päivitä AI-pyynnön tila" : "Refresh AI request status"}
                                        </Button>
                                    )}
                                </div>
                            </div>
                            <div className="border-t border-border py-2.5">
                                <span className={labelClass}>{L.manualTypesHeading}</span>
                                <span className="mb-1 block text-sm text-foreground">{L.chooseExamType}</span>
                                {examTypeIdxs.map((typeIdx, i) => (
                                    <div key={i} className="mb-2 flex items-center gap-2">
                                        <span className="min-w-16 text-sm text-muted">
                                            {L.examTypeWord} {i + 1}
                                        </span>
                                        <select
                                            className={inputClass}
                                            value={typeIdx}
                                            aria-label={`${L.examTypeWord} ${i + 1}`}
                                            onChange={(e) =>
                                                setExamTypeIdxs((prev) =>
                                                    prev.map((v, j) => (j === i ? Number(e.target.value) : v)),
                                                )
                                            }
                                        >
                                            {TYPE_PAIRS.map((pair, idx) => (
                                                <option key={pair.fi} value={idx}>
                                                    {isFi ? pair.fi : pair.en}
                                                </option>
                                            ))}
                                        </select>
                                        <Button
                                            variant="secondary"
                                            className="px-2 py-1 text-xs"
                                            disabled={examTypeIdxs.length <= 1}
                                            aria-label={L.remove}
                                            onClick={() =>
                                                setExamTypeIdxs((prev) => prev.filter((_, j) => j !== i))
                                            }
                                        >
                                            ✕
                                        </Button>
                                    </div>
                                ))}
                                <Button
                                    variant="secondary"
                                    disabled={examTypeIdxs.length >= TYPE_PAIRS.length}
                                    onClick={() => setExamTypeIdxs((prev) => [...prev, 0])}
                                >
                                    + {L.addTypeSection}
                                </Button>
                                <Button
                                    className="mt-3 w-full py-2.5"
                                    onClick={() => {
                                        const start = groups[0].items.length;
                                        const newItems = examTypeIdxs.map((ti, k) => {
                                            const pair = TYPE_PAIRS[ti];
                                            const nro = start + k + 1;
                                            return {
                                                id: `[koe-uusi-${nro}]`,
                                                titleFi: `Koe ${nro} — ${pair.fi}`,
                                                titleEn: `Exam ${nro} — ${pair.en}`,
                                                state: "draft" as Status,
                                            };
                                        });
                                        setGroups((prev) =>
                                            prev.map((g, gi) => (gi === 0 ? { ...g, items: [...g.items, ...newItems] } : g)),
                                        );
                                        setAiStatus(L.createdFromTypesMsg);
                                    }}
                                >
                                    {L.createFromMyTypes}
                                </Button>
                            </div>
                        </div>
                    )}

                    {tab === "tools" && (
                        <div className="p-4" role="tabpanel">
                            <h3 className="mb-1 text-xs font-bold uppercase tracking-wide text-muted">{L.toolsHeading}</h3>

                            <div className="border-t border-border py-2.5">
                                <span className={labelClass}>{L.colorsHeading}</span>
                                <span className="mb-1 block text-sm text-foreground">{L.colorTheme}</span>
                                <select
                                    aria-label={L.colorTheme}
                                    defaultValue=""
                                    onChange={(e) => {
                                        const theme = COLOR_THEMES.find((t) => t.id === e.target.value);
                                        if (!theme) return;
                                        applyToSelected({ color: theme.text, bg: theme.bg });
                                        setDocBg(theme.doc);
                                        e.target.value = "";
                                    }}
                                    className="mb-3 w-full rounded-lg border border-border bg-background px-2 py-1.5 text-sm text-foreground"
                                >
                                    <option value="">{L.themePlaceholder}</option>
                                    {COLOR_THEMES.map((t) => (
                                        <option key={t.id} value={t.id}>{isFi ? t.fi : t.en}</option>
                                    ))}
                                </select>
                                <span className="mb-1 block text-sm text-foreground">{L.fontColor}</span>
                                <div className="flex items-center gap-3">
                                    <button
                                        type="button"
                                        aria-label={L.fontColor}
                                        title={L.colorPickerHint}
                                        onClick={() => openColorDialog("text")}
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
                                        <div className="font-mono text-sm uppercase text-foreground">{selectedBlockColor}</div>
                                        <div className="text-sm text-muted">{L.colorPickerHint}</div>
                                    </div>
                                </div>
                                <span className="mb-1 mt-3 block text-sm text-foreground">{L.highlightColor}</span>
                                <div className="flex flex-wrap items-center gap-1.5">
                                    <button
                                        type="button"
                                        aria-label={L.highlightColor}
                                        title={L.highlightColor}
                                        onClick={() => openColorDialog("bg")}
                                        className="h-8 w-8 flex-none rounded-full border border-border shadow-sm"
                                        style={{ backgroundColor: selectedBlockData?.bg ?? "#ffffff" }}
                                    />
                                    {selectedBlockData?.bg && (
                                        <span className="font-mono text-xs uppercase text-muted">{selectedBlockData.bg}</span>
                                    )}
                                    <Button variant="secondary" className="px-2 py-1 text-xs" onClick={() => applyToSelected({ bg: undefined })}>
                                        {L.noHighlight}
                                    </Button>
                                    {["#fef08a", "#bbf7d0", "#fbcfe8", "#bfdbfe", "#fed7aa"].map((hex) => (
                                        <button key={hex} type="button" aria-label={hex} onClick={() => applyToSelected({ bg: hex })} className="h-8 w-8 rounded-full border border-border" style={{ backgroundColor: hex }} />
                                    ))}
                                </div>
                                <span className="mb-1 mt-3 block text-sm text-foreground">{L.docBackground}</span>
                                <div className="flex items-center gap-3">
                                    <button
                                        type="button"
                                        aria-label={L.docBackground}
                                        title={L.docBackground}
                                        onClick={() => openColorDialog("doc")}
                                        className="h-10 w-10 flex-none rounded-full border border-border shadow-sm"
                                        style={{ backgroundColor: docBg }}
                                    />
                                    <div className="font-mono text-sm uppercase text-foreground">{docBg}</div>
                                </div>
                                <p className="mt-2 text-sm text-muted">{isFi ? "Väri kohdistuu valittuun lohkoon – klikkaa lohkoa asiakirjassa." : "The colour applies to the selected block – click a block in the document."}</p>
                            </div>

                            <div className="border-t border-border py-2.5">
                                <span className={labelClass}>{isFi ? "Teksti" : "Text"}</span>
                                <textarea
                                    ref={blockTextRef}
                                    rows={4}
                                    className={inputClass}
                                    value={selectedBlockData?.text ?? ""}
                                    onChange={(e) => applyToSelected({ text: e.target.value })}
                                    aria-label={isFi ? "Valitun lohkon teksti" : "Selected block text"}
                                />
                                <div className="mt-2 flex flex-wrap gap-1.5">
                                    <Button variant="secondary" className="px-2.5 py-1.5 font-bold" aria-label={L.toolBold} onClick={() => wrapSelectionWith("**", "**")}>B</Button>
                                    <Button variant="secondary" className="px-2.5 py-1.5 italic" aria-label={L.toolItalic} onClick={() => wrapSelectionWith("*", "*")}>I</Button>
                                    <Button
                                        variant={selectedBlockData?.underline ? "primary" : "secondary"}
                                        className="px-2.5 py-1.5 underline"
                                        aria-pressed={!!selectedBlockData?.underline}
                                        aria-label={isFi ? "Alleviivaus (koko lohko)" : "Underline (whole block)"}
                                        onClick={() => applyToSelected({ underline: !selectedBlockData?.underline })}
                                    >
                                        U
                                    </Button>
                                    <Button variant="secondary" className="px-2.5 py-1.5" aria-label={isFi ? "Yliviivaus valinnalle" : "Strikethrough selection"} onClick={() => wrapSelectionWith("~~", "~~")}>S</Button>
                                    <Button variant="secondary" className="px-2.5 py-1.5 font-mono" aria-label={isFi ? "Koodityyli valinnalle" : "Code style selection"} onClick={() => wrapSelectionWith("`", "`")}>&lt;/&gt;</Button>
                                    <Button variant="secondary" className="px-2.5 py-1.5" aria-label={L.toolLink} onClick={() => wrapSelectionWith("[", "](https://example.com)")}>{L.toolLink}</Button>
                                </div>
                                {(selectedBlockData?.kind === "image" || selectedBlockData?.kind === "video" || selectedBlockData?.kind === "link") && (
                                    <div className="mt-2 flex flex-col gap-1.5">
                                        <input
                                            type="text"
                                            placeholder={selectedBlockData.kind === "link" ? "https://..." : isFi ? "Kuvan/video URL" : "Image/video URL"}
                                            className={inputClass}
                                            value={selectedBlockData?.url ?? ""}
                                            onChange={(e) => applyToSelected({ url: e.target.value })}
                                            aria-label="URL"
                                        />
                                        {selectedBlockData?.kind === "image" && (
                                            <input
                                                type="text"
                                                placeholder={isFi ? "Alt-teksti" : "Alt text"}
                                                className={inputClass}
                                                value={selectedBlockData?.alt ?? ""}
                                                onChange={(e) => applyToSelected({ alt: e.target.value })}
                                                aria-label={isFi ? "Alt-teksti" : "Alt text"}
                                            />
                                        )}
                                    </div>
                                )}
                                {selectedBlockData?.kind === "question" && (
                                    <div className="mt-2 flex flex-col gap-1.5">
                                        {(selectedBlockData?.options ?? []).map((opt, i) => (
                                            <input
                                                key={i}
                                                type="text"
                                                className={inputClass}
                                                value={opt}
                                                onChange={(e) => {
                                                    const options = [...(selectedBlockData?.options ?? [])];
                                                    options[i] = e.target.value;
                                                    applyToSelected({ options });
                                                }}
                                                aria-label={`${isFi ? "Vaihtoehto" : "Option"} ${String.fromCharCode(65 + i)}`}
                                            />
                                        ))}
                                        <Button
                                            variant="secondary"
                                            className="px-2.5 py-1.5"
                                            onClick={() => applyToSelected({ options: [...(selectedBlockData?.options ?? []), ""] })}
                                        >
                                            + {isFi ? "Vaihtoehto" : "Option"}
                                        </Button>
                                        <input
                                            type="text"
                                            placeholder={isFi ? "Oikea vastaus" : "Correct answer"}
                                            className={inputClass}
                                            value={selectedBlockData?.answer ?? ""}
                                            onChange={(e) => applyToSelected({ answer: e.target.value })}
                                            aria-label={isFi ? "Oikea vastaus" : "Correct answer"}
                                        />
                                        <textarea
                                            rows={2}
                                            placeholder={isFi ? "Vastauksen perustelu" : "Explanation"}
                                            className={inputClass}
                                            value={selectedBlockData?.explanation ?? ""}
                                            onChange={(e) => applyToSelected({ explanation: e.target.value })}
                                            aria-label={isFi ? "Perustelu" : "Explanation"}
                                        />
                                    </div>
                                )}
                                {(selectedBlockData?.kind === "gap" || selectedBlockData?.kind === "open") && (
                                    <textarea
                                        rows={2}
                                        className={`${inputClass} mt-2`}
                                        placeholder={isFi ? "Vastauksen perustelu" : "Explanation"}
                                        value={selectedBlockData?.explanation ?? ""}
                                        onChange={(e) => applyToSelected({ explanation: e.target.value })}
                                        aria-label={isFi ? "Perustelu" : "Explanation"}
                                    />
                                )}
                                {(selectedBlockData?.kind === "bulletList" || selectedBlockData?.kind === "numberedList") && (
                                    <div className="mt-2 flex flex-col gap-1.5">
                                        {(selectedBlockData?.items ?? []).map((item, i) => (
                                            <input
                                                key={i}
                                                type="text"
                                                className={inputClass}
                                                value={item}
                                                onChange={(e) => {
                                                    const items = [...(selectedBlockData?.items ?? [])];
                                                    items[i] = e.target.value;
                                                    applyToSelected({ items });
                                                }}
                                                aria-label={`${isFi ? "Listakohta" : "List item"} ${i + 1}`}
                                            />
                                        ))}
                                        <Button
                                            variant="secondary"
                                            className="px-2.5 py-1.5"
                                            onClick={() => applyToSelected({ items: [...(selectedBlockData?.items ?? []), ""] })}
                                        >
                                            + {isFi ? "Kohta" : "Item"}
                                        </Button>
                                    </div>
                                )}
                            </div>

                            <div className="border-t border-border py-2.5">
                                <span className={labelClass}>{L.fontHeading}</span>
                                <div className="mb-2 flex gap-1.5">
                                    <input
                                        type="text"
                                        placeholder={isFi ? "Fontin nimi (Google Fonts), esim. Roboto" : "Font name (Google Fonts), e.g. Roboto"}
                                        className={inputClass}
                                        value={newFontName}
                                        onChange={(e) => setNewFontName(e.target.value)}
                                        aria-label={isFi ? "Google-fontin nimi" : "Google font name"}
                                    />
                                    <Button
                                        variant="secondary"
                                        className="flex-none px-2.5 py-1.5"
                                        onClick={async () => {
                                            const name = newFontName.trim();
                                            if (!name) return;
                                            const ok = await loadGoogleFont(name);
                                            if (ok) {
                                                rememberCustomFont(name);
                                                setFontsList((prev) => [...new Set([...prev, name])]);
                                                applyToSelected({ fontFamily: name });
                                                setNewFontName("");
                                                setToolNote(isFi ? `Fontti "${name}" ladattu Google Fontsista ja valittu.` : `Font "${name}" loaded from Google Fonts and selected.`);
                                            } else {
                                                setToolNote(isFi ? `Fonttia "${name}" ei löytynyt Google Fontsista.` : `Font "${name}" was not found on Google Fonts.`);
                                            }
                                        }}
                                    >
                                        {isFi ? "+ Lisää fontti" : "+ Add font"}
                                    </Button>
                                </div>
                                <select
                                    className={inputClass}
                                    value={selectedBlockData?.fontFamily || "Arial"}
                                    onChange={(e) => applyToSelected({ fontFamily: e.target.value })}
                                    aria-label={L.fontHeading}
                                >
                                    {fontsList.map((font) => (
                                        <option key={font} value={font} style={{ fontFamily: font }}>
                                            {font}
                                        </option>
                                    ))}
                                </select>
                                <div className="mt-2 flex gap-1.5">
                                    <Button variant="secondary" className="px-2.5 py-1.5" onClick={() => applyToSelected({ indent: Math.max(0, (selectedBlockData?.indent || 0) - 1) })}>
                                        ← {L.indentDecrease}
                                    </Button>
                                    <Button variant="secondary" className="px-2.5 py-1.5" onClick={() => applyToSelected({ indent: Math.min(4, (selectedBlockData?.indent || 0) + 1) })}>
                                        → {L.indentIncrease}
                                    </Button>
                                </div>
                            </div>

                            <div className="border-t border-border py-2.5">
                                <span className={labelClass}>{isFi ? "Koko ja kohdistus" : "Size and alignment"}</span>
                                <div className="flex flex-wrap items-center gap-1.5">
                                    <select
                                        className={`${inputClass} w-auto`}
                                        value={selectedBlockData?.fontSize || "m"}
                                        onChange={(e) => applyToSelected({ fontSize: e.target.value })}
                                        aria-label={isFi ? "Fonttikoko" : "Font size"}
                                    >
                                        <option value="s">{isFi ? "Pieni" : "Small"}</option>
                                        <option value="m">{isFi ? "Normaali" : "Normal"}</option>
                                        <option value="l">{isFi ? "Suuri" : "Large"}</option>
                                    </select>
                                    {([["left", "Vasen", "Left"], ["center", "Keski", "Center"], ["right", "Oikea", "Right"], ["justify", "Tasattu", "Justify"]] as const).map(([value, fiLabel, enLabel]) => (
                                        <Button
                                            key={value}
                                            variant={selectedBlockData?.align === value ? "primary" : "secondary"}
                                            className="px-2.5 py-1.5"
                                            aria-pressed={selectedBlockData?.align === value}
                                            onClick={() => applyToSelected({ align: selectedBlockData?.align === value ? undefined : value })}
                                        >
                                            {isFi ? fiLabel : enLabel}
                                        </Button>
                                    ))}
                                </div>
                                <div className="mt-2 flex flex-wrap gap-1.5">
                                    <Button
                                        variant="secondary"
                                        className="px-2.5 py-1.5"
                                        onClick={() => applyToSelected({ color: undefined, bg: undefined, fontFamily: undefined, fontSize: undefined, align: undefined, bold: false, italic: false, underline: false, strike: false })}
                                    >
                                        {isFi ? "Tyhjennä muotoilu" : "Clear formatting"}
                                    </Button>
                                    <Button variant="secondary" className="px-2.5 py-1.5" disabled={pastBlocks.length === 0} onClick={undoBlocks}>
                                        {isFi ? "Kumoa" : "Undo"}
                                    </Button>
                                    <Button variant="secondary" className="px-2.5 py-1.5" disabled={futureBlocks.length === 0} onClick={redoBlocks}>
                                        {isFi ? "Tee uudelleen" : "Redo"}
                                    </Button>
                                </div>
                                <span className="mb-1 mt-3 block text-sm text-foreground">{isFi ? "Lohkon toiminnot" : "Block actions"}</span>
                                <div className="flex flex-wrap items-center gap-1.5">
                                    <Button variant="secondary" className="px-2.5 py-1.5" onClick={deleteSelectedBlock}>
                                        {isFi ? "Poista" : "Delete"}
                                    </Button>
                                    <Button variant="secondary" className="px-2.5 py-1.5" onClick={duplicateSelectedBlock}>
                                        {isFi ? "Kopioi" : "Duplicate"}
                                    </Button>
                                    <Button variant="secondary" className="px-2.5 py-1.5" onClick={() => moveSelectedBlock(-1)}>
                                        {isFi ? "Siirrä ylös" : "Move up"}
                                    </Button>
                                    <Button variant="secondary" className="px-2.5 py-1.5" onClick={() => moveSelectedBlock(1)}>
                                        {isFi ? "Siirrä alas" : "Move down"}
                                    </Button>
                                    <select
                                        className={`${inputClass} w-auto`}
                                        value={selectedBlockData?.kind || "paragraph"}
                                        onChange={(e) => applyToSelected({ kind: e.target.value as DocBlock["kind"] })}
                                        aria-label={isFi ? "Lohkon tyyppi" : "Block type"}
                                    >
                                        {([["heading", "Otsikko", "Heading"], ["instructions", "Ohjeet", "Instructions"], ["paragraph", "Teksti", "Text"], ["question", "Kysymys", "Question"], ["gap", "Aukkotehtävä", "Gap fill"], ["open", "Avoin vastaus", "Open answer"], ["table", "Taulukko", "Table"], ["callout", "Nosto", "Callout"], ["image", "Kuva", "Image"], ["video", "Video", "Video"], ["link", "Linkki", "Link"], ["bulletList", "Luettelo", "Bullet list"], ["numberedList", "Numeroitu luettelo", "Numbered list"]] as const).map(([value, fiLabel, enLabel]) => (
                                            <option key={value} value={value}>{isFi ? fiLabel : enLabel}</option>
                                        ))}
                                    </select>
                                    {selectedBlockData?.kind === "heading" && (
                                        <select
                                            className={`${inputClass} w-auto`}
                                            value={String(selectedBlockData?.level || 2)}
                                            onChange={(e) => applyToSelected({ level: Number(e.target.value) })}
                                            aria-label={isFi ? "Otsikkotaso" : "Heading level"}
                                        >
                                            <option value="1">H1</option>
                                            <option value="2">H2</option>
                                            <option value="3">H3</option>
                                            <option value="4">H4</option>
                                        </select>
                                    )}
                                </div>
                            </div>

                            <div className="border-t border-border py-2.5">
                                <span className={labelClass}>{L.formatting}</span>
                                <div className="flex flex-wrap gap-1.5">
                                    <Button variant={selectedBlockData?.bold ? "primary" : "secondary"} className="px-3 py-1.5 font-bold" aria-pressed={!!selectedBlockData?.bold} aria-label={L.bold} onClick={() => applyToSelected({ bold: !selectedBlockData?.bold })}>
                                        B
                                    </Button>
                                    <Button variant={selectedBlockData?.italic ? "primary" : "secondary"} className="px-3 py-1.5 italic" aria-pressed={!!selectedBlockData?.italic} aria-label={L.italic} onClick={() => applyToSelected({ italic: !selectedBlockData?.italic })}>
                                        I
                                    </Button>
                                    <Button variant="secondary" className="px-2.5 py-1.5" onClick={() => addBlock("link")}>
                                        {L.link}
                                    </Button>
                                    <Button variant="secondary" className="px-2.5 py-1.5" onClick={() => addBlock("bulletList")}>
                                        {L.list}
                                    </Button>
                                    <Button variant="secondary" className="px-2.5 py-1.5" onClick={() => setToolNote(`${L.sourceRef} (demo)`)}>
                                        {L.sourceRef}
                                    </Button>
                                </div>
                                {toolNote && <p className="mt-2 text-sm text-muted">{toolNote}</p>}
                            </div>

                            <div className="border-t border-border py-2.5">
                                <span className={labelClass}>{L.addContentHeading}</span>
                                <div className="flex flex-wrap gap-1.5">
                                    <Button variant="secondary" onClick={() => addBlock("image")}>{L.addImage}</Button>
                                    <Button variant="secondary" onClick={() => addBlock("video")}>{L.addVideo}</Button>
                                    <Button variant="secondary" onClick={() => addBlock("paragraph")}>{L.addText}</Button>
                                    <Button variant="secondary" onClick={() => addBlock("table")}>{L.addTable}</Button>
                                    <Button variant="secondary" onClick={() => addBlock("callout")}>{L.addCallout}</Button>
                                    <Button variant="secondary" onClick={() => addBlock("link")}>{L.addLinkBlock}</Button>
                                    <Button variant="secondary" onClick={() => addBlock("bulletList")}>{L.addBulletList}</Button>
                                    <Button variant="secondary" onClick={() => addBlock("numberedList")}>{L.addNumberedList}</Button>
                                </div>
                            </div>

                            <div className="border-t border-border py-2.5">
                                <span className={labelClass}>{L.scoringHeading}</span>
                                <Kv label={L.totalPoints} value="" />
                                <input type="number" defaultValue={20} min={0} className={inputClass} aria-label={L.totalPoints} />
                                <div className="mt-2" />
                                <Kv label={L.passPoints} value="" />
                                <input type="number" defaultValue={12} min={0} className={inputClass} aria-label={L.passPoints} />
                            </div>

                            <div className="border-t border-border py-2.5">
                                <span className={labelClass}>{L.stateHeading}</span>
                                <div className="flex flex-wrap gap-1.5">
                                    {STEPS.map((step, i) => (
                                        <span key={step} className={`rounded-full border px-2.5 py-0.5 text-[11px] ${i === currentStepIdx ? "border-accent bg-accent font-bold text-accent-foreground" : "border-border text-muted"}`}>
                                            {step}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div className="border-t border-border py-2.5">
                                <span className={labelClass}>{L.metadataHeading}</span>
                                <Kv label={L.idLabel} value={selected.id} />
                                <Kv label={L.typeLabel} value={selectedGroup} />
                                <Kv label={L.languageLabel} value="[Kieli 1]" />
                                <Kv label={L.visibilityLabel} value={L.visibilityValue} />
                            </div>

                            <div className="border-t border-border py-2.5">
                                <span className={labelClass}>{L.languageVersions}</span>
                                <span className="mb-1 block text-sm font-medium text-foreground">{L.mainLanguage}</span>
                                <Kv label="[Kieli 1]" value={L.langReady} />
                                <span className="mb-1 mt-3 block text-sm font-medium text-foreground">{L.otherLanguages}</span>
                                {otherLanguages.map((lang) => (
                                    <Kv key={lang.name} label={lang.name} value={lang.status === "missing" ? L.langMissing : L.translating} />
                                ))}
                                <span className="mb-1 mt-4 block text-sm font-medium text-foreground">{L.translateToHeading}</span>
                                <div className="flex flex-col gap-1">
                                    {(isFi
                                        ? ["Englanti", "Ruotsi", "Saksa", "Ranska", "Espanja", "Italia", "Japani", "Kiina", "Korea"]
                                        : ["English", "Swedish", "German", "French", "Spanish", "Italian", "Japanese", "Chinese", "Korean"]
                                    ).map((name) => (
                                        <label key={name} className="flex items-center gap-2 text-sm text-foreground">
                                            <input
                                                type="checkbox"
                                                checked={translateTargets.includes(name)}
                                                disabled={otherLanguages.some((l) => l.name === name)}
                                                onChange={(e) =>
                                                    setTranslateTargets((prev) =>
                                                        e.target.checked ? [...prev, name] : prev.filter((n) => n !== name),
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
                                            ...translateTargets.filter((name) => !prev.some((l) => l.name === name)).map((name) => ({ name, status: "translating" as const })),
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
                                    <li>{isFi ? "✓ Lähdeviitteet kunnossa" : "✓ Source references in order"}</li>
                                    <li>! {isFi ? "[SRC-YYY] lisenssitieto puuttuu" : "source [SRC-YYY] licence missing"}</li>
                                    <li>! {L.translating === "käännettävänä" ? "Toinen kieliversio puuttuu (FR-31)" : "Second language version missing (FR-31)"}</li>
                                </ul>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {colorDialogOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="presentation" onClick={() => setColorDialogOpen(false)}>
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-label={L.colorDialogTitle}
                        className="w-full max-w-md rounded-2xl border border-border bg-background p-5 shadow-lg max-h-[90vh] overflow-y-auto"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="mb-3 flex items-start justify-between">
                            <h4 className="text-lg font-bold text-foreground">{L.colorDialogTitle}: {colorTarget === "text" ? L.fontColor : colorTarget === "bg" ? L.highlightColor : L.docBackground}</h4>
                            <button type="button" onClick={() => setColorDialogOpen(false)} className="rounded-md px-2 py-1 text-muted hover:bg-surface hover:text-foreground" aria-label={L.cancel}>
                                ✕
                            </button>
                        </div>
                        <div className="h-20 w-full rounded-lg border border-border" style={{ backgroundColor: dialogColor }} />
                        <div className="mt-1 text-right font-mono text-sm uppercase text-muted">{dialogColor}</div>
                        <SpectrumPicker value={dialogColor} onChange={setDialogColor} spectrumLabel={L.colorSpectrumLabel} hueLabel={L.colorHueLabel} />
                        <div className="mt-3 grid grid-cols-8 gap-1.5">
                            {COLOR_PICKER_PALETTE.map((hex) => (
                                <button
                                    key={hex}
                                    type="button"
                                    aria-label={hex}
                                    onClick={() => setDialogColor(hex)}
                                    className={`h-8 rounded border border-border ${dialogColor.toLowerCase() === hex.toLowerCase() ? "ring-2 ring-accent ring-offset-1" : ""}`}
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
                                        value={dialogRgb[key]}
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
                                        if (/^#?[0-9a-fA-F]{6}$/.test(v)) setDialogColor(v.startsWith("#") ? v : `#${v}`);
                                    }}
                                    className="mt-1 w-full rounded-lg border border-border bg-background px-2 py-1.5 font-mono text-sm normal-case text-foreground"
                                />
                            </label>
                        </div>
                        <div className="mt-5 flex justify-end gap-2">
                            <Button variant="secondary" onClick={() => setColorDialogOpen(false)}>
                                {L.cancel}
                            </Button>
                            <Button
                                onClick={() => {
                                    if (colorTarget === "text") applyToSelected({ color: dialogColor }); else if (colorTarget === "bg") applyToSelected({ bg: dialogColor }); else setDocBg(dialogColor);
                                    setColorDialogOpen(false);
                                }}
                            >
                                {L.colorApply}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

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
        fontSize: block.fontSize ? FONT_SIZE_CSS[block.fontSize] : undefined,
        textAlign: (block.align as React.CSSProperties["textAlign"]) || undefined,
        textDecoration:
            [block.underline ? "underline" : "", block.strike ? "line-through" : ""].filter(Boolean).join(" ") || undefined,
        marginLeft: block.indent ? block.indent * 28 : undefined,
    };
    const cls = `cursor-text ${selected ? "ring-2 ring-accent ring-offset-2" : ""}`;
    const text = block.text ?? "";

    if (block.kind === "heading") {
        const lvl = Math.min(4, Math.max(1, block.level ?? 2));
        const Tag = (`h${lvl}`) as "h1" | "h2" | "h3" | "h4";
        const headingClass =
            lvl === 1 ? "text-[1.8em] font-bold" : lvl === 2 ? "text-[1.5em] font-bold" : lvl === 3 ? "text-[1.25em] font-bold" : "text-[1.1em] font-bold";
        return (
            <div className={cls} style={style} onClick={onSelect}>
                <Tag className={headingClass}>
                    <FormattedText text={text || (isFi ? "Koe 1 — [Monivalintapohja]" : "Exam 1 — [Multiple-choice template]")} />
                </Tag>
            </div>
        );
    }
    if (block.kind === "instructions") {
        return (
            <div className={cls} style={style} onClick={onSelect}>
                <p className="leading-relaxed">
                    <b>{block.title ? `${block.title} ` : isFi ? "Ohjeet: " : "Instructions: "}</b>
                    <FormattedText
                        text={
                            text ||
                            "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua."
                        }
                    />
                </p>
            </div>
        );
    }
    if (block.kind === "question") {
        const options =
            block.options && block.options.length > 0
                ? block.options
                : ["[Vaihtoehto A]", "[Vaihtoehto B]", "[Vaihtoehto C]", "[Vaihtoehto D]"];
        return (
            <div className={cls} style={style} onClick={onSelect}>
                <p className="leading-relaxed">
                    <b>{isFi ? "Kysymys:" : "Question:"}</b>{" "}
                    <FormattedText text={text || "Lorem ipsum dolor sit amet?"} />
                </p>
                <ul className="mt-1 list-none space-y-0.5 pl-4">
                    {options.map((opt, i) => (
                        <li key={i}>
                            {String.fromCharCode(65 + i)}) <FormattedText text={opt} />
                        </li>
                    ))}
                </ul>
                {block.answer && (
                    <p className="mt-1 text-[0.875em] text-muted">
                        {isFi ? "Oikea vastaus (editorinäkymä): " : "Correct answer (editor view): "}
                        <FormattedText text={block.answer} />
                    </p>
                )}
                {block.explanation && (
                    <p className="mt-0.5 text-[0.875em] text-muted">
                        <FormattedText text={block.explanation} />
                    </p>
                )}
            </div>
        );
    }
    if (block.kind === "gap") {
        return (
            <div className={cls} style={style} onClick={onSelect}>
                <p className="leading-relaxed">
                    <b>{isFi ? "Kysymys:" : "Question:"}</b>{" "}
                    <FormattedText text={text || (isFi ? "Täydennä lause: Lorem ipsum _____ dolor sit amet." : "Complete the sentence: Lorem ipsum _____ dolor sit amet.")} />
                </p>
                {block.answer && (
                    <p className="mt-1 text-[0.875em] text-muted">
                        {isFi ? "Oikea vastaus (editorinäkymä): " : "Correct answer (editor view): "}
                        <FormattedText text={block.answer} />
                    </p>
                )}
            </div>
        );
    }
    if (block.kind === "table") {
        const headers = block.headers && block.headers.length > 0 ? block.headers : [isFi ? "Kysymys" : "Question", isFi ? "Pisteet" : "Points"];
        const rows =
            block.rows && block.rows.length > 0
                ? block.rows
                : [
                      ["1", "[1 p]"],
                      ["2", "[1 p]"],
                      ["3", "[2 p]"],
                  ];
        return (
            <div className={cls} style={style} onClick={onSelect}>
                <table className="w-full border-collapse text-[0.875em]">
                    <thead>
                        <tr>
                            {headers.map((h, i) => (
                                <th key={i} className="border border-slate-400 px-2.5 py-1.5 text-left font-bold">
                                    <FormattedText text={h} />
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row, ri) => (
                            <tr key={ri}>
                                {row.map((cell, ci) => (
                                    <td key={ci} className="border border-slate-400 px-2.5 py-1.5">
                                        <FormattedText text={cell} />
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    }
    if (block.kind === "open") {
        return (
            <div className={cls} style={style} onClick={onSelect}>
                <p className="leading-relaxed">
                    <b>{isFi ? "Avoin vastaus:" : "Open answer:"}</b>{" "}
                    <FormattedText text={text || "Lorem ipsum dolor sit amet — kirjoita vastauksesi alle."} />
                </p>
                <p className="border-b border-slate-400">&nbsp;</p>
                <p className="border-b border-slate-400">&nbsp;</p>
            </div>
        );
    }
    if (block.kind === "callout") {
        return (
            <div className={cls} style={style} onClick={onSelect}>
                <p className="border-l-4 border-blue-600 px-4 py-2" style={{ backgroundColor: block.bg ?? "#eff6ff" }}>
                    <b>{block.title ? `${block.title} ` : isFi ? "Huomio: " : "Note: "}</b>
                    <FormattedText text={text || "Lorem ipsum dolor sit amet, consectetur adipiscing elit."} />
                </p>
            </div>
        );
    }
    if (block.kind === "image") {
        return (
            <figure className={cls} style={style} onClick={onSelect}>
                {/* eslint-disable-next-line @next/next/no-img-element -- käyttäjän syöttämä kuva-URL tai demo-paikkakuva */}
                <img src={block.url || IMAGE_PLACEHOLDER} alt={block.alt ?? ""} className="w-full" />
                <figcaption className="mt-1 text-center text-[0.875em] text-slate-500">
                    <FormattedText text={text || (isFi ? "Kuva 1" : "Image 1")} />
                </figcaption>
            </figure>
        );
    }
    if (block.kind === "video") {
        const embed = videoEmbedUrl(block.url ?? "");
        return (
            <figure className={cls} style={style} onClick={onSelect}>
                {embed ? (
                    <iframe title={block.alt || "Video"} src={embed} className="aspect-video w-full" allowFullScreen />
                ) : (
                    <div className="flex aspect-video w-full items-center justify-center bg-black">
                        <span className="text-[3em] text-white" aria-hidden="true">&#9654;</span>
                    </div>
                )}
                <figcaption className="mt-1 text-center text-[0.875em] text-slate-500">
                    <FormattedText text={text || (isFi ? "Video 1" : "Video 1")} />
                </figcaption>
            </figure>
        );
    }
    if (block.kind === "link") {
        return (
            <p className={cls} style={style} onClick={onSelect}>
                <a
                    href={block.url || "https://example.com"}
                    className="text-blue-700 underline"
                    onClick={(e) => {
                        e.preventDefault();
                        onSelect();
                    }}
                >
                    <FormattedText text={text || block.url || (isFi ? "[Linkin teksti]" : "[Link text]")} />
                </a>
            </p>
        );
    }
    if (block.kind === "bulletList" || block.kind === "numberedList") {
        const items =
            block.items && block.items.length > 0
                ? block.items
                : [
                      "Lorem ipsum dolor sit amet, consectetur adipiscing elit",
                      "Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua",
                      "Ut enim ad minim veniam, quis nostrud exercitation ullamco",
                  ];
        return (
            <div className={cls} style={style} onClick={onSelect}>
                {block.kind === "bulletList" ? (
                    <ul className="list-disc pl-6 leading-relaxed">
                        {items.map((item, i) => (
                            <li key={i}>
                                <FormattedText text={item} />
                            </li>
                        ))}
                    </ul>
                ) : (
                    <ol className="list-decimal pl-6 leading-relaxed">
                        {items.map((item, i) => (
                            <li key={i}>
                                <FormattedText text={item} />
                            </li>
                        ))}
                    </ol>
                )}
            </div>
        );
    }
    return (
        <p className={`${cls} leading-relaxed`} style={style} onClick={onSelect}>
            <FormattedText
                text={
                    text ||
                    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua."
                }
            />
        </p>
    );
}

function videoEmbedUrl(url: string): string {
    const yt = url.match(/[?&]v=([\w-]{6,})/) || url.match(/youtu\.be\/([\w-]{6,})/) || url.match(/youtube\.com\/shorts\/([\w-]{6,})/);
    if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
    const vm = url.match(/vimeo\.com\/(\d+)/);
    if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
    return url;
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
