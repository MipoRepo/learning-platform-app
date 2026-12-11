"use client";

// Kurssikategoriat alakategorioineen. Esittelydemo jatkokehitykselle:
// kategoriat tukevat kurssien löytymistä julkisessa haussa (ks. vaatimus
// FR-22). Luokittelun periaatteet on kuvattu vain vaatimuksissa, ei
// etusivulla.

import { useLanguage } from "@/contexts/LanguageProvider";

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
                "Vieraat kielet",
                "Kirjoittaminen",
                "Esiintyminen",
                "Viestintätaidot",
            ],
        enTopics: [
                "Foreign languages",
                "Writing",
                "Public speaking",
                "Communication skills",
            ],
    },
    {
        fiTitle: "Teknologia ja IT",
        enTitle: "Technology and IT",
        fiTopics: [
                "Ohjelmointi",
                "Tietoturva",
                "Pilvipalvelut",
                "Tekoäly",
                "Laitteet ja elektroniikka",
            ],
        enTopics: [
                "Programming",
                "Cybersecurity",
                "Cloud services",
                "Artificial intelligence",
                "Devices and electronics",
            ],
    },
    {
        fiTitle: "Liiketoiminta ja työelämä",
        enTitle: "Business and working life",
        fiTopics: [
                "Johtaminen",
                "Myynti",
                "Markkinointi",
                "Yrittäjyys",
                "Projektinhallinta",
            ],
        enTopics: [
                "Management",
                "Sales",
                "Marketing",
                "Entrepreneurship",
                "Project management",
            ],
    },
    {
        fiTitle: "Talous ja yhteiskunta",
        enTitle: "Finance and society",
        fiTopics: [
                "Henkilökohtainen talous",
                "Sijoittaminen",
                "Juridiikka",
                "Yhteiskunta",
                "Historia",
            ],
        enTopics: [
                "Personal finance",
                "Investing",
                "Law",
                "Society",
                "History",
            ],
    },
    {
        fiTitle: "Luovat alat ja media",
        enTitle: "Creative fields and media",
        fiTopics: [
                "Graafinen suunnittelu",
                "UI/UX",
                "Valokuvaus",
                "Video",
                "Musiikki",
                "Kirjoittaminen",
            ],
        enTopics: [
                "Graphic design",
                "UI/UX",
                "Photography",
                "Video",
                "Music",
                "Writing",
            ],
    },
    {
        fiTitle: "Terveys ja hyvinvointi",
        enTitle: "Health and wellbeing",
        fiTopics: [
                "Liikunta",
                "Ravinto",
                "Mielenterveys",
                "Ensiapu",
                "Hyvinvointi",
            ],
        enTopics: [
                "Exercise",
                "Nutrition",
                "Mental health",
                "First aid",
                "Wellbeing",
            ],
    },
    {
        fiTitle: "Koti ja arki",
        enTitle: "Home and everyday life",
        fiTopics: [
                "Ruoanlaitto",
                "Kodinhoito",
                "Raha-asiat",
                "Puutarha",
                "DIY ja remontointi",
            ],
        enTopics: [
                "Cooking",
                "Household care",
                "Money matters",
                "Garden",
                "DIY and renovation",
            ],
    },
    {
        fiTitle: "Harrastukset ja vapaa-aika",
        enTitle: "Hobbies and leisure",
        fiTopics: [
                "Pelaaminen",
                "Kalastus",
                "Metsästys",
                "Keräily",
                "Lautapelit",
                "Käsityöt",
                "Harrasteprojektit",
            ],
        enTopics: [
                "Gaming",
                "Fishing",
                "Hunting",
                "Collecting",
                "Board games",
                "Crafts",
                "Hobby projects",
            ],
    },
    {
        fiTitle: "Luonto, eläimet ja ympäristö",
        enTitle: "Nature, animals and the environment",
        fiTopics: [
                "Retkeily",
                "Vaellus",
                "Eläimet",
                "Puutarhanhoito",
                "Luonnontuntemus",
            ],
        enTopics: [
                "Day hiking",
                "Trekking",
                "Animals",
                "Gardening",
                "Nature knowledge",
            ],
    },
    {
        fiTitle: "Opiskelu ja henkilökohtainen kehitys",
        enTitle: "Study and personal development",
        fiTopics: [
                "Oppimistekniikat",
                "Muisti",
                "Ajanhallinta",
                "Urasuunnittelu",
                "Itsensä kehittäminen",
            ],
        enTopics: [
                "Learning techniques",
                "Memory",
                "Time management",
                "Career planning",
                "Personal development",
            ],
    },
    {
        fiTitle: "Matkailu ja kulttuuri",
        enTitle: "Travel and culture",
        fiTopics: [
                "Matkailu",
                "Kielet matkailijoille",
                "Kulttuurit",
                "Maantiede",
            ],
        enTopics: [
                "Travel",
                "Languages for travellers",
                "Cultures",
                "Geography",
            ],
    },
    {
        fiTitle: "Muut aiheet",
        enTitle: "Other topics",
        fiTopics: [
                "Aiheet, jotka eivät sovi muihin kategorioihin",
            ],
        enTopics: [
                "Topics that do not fit into the other categories",
            ],
    },
];

// Kategoriat jaetaan etusivulla kahteen lohkoon: ammatillisiin ja
// yksityishenkilöiden vapaa-aikaan ja arkeen. Järjestys säilyy lohkojen
// sisällä taksonomian mukaisena.
const PROFESSIONAL_TITLES = new Set([
    "Kielet ja viestintä",
    "Teknologia ja IT",
    "Liiketoiminta ja työelämä",
    "Talous ja yhteiskunta",
    "Opiskelu ja henkilökohtainen kehitys",
]);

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

            {[
                {
                    title: isFinnish ? "Ammatilliset kategoriat" : "Professional categories",
                    items: CATEGORIES.filter((c) => PROFESSIONAL_TITLES.has(c.fiTitle)),
                },
                {
                    title: isFinnish
                        ? "Yksityishenkilöiden vapaa-aika ja arki"
                        : "Private leisure and everyday life",
                    items: CATEGORIES.filter((c) => !PROFESSIONAL_TITLES.has(c.fiTitle)),
                },
            ].map((group, groupIndex) => (
                <div key={group.title} className={groupIndex === 0 ? "mt-8" : "mt-12"}>
                    <h3 className="text-xl font-semibold text-foreground">{group.title}</h3>
                    <ul className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {group.items.map((category) => (
                            <li
                                key={category.fiTitle}
                                className="rounded-xl border border-border bg-surface p-6"
                            >
                                <div className="flex items-center gap-3">
                                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-sm font-bold text-accent">
                                        {CATEGORIES.indexOf(category) + 1}
                                    </span>
                                    <h4 className="text-base font-semibold text-foreground">
                                        {isFinnish ? category.fiTitle : category.enTitle}
                                    </h4>
                                </div>
                                <p className="mt-4 text-sm leading-relaxed text-muted">
                                    {(isFinnish ? category.fiTopics : category.enTopics).join(", ")}
                                </p>
                            </li>
                        ))}
                    </ul>
                </div>
            ))}
        </section>
    );
}
