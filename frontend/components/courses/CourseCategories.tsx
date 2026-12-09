"use client";

// Kurssikategoriat alakategorioineen sekä luokittelun käytännöt.
// Esittelydemo jatkokehitykselle: kategoriat tukevat kurssien
// löytymistä julkisessa haussa (ks. vaatimus FR-22).

import { useLanguage } from "@/contexts/LanguageProvider";
import type { TranslationKey } from "@/lib/i18n";

type Category = {
    fiTitle: string;
    enTitle: string;
    fiTopics: string[];
    enTopics: string[];
};

const CATEGORIES: Category[] = [
    {
        fiTitle: "Kielet ja viestintä",
        enTitle: "Languages and communication",
        fiTopics: [
            "Vieraat kielet, kielioppi ja sanasto",
            "Työelämän ja asiantuntijaviestintä",
            "Esitystaidot, neuvottelu ja kirjoittaminen",
        ],
        enTopics: [
            "Foreign languages, grammar and vocabulary",
            "Workplace and expert communication",
            "Presentation skills, negotiation and writing",
        ],
    },
    {
        fiTitle: "Ohjelmistokehitys ja IT",
        enTitle: "Software development and IT",
        fiTopics: [
            "Ohjelmointi, koodaus ja sovelluskehitys",
            "Web, pilvi, arkkitehtuuri ja tietoturva",
            "Data, tietokannat, analytiikka ja tekoäly",
        ],
        enTopics: [
            "Programming, coding and application development",
            "Web, cloud, architecture and security",
            "Data, databases, analytics and AI",
        ],
    },
    {
        fiTitle: "Liiketoiminta ja johtaminen",
        enTitle: "Business and management",
        fiTopics: [
            "Strategia, projektinhallinta ja tuottavuus",
            "Johtaminen, HR ja tiimityö",
            "Myynti, markkinointi ja asiakkuudet",
        ],
        enTopics: [
            "Strategy, project management and productivity",
            "Leadership, HR and teamwork",
            "Sales, marketing and customers",
        ],
    },
    {
        fiTitle: "Talous, juridiikka ja hallinto",
        enTitle: "Finance, law and administration",
        fiTopics: [
            "Kirjanpito, rahoitus ja sijoittaminen",
            "Sopimukset, juridiikka ja sääntely (compliance)",
            "Hallinto ja toimintamallit",
        ],
        enTopics: [
            "Bookkeeping, financing and investing",
            "Contracts, law and compliance",
            "Administration and operating models",
        ],
    },
    {
        fiTitle: "Tuotteet, palvelut ja prosessit",
        enTitle: "Products, services and processes",
        fiTopics: [
            "Tuote- ja palveluosaaminen",
            "Työkalut, järjestelmät ja automaatio",
            "Prosessit, laatu ja työturvallisuus",
        ],
        enTopics: [
            "Product and service expertise",
            "Tools, systems and automation",
            "Processes, quality and occupational safety",
        ],
    },
    {
        fiTitle: "Perehdytys ja työelämätaidot",
        enTitle: "Onboarding and workplace skills",
        fiTopics: [
            "Uuden työntekijän perehdytys",
            "Uraosaaminen, työnhaku ja vuorovaikutus",
            "Ajanhallinta ja tehokas työskentely",
        ],
        enTopics: [
            "New employee onboarding",
            "Career skills, job seeking and interaction",
            "Time management and effective working",
        ],
    },
    {
        fiTitle: "Opiskelu ja oppimismenetelmät",
        enTitle: "Study and learning methods",
        fiTopics: [
            "Opiskelutaidot, muistiinpanot ja tenttiin valmistautuminen",
            "Tutkimus, tiedonhaku ja analyyttinen ajattelu",
            "Oppimisen ja opettamisen menetelmät",
        ],
        enTopics: [
            "Study skills, notes and exam preparation",
            "Research, information retrieval and analytical thinking",
            "Learning and teaching methods",
        ],
    },
    {
        fiTitle: "Terveys, hyvinvointi ja arki",
        enTitle: "Health, wellbeing and everyday life",
        fiTopics: [
            "Hyvinvointi, palautuminen ja elämäntavat",
            "Terveystieto ja ensiapu",
            "Kotitalous, raha-asiat ja arjen taidot",
        ],
        enTopics: [
            "Wellbeing, recovery and lifestyle",
            "Health knowledge and first aid",
            "Household, finances and everyday skills",
        ],
    },
    {
        fiTitle: "Luovat alat, media ja muotoilu",
        enTitle: "Creative fields, media and design",
        fiTopics: [
            "UI/UX, graafinen suunnittelu ja brändi",
            "Kirjoittaminen, valokuvaus, video ja ääni",
            "Luova ilmaisu ja käsityöt",
        ],
        enTopics: [
            "UI/UX, graphic design and branding",
            "Writing, photography, video and audio",
            "Creative expression and crafts",
        ],
    },
    {
        fiTitle: "Muut ja erikoisaiheet",
        enTitle: "Other and specialty topics",
        fiTopics: [
            "Kaikki muut julkiset kurssit, joita ei luokitella yllä oleviin",
        ],
        enTopics: [
            "All other public courses not classified above",
        ],
    },
];

const PRINCIPLES: TranslationKey[] = [
    "categoryPrincipleMain",
    "categoryPrincipleFilters",
    "categoryPrincipleOverlap",
];

export function CourseCategories() {
    const { language, t } = useLanguage();
    const isFinnish = language === "fi";

    return (
        <section className="mt-16" aria-labelledby="course-categories-heading">
            <div className="max-w-2xl">
                <h2
                    id="course-categories-heading"
                    className="text-2xl font-bold tracking-tight text-foreground"
                >
                    {t("categoriesHeading")}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-muted">
                    {t("categoriesDescription")}
                </p>
            </div>

            <ul className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {CATEGORIES.map((category, index) => (
                    <li
                        key={category.fiTitle}
                        className="rounded-xl border border-border bg-surface p-6"
                    >
                        <div className="flex items-center gap-3">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-sm font-bold text-accent">
                                {index + 1}
                            </span>
                            <h3 className="text-base font-semibold text-foreground">
                                {isFinnish ? category.fiTitle : category.enTitle}
                            </h3>
                        </div>
                        <ul className="mt-4 space-y-2 text-sm leading-relaxed text-muted">
                            {(isFinnish ? category.fiTopics : category.enTopics).map(
                                (topic) => (
                                    <li key={topic}>{topic}</li>
                                ),
                            )}
                        </ul>
                    </li>
                ))}
            </ul>

            <div className="mt-10 max-w-3xl">
                <h3 className="text-lg font-semibold text-foreground">
                    {t("categoriesPrinciplesHeading")}
                </h3>
                <ul className="mt-4 space-y-3">
                    {PRINCIPLES.map((key) => (
                        <li
                            key={key}
                            className="flex gap-3 text-sm leading-relaxed text-muted"
                        >
                            <span
                                aria-hidden="true"
                                className="mt-0.5 shrink-0 font-bold text-accent"
                            >
                                ✓
                            </span>
                            <span>{t(key)}</span>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
