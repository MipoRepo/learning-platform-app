// Käyttöliittymän käännökset. Kurssin opetuskieli on eri asia:
// se kulkee URL-parametrina ?lang=fi|en ja tulee backendistä.

import type { Language } from "./types";

// Käyttöliittymän kielen tallennusavain selaimen localStorage-muistissa.
export const UI_LANGUAGE_STORAGE_KEY = "ui-language";

// Suomenkieliset tekstit toimivat samalla käännösavainten määritelmänä.
const fi = {
    appName: "Knowvera",
    courseLibrary: "Kurssikirjasto",
    courseLibraryDescription:
        "Selaa kursseja ja jatka siitä, mihin jäit. Kurssit avautuvat omille sivuilleen.",
    courseEyebrow: "Kurssi",
    modulesHeading: "Moduulit",
    noLessons: "Kurssilla ei ole vielä oppitunteja.",
    completedSuffix: "suoritettu",
    startCourse: "Aloita kurssi",
    courseNotFoundTitle: "Kurssia ei löytynyt",
    courseNotFoundText:
        "Tarkista kurssin osoite tai palaa kurssikirjastoon.",
    notFoundTitle: "Sivua ei löytynyt",
    notFoundText: "Tarkista osoite tai palaa kurssikirjastoon.",
    backToCourseLibrary: "Takaisin kurssikirjastoon",
    backToCourse: "Takaisin kurssille",
    breadcrumbLabel: "Murupolku",
    courseLanguageLabel: "Kurssin opetuskieli",
    lessonsHeading: "Oppitunnit",
    moduleProgress: "Moduulin edistyminen",
    previousLesson: "Edellinen",
    nextLesson: "Seuraava",
    lessonNotFoundTitle: "Oppituntia ei löytynyt",
    lessonNotFoundText:
        "Tarkista kurssin tai oppitunnin osoite tai palaa kurssikirjastoon.",
    completionError:
        "Suoritusmerkinnän päivitys epäonnistui. Yritä uudelleen.",
    languageFallbackNotice:
        "Tältä oppitunnilta puuttui valittu kieliversio, joten sisältö näytetään oletuskielellä.",
    unknownBlockNotice: "Tuntematon sisältölohko",
    lessonCompleted: "Suoritettu",
    lessonNotCompleted: "Ei suoritettu",
    mainNavigation: "Päänavigaatio",
    openMenu: "Avaa valikko",
    closeMenu: "Sulje valikko",
    skipToContent: "Siirry sisältöön",
    language: "Kieli",
    switchToFinnish: "Vaihda suomeksi",
    switchToEnglish: "Vaihda englanniksi",
    toggleTheme: "Vaihda vaalea tai tumma teema",
    noCoursesTitle: "Ei kursseja vielä",
    noCoursesText:
        "Kurssisisältöä ei löytynyt. Lisää kursseja backendin content-modules-kansioon.",
    errorTitle: "Kurssien lataus epäonnistui",
    errorText:
        "Tarkista, että backend on käynnissä ja yritä uudelleen.",
    errorRetry: "Yritä uudelleen",
    progressLabel: "Edistyminen",
    progressLoading: "Ladataan edistymistä...",
    progressUnavailable: "Edistyminen ei saatavilla",
    moduleStatusNotStarted: "Aloittamatta",
    moduleStatusInProgress: "Kesken",
    moduleStatusCompleted: "Suoritettu",
    languagesLabel: "Kielet",
    estimatedDuration: "Arvioitu kesto",
    openCourse: "Avaa kurssi",
    markCompleted: "Merkitse suoritetuksi",
    markIncomplete: "Poista suoritusmerkintä",
    markInProgress: "Merkitse kesken",
    markNotInProgress: "Poista kesken-merkintä",
    continueLearning: "Jatka opiskelua",
    loading: "Ladataan...",
    futureFeaturesHeading: "Tulevaisuuden ominaisuudet",
    futureFeaturesDescription:
        "Knowvera kehittyy vaiheittain. Seuraavaksi suunnitteilla on muun muassa:",
    featureAiCreationTitle: "Tekoälyavusteinen kurssin luonti",
    featureAiCreationText:
        "AI-professori rakentaa kurssin juuri sinun tarpeisiisi. Tieto muuttuu uudeksi oppimispoluksi ja selkeiksi muistiinpanoiksi.",
    featureCourseManagementTitle: "Kurssinhallinta ja osallistujat",
    featureCourseManagementText:
        "Opettajan työpöytä: lisää ja kutsu oppijoita, seuraa osallistujien etenemistä ja hallitse avoimien kurssien osallistujia vaivattomasti yhdestä paikasta.",
    featureDashboardTitle: "Oma hallintapaneeli",
    featureDashboardText:
        "Käyttäjäkohtainen näkymä omiin kursseihin, edistymiseen ja asetuksiin.",
    featureAuthTitle: "Kirjautuminen ja tunnuksen luonti",
    featureAuthText:
        "Käyttäjätilit ja pilvisynkronointi: opiskeludata säilyy useiden laitteiden välillä.",
    featureCertificatesTitle: "Kurssitodistukset",
    featureCertificatesText:
        "Suoritetusta kurssista ladattava todistus, kun kaikki moduulit on käyty läpi.",
    featureIntegrationTitle: "Backend ja integraatio",
    featureIntegrationText:
        "Järjestelmä tarjoaa valmiin backendin ja integraation: tänne luotu kurssi upotetaan sellaisenaan omiin järjestelmiisi tai viimeistellään kurssin tekijän omaan brändiin sopivaksi.",
    systemPitchTitle: "Miksi tyytyisit valmiiseen kurssiin, kun voit rakentaa juuri itsellesi sopivan?",
    systemPitchText:
        "Jokainen idea, dokumentti ja oivallus sisältää mahdollisuuden oppia jotain uutta. AI-professori auttaa muuttamaan ne yksilöllisiksi oppimiskokemuksiksi – olitpa kehittämässä omaa osaamistasi, jakamassa tietoa tai rakentamassa koulutusta muille. Vähemmän manuaalista työtä, enemmän mahdollisuuksia kehittyä.",
    featureVisibilityTitle: "Julkiset, yksityiset ja ryhmäkurssit",
    featureVisibilityText:
        "Valitse kurssisi näkyvyys: avoin kaikille, kutsupohjainen yksityinen tai vain oman ryhmäsi sisäinen — sama kurssiympäristö taipuu kaikkiin tilanteisiin.",
    featureExercisesTitle: "Harjoitukset ja osaamiskokeet",
    featureExercisesText:
        "Rakenna harjoitteita ja testaa osaamistasi kokeilla, jotka AI-professori on laatinut kurssistasi — harjoitus vahvistaa oppimisen ja koe näyttää, kuinka pitkälle olet edennyt.",
    audienceLearnersTitle: "Oppijoille",
    audienceLearnersSubtitle:
        "Kielitaito, urataidot ja uudet aiheet hallintaan omaan tahtiin",
    audienceLearnersText:
        "Unohda loputon tiedon etsiminen ja sekavat muistiinpanot. Syötä tavoitteesi tai omat materiaalisi sisään, ja AI-professori rakentaa sinulle selkeän oppimispolun, harjoitukset sekä kokeet, jotka mukautuvat omaan lähtötasoosi ja näyttävät edistymisesi selkeästi.",
    audienceLearnersCta: "Kokeile valmista demokurssia",
    audienceTrainersTitle: "Kouluttajille",
    audienceTrainersSubtitle:
        "Muuta luennot, valmennukset ja osaamisesi valmiiksi kurssiksi",
    audienceTrainersText:
        "Säästä kymmeniä tunteja materiaalin kokoamisessa ja muotoilussa. AI-professori jäsentää raakatekstisi ja ideasi pedagogisesti toimivaksi kurssiksi, ja yhtenäisestä työpöydästä kutsut osallistujat, seuraat edistymistä ja hallitset avoimia tai kutsupohjaisia ryhmiä.",
    audienceTrainersCta: "Katso, miten kurssiympäristö toimii",
    audienceOrganizationsTitle: "Yrityksille ja organisaatioille",
    audienceOrganizationsSubtitle:
        "Perehdytykset, tuotekoulutukset ja sisäiset ohjeet valmiiksi minuuteissa",
    audienceOrganizationsText:
        "Unohda hajanaiset ohjedokumentit ja raskas kurssien rakentaminen. Syötä jäsentelemätön materiaali sisään missä muodossa tahansa – AI-professori muuttaa sen valmiiksi koulutuspoluksi, joka huomioi osaamistason, etenee pedagogisesti järkevässä järjestyksessä ja tukee osaamisen kehittämistä harjoituksilla sekä seurannalla.",
    audienceOrganizationsCta: "Katso, miten helposti homma toimii",
    audienceSlogan: "Tiedosta syntyy osaamista. Osaamisesta syntyy mahdollisuuksia.",
    featureCategoriesTitle: "Kurssikategoriat",
    featureCategoriesText:
        "Kurssit jaotellaan selkeisiin kategorioihin alakategorioineen — kielet ja viestintä, teknologia ja IT, liiketoiminta ja työelämä, talous ja yhteiskunta, luovat alat ja media, terveys ja hyvinvointi, koti ja arki, harrastukset ja vapaa-aika, luonto ja ympäristö, opiskelu ja henkilökohtainen kehitys, matkailu ja kulttuuri sekä muut aiheet.",
    categoriesHeading: "Kurssikategoriat",
    categoriesDescription:
        "Löydä oma polkusi kahdentoista kategorian joukosta — jokaisella on omat alakategoriansa.",
    categoriesPrinciplesHeading: "Miten luokittelu toimii",
    categoryPrincipleMain: "Yksi pääkategoria + vapaat tagit (enintään 3–5): valitse julkaisuvaiheessa yksi selkeä pääkategoria, jotta kurssi ei hajoa moneen paikkaan. Tarkemmat osumat — kuten B1–C2, Python, perehdytys tai ohjelmistotyö — löytyvät hauilla ja tageilla.",
    categoryPrincipleFilters: "Suodatus myös kielen ja tason mukaan: kurssit ovat eri kielillä (esim. suomi/englanti) ja eri tasoilla (esim. Fast English B1–C1), joten kieli ja osaamistaso pidetään erillisinä suodattimina aihe- ja käyttötarkoituskategorioiden rinnalla.",
    categoryPrincipleOverlap: "Perehdytys ja tuotteet/prosessit: osa julkisista kursseista on yleisiä (esim. ensimmäinen viikko uudessa työssä) ja osa hyvin organisaatiokohtaisia — julkaisija arvioi itse, kumpaan kategoriaan kurssi luontevimmin osuu.",
    featureMediaTitle: "Kuvat, videot ja dokumentit",
    featureMediaText:
        "Kuvasarjat, opetusvideot ja oheisdokumentit osana oppitunteja — media ja liitteet renderöityvät suoraan kurssinäkymässä.",
    featureSpeechTitle: "Ääni ja puheen tunnistus",
    featureSpeechText:
        "Puheentunnistus oppitunneilla sekä videoiden ääniraidan muuttaminen tekstiksi — esimerkiksi YouTube-linkistä syntyy kurssimateriaalia ja harjoituksia minuuteissa.",
    featureTranscriptsTitle: "Teams- ja Zoom-litteroinnit",
    featureTranscriptsText:
        "Tuo opetustallenteiden litteroinnit suoraan järjestelmään: Teams- ja Zoom-tallenteista muotoutuu kurssimateriaalia ja muistiinpanoja.",
    comingSoon: "Tulossa",
    createCourseTitle: "Kurssienhallinta ja luonti",
    createCourseText:
        "Hallinnoi ja luo kursseja yhdestä paikasta: kuvaile kurssin tarkoitus, lisää materiaalit ja anna AI-professorin laatia luonnos. Muokkaa sisältöä lohko kerrallaan ja julkaise vasta hyväksynnän jälkeen.",
    createCourseOpenButton: "Avaa kurssinhallinta",
    loginTitle: "Kirjaudu sisään",
    loginUsername: "Käyttäjätunnus",
    loginPassword: "Salasana",
    loginButton: "Kirjaudu",
    loginCancel: "Peruuta",
    loginDemoNote:
        "Demo-kirjautuminen: tunnukset ovat valmiina täytettyinä, eikä varsinaista tunnistautumista tapahdu. Kirjaudu-painike vie suoraan kurssin luonnin pääsivulle.",
    courseCreationTitle: "Luo ja muokkaa kursseja",
    courseCreationLead:
        "Rakenna oma kurssisi ideasta valmiiksi oppimiskokonaisuudeksi. Lisää aiheita, kokoa materiaalit – tekstit, PDF:t, taulukot, kuvat, videot ja linkit – ja anna AI-professorin laatia luonnos, jota sinä muokkaat ja tarkistat ennen julkaisua.",
    courseCreationText:
        "Kurssi rakentuu aiheista ja niiden osioista. Jokainen osio koostuu lohkoista: otsikoista, teksteistä, taulukoista ja huomiolaatikoista sekä myöhemmin kuvista, videoista ja litteroinneista. Lähteet ja lisenssit pidetään kunnossa koko työn ajan, ja julkaisu tapahtuu vasta hyväksynnän jälkeen.",
    newCourseButton: "Luo uusi kurssi",
    myCoursesTitle: "Kurssiluettelosi",
    myCoursesNote:
        "Kaikki luomasi kurssit yhdessä paikassa – jatka siitä, mihin viimeksi jäit. Klikkaa Muokkaa avataksesi kurssinhallinnan demon omalla sivullaan.",
    editCourseButton: "Muokkaa",
    demoStatusDraft: "luonnos",
    demoStatusInProgress: "kesken",
    demoStatusReview: "tarkistuksessa",
    demoStatusApproved: "hyväksytty",
    backToFrontPage: "Etusivu",
    createExamsAndTests: "Luo kokeita ja testejä",
    guideTitle: "Miten tätä osiota käytetään",
    guideCreateTitle: "Luo kurssi",
    guideCreateText:
        "Aloita painikkeesta + Luo uusi kurssi. Kurssinhallinnassa kuvailet kurssin tarkoituksen, lisäät materiaalit ja anna AI-professorin laatia luonnos.",
    guideEditTitle: "Muokkaa kurssia",
    guideEditText:
        "Avaa kurssi Muokkaa-painikkeella. Muokkaa sisältöä lohko kerrallaan, tarkista lähteet ja julkaise vasta, kun sisältö on hyväksytty.",
    guideExamsTitle: "Lisää kokeita ja testejä",
    guideExamsText:
        "Luo kokeita ja testejä -painike avaa kokeiden luonnin: valitse pohja, anna AI-professorin ehdottaa tehtävät materiaalin pohjalta ja muokkaa koe dokumenttina.",
    signIn: "Kirjaudu",
    createAccount: "Luo tunnus",
    demoName: "Nimi",
} as const;

// Englanninkieliset tekstit. Tyyppi varmistaa, että jokainen suomenkielinen
// avain löytyy myös englanniksi.
export type TranslationKey = keyof typeof fi;

const en: Record<TranslationKey, string> = {
    appName: "Knowvera",
    courseLibrary: "Course Library",
    courseLibraryDescription:
        "Browse courses and pick up where you left off. Each course opens on its own page.",
    courseEyebrow: "Course",
    modulesHeading: "Modules",
    noLessons: "This course has no lessons yet.",
    completedSuffix: "completed",
    startCourse: "Start course",
    courseNotFoundTitle: "Course not found",
    courseNotFoundText:
        "Check the course address or return to the course library.",
    notFoundTitle: "Page not found",
    notFoundText: "Check the address or return to the course library.",
    backToCourseLibrary: "Back to course library",
    backToCourse: "Back to course",
    breadcrumbLabel: "Breadcrumb",
    courseLanguageLabel: "Course language",
    lessonsHeading: "Lessons",
    moduleProgress: "Module progress",
    previousLesson: "Previous",
    nextLesson: "Next",
    lessonNotFoundTitle: "Lesson not found",
    lessonNotFoundText:
        "Check the course or lesson address or return to the course library.",
    completionError: "Failed to update completion. Please try again.",
    languageFallbackNotice:
        "This lesson did not have the selected language version, so the content is shown in the default language.",
    unknownBlockNotice: "Unknown content block",
    lessonCompleted: "Completed",
    lessonNotCompleted: "Not completed",
    mainNavigation: "Main navigation",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    skipToContent: "Skip to content",
    language: "Language",
    switchToFinnish: "Switch to Finnish",
    switchToEnglish: "Switch to English",
    toggleTheme: "Switch between light and dark theme",
    noCoursesTitle: "No courses yet",
    noCoursesText:
        "No course content was found. Add courses to the backend's content-modules directory.",
    errorTitle: "Failed to load courses",
    errorText: "Check that the backend is running and try again.",
    errorRetry: "Try again",
    progressLabel: "Progress",
    progressLoading: "Loading progress...",
    progressUnavailable: "Progress unavailable",
    moduleStatusNotStarted: "Not started",
    moduleStatusInProgress: "In progress",
    moduleStatusCompleted: "Completed",
    languagesLabel: "Languages",
    estimatedDuration: "Estimated duration",
    openCourse: "Open course",
    markCompleted: "Mark as completed",
    markIncomplete: "Remove completion",
    markInProgress: "Mark as in progress",
    markNotInProgress: "Remove in-progress mark",
    continueLearning: "Continue learning",
    loading: "Loading...",
    futureFeaturesHeading: "Coming features",
    futureFeaturesDescription:
        "Knowvera evolves in stages. Planned next, among others:",
    featureAiCreationTitle: "AI-assisted course creation",
    featureAiCreationText:
        "An AI professor builds a course tailored to your needs. Knowledge turns into a new learning path and clear notes.",
    featureCourseManagementTitle: "Course management and participants",
    featureCourseManagementText:
        "The teacher's desk: add and invite learners, track participant progress and manage students on open courses effortlessly from one place.",
    featureDashboardTitle: "Personal dashboard",
    featureDashboardText:
        "A personal view of your courses, progress and settings.",
    featureAuthTitle: "Login and account creation",
    featureAuthText:
        "User accounts and cloud sync: study data is kept across devices.",
    featureCertificatesTitle: "Course certificates",
    featureCertificatesText:
        "A downloadable certificate for completing a course.",
    featureIntegrationTitle: "Backend and integration",
    featureIntegrationText:
        "The system provides the backend and integration: a course created here can be embedded into your own systems or tailored to the course creator's brand.",
    systemPitchTitle: "Why settle for a ready-made course when you can build one made for you?",
    systemPitchText:
        "Every idea, document and insight holds a chance to learn something new. The AI professor helps turn them into individual learning experiences — whether you are developing your own skills, sharing knowledge or building training for others. Less manual work, more opportunities to grow.",
    featureVisibilityTitle: "Public, private and group-only courses",
    featureVisibilityText:
        "Choose your course visibility: open to everyone, private by invitation, or internal to your own group — one course environment fits every situation.",
    featureExercisesTitle: "Exercises and skills tests",
    featureExercisesText:
        "Build exercises and test your skills with exams the AI professor has created from your course — practice strengthens learning and tests show how far you have come.",
    audienceLearnersTitle: "For learners",
    audienceLearnersSubtitle:
        "Language skills, career skills and new topics at your own pace",
    audienceLearnersText:
        "Forget endless searching for information and messy notes. Enter your goals or your own materials, and the AI professor builds you a clear learning path with exercises and tests that adapt to your level and show your progress clearly.",
    audienceLearnersCta: "Try the ready-made demo course",
    audienceTrainersTitle: "For trainers",
    audienceTrainersSubtitle:
        "Turn lectures, coaching and your expertise into a finished course",
    audienceTrainersText:
        "Save dozens of hours gathering and formatting material. The AI professor structures your raw text and ideas into a pedagogically sound course, and from a unified desk you invite participants, track progress and manage open or invitation-only groups.",
    audienceTrainersCta: "See how the course environment works",
    audienceOrganizationsTitle: "For companies and organizations",
    audienceOrganizationsSubtitle:
        "Onboarding, product training and internal guides ready in minutes",
    audienceOrganizationsText:
        "Forget scattered instruction documents and heavy course building. Enter unstructured material in any form — the AI professor turns it into a finished training path that fits the skill level, proceeds in a pedagogically sensible order and supports development with exercises and tracking.",
    audienceOrganizationsCta: "See how easy it all works",
    audienceSlogan: "Knowledge becomes competence. Competence becomes opportunities.",
    featureCategoriesTitle: "Course categories",
    featureCategoriesText:
        "Courses are organized into clear categories with subtopics — languages and communication, technology and IT, business and working life, finance and society, creative fields and media, health and wellbeing, home and everyday life, hobbies and leisure, nature and the environment, study and personal development, travel and culture, and other topics.",
    categoriesHeading: "Course categories",
    categoriesDescription:
        "Find your path among twelve categories — each with its own subtopics.",
    categoriesPrinciplesHeading: "How classification works",
    categoryPrincipleMain: "One main category + free tags (max 3–5): pick one clear main category when publishing so the course does not scatter. Precise matches — such as B1–C2, Python, onboarding or software work — are found via search and tags.",
    categoryPrincipleFilters: "Filter by language and level too: courses exist in different languages (e.g. Finnish/English) and at different levels (e.g. Fast English B1–C1), so language and proficiency level stay separate filters alongside topic and purpose categories.",
    categoryPrincipleOverlap: "Onboarding vs. products/processes: some public courses are general (e.g. succeeding in your first week at a new job) and some are very organization-specific — the publisher judges which category fits best.",
    featureMediaTitle: "Images, videos and documents",
    featureMediaText:
        "Image series, instructional videos and attachments as part of lessons — media and documents render directly in the course view.",
    featureSpeechTitle: "Audio and speech recognition",
    featureSpeechText:
        "Speech recognition in lessons and turning video audio into text — for example, a YouTube link becomes course material and exercises in minutes.",
    featureTranscriptsTitle: "Teams and Zoom transcripts",
    featureTranscriptsText:
        "Import teaching-recording transcripts straight into the system: Teams and Zoom recordings become course material and notes.",
    comingSoon: "Coming soon",
    createCourseTitle: "Course management and creation",
    createCourseText:
        "Manage and create courses in one place: describe the purpose of your course, add materials and let the AI professor draft it. Edit the content block by block and publish only after approval.",
    createCourseOpenButton: "Open course management",
    loginTitle: "Sign in",
    loginUsername: "Username",
    loginPassword: "Password",
    loginButton: "Sign in",
    loginCancel: "Cancel",
    loginDemoNote:
        "Demo sign-in: the credentials are prefilled and no real authentication happens. The sign-in button takes you straight to the course creation page.",
    courseCreationTitle: "Create and edit courses",
    courseCreationLead:
        "Build your own course from an idea into a complete learning experience. Add topics, gather materials – texts, PDFs, tables, images, videos and links – and let the AI professor draft a version that you edit and check before publishing.",
    courseCreationText:
        "A course is built from topics and their sections. Each section consists of blocks: headings, texts, tables and callouts, and later images, videos and transcripts. Sources and licences are kept in order throughout, and publishing happens only after approval.",
    newCourseButton: "Create a new course",
    myCoursesTitle: "Your course list",
    myCoursesNote:
        "All your courses in one place – continue where you left off. Click Edit to open the course management demo on its own page.",
    editCourseButton: "Edit",
    demoStatusDraft: "draft",
    demoStatusInProgress: "in progress",
    demoStatusReview: "under review",
    demoStatusApproved: "approved",
    backToFrontPage: "Front page",
    createExamsAndTests: "Create exams and tests",
    guideTitle: "How to use this section",
    guideCreateTitle: "Create a course",
    guideCreateText:
        "Start with the + Create a new course button. In course management you describe the purpose of the course, add materials and let the AI professor draft it.",
    guideEditTitle: "Edit courses",
    guideEditText:
        "Open a course with the Edit button. Edit the content block by block, check the sources and publish only once the content is approved.",
    guideExamsTitle: "Add exams and tests",
    guideExamsText:
        "The Create exams and tests button opens exam creation: choose a template, let the AI professor propose tasks based on the material and edit the exam as a document.",
    signIn: "Sign in",
    createAccount: "Create account",
    demoName: "Name",
};

export const translations = { fi, en };

// Palauttaa yksittäisen käännöksen valitulla kielellä.
export function translate(language: Language, key: TranslationKey): string {
    return translations[language][key];
}
