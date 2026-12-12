# Tuodaan Pythonin tyypitystyökalut listojen, sanakirjojen ja valinnaisten kenttien määrittelyyn
from typing import Dict, List, Optional

# Tuodaan Pydanticista BaseModel-perusluokka tietomallien (skeemojen) rakentamista varten
from pydantic import BaseModel


# --- 1. YKSITTÄISEN OPPITUNNIN SISÄLTÖLOHKOT ---

# Määrittelee yhden sisältölohkon (otsikko, kappale, taulukko, vinkkilaatikko jne.) rakenteen
class ContentBlock(BaseModel):
    # Lohkon yksilöllinen tunniste, esimerkiksi "b1"
    id: str
    # Lohkon tyyppi: "heading", "paragraph", "table" tai "callout"
    type: str
    # Varsinainen tekstisisältö (valinnainen, esimerkiksi taulukolla ei ole tätä)
    text: Optional[str] = None
    # Otsikkotaso (esimerkiksi 2 -> H2), käytetään "heading"-lohkoissa
    level: Optional[int] = None
    # Taulukon sarakeotsikot listana, käytetään "table"-lohkoissa
    headers: Optional[List[str]] = None
    # Taulukon rivit (lista listoista), käytetään "table"-lohkoissa
    rows: Optional[List[List[str]]] = None
    # Vinkkilaatikon tyyli (esimerkiksi "tip"), käytetään "callout"-lohkoissa
    variant: Optional[str] = None
    # Vinkkilaatikon oma otsikko
    title: Optional[str] = None
    # Editorin muotoilukentät (valinnaisia; oppijanäkymä käyttää niitä tyyleinä)
    color: Optional[str] = None
    bg: Optional[str] = None
    font_family: Optional[str] = None
    font_size: Optional[str] = None
    align: Optional[str] = None
    bold: Optional[bool] = None
    italic: Optional[bool] = None
    underline: Optional[bool] = None
    strike: Optional[bool] = None
    # Lista- ja mediakentät
    items: Optional[List[str]] = None
    url: Optional[str] = None
    alt: Optional[str] = None
    indent: Optional[int] = None


# Määrittelee yksittäisen kielikohtaisen oppituntitiedoston rakenteen
class LessonDetail(BaseModel):
    # Oppitunnin tunniste, esimerkiksi "01-01"
    lesson_id: str
    # Oppitunnin kielikoodi, esimerkiksi "fi" tai "en"
    language: str
    # Oppitunnin otsikko valitulla kielellä
    title: str
    # Arvioitu opiskeluaika minuutteina (kokonaisluku)
    estimated_minutes: int
    # Lista oppitunnin sisältölohkoista oikeassa järjestyksessä
    blocks: List[ContentBlock]


# --- 2. KURSSIN YLEISRAKENTEEN TIETOMALLIT (course.json) ---

# Määrittelee oppitunnin viitetiedot kurssin yleiskartassa (course.json)
class LessonReference(BaseModel):
    # Oppitunnin tunniste, esimerkiksi "01-01"
    lesson_id: str
    # Järjestysnumero moduulin sisällä
    order: int
    # Käännetyt otsikot sanakirjana, esimerkiksi {"fi": "...", "en": "..."}
    titles: Dict[str, str]
    # Polut kielikohtaisiin JSON-tiedostoihin, esimerkiksi {"fi": "..."}
    files: Dict[str, str]
    # Arvioitu kesto minuutteina
    estimated_minutes: int


# Määrittelee yhden kurssimoduulin rakenteen course.json-tiedostossa
class ModuleInfo(BaseModel):
    # Moduulin tunniste, esimerkiksi "01-perusrakenteet"
    module_id: str
    # Moduulin järjestysnumero kurssissa
    order: int
    # Moduulin nimet eri kielillä
    titles: Dict[str, str]
    # Lista moduuliin kuuluvista oppitunneista
    lessons: List[LessonReference]


# Yksi kurssin lähde- tai materiaaliviite (paketin metatieto)
class SourceReference(BaseModel):
    source_id: str
    title: str
    kind: Optional[str] = None
    url: Optional[str] = None
    license: Optional[str] = None


# Määrittelee koko kurssin pääasetustiedoston (course.json) rakenteen
class CourseManifest(BaseModel):
    # Kurssin yksilöllinen tunniste, esimerkiksi "fast-english-b1-c2"
    course_id: str
    # Lista tuetuista kielistä, esimerkiksi ["fi", "en"]
    available_languages: List[str]
    # Kurssin oletuskieli, esimerkiksi "fi"
    default_language: str
    # Kurssin otsikot eri kielillä
    titles: Dict[str, str]
    # Kurssin kuvaukset eri kielillä
    descriptions: Dict[str, str]
    # Kurssin kokonaiskesto tunteina
    estimated_hours: int
    # Lista kurssin moduuleista
    modules: List[ModuleInfo]
    # Sisällön elinkaaren tila ("draft" | "review" | "approved" | "published");
    # vanhat paketit ilman kenttää tulkitaan julkaistuiksi.
    status: Optional[str] = None
    # Asiakirjan (oppituntinäkymän) taustaväri editorin asetuksena
    doc_bg: Optional[str] = None
    # Kurssin lähde- ja materiaaliviitteet
    sources: Optional[List[SourceReference]] = None


# --- 3. KÄYTTÄJÄN ASETUKSET JA EDISTYMINEN (data/progress.json) ---

# Käyttäjän yleiset käyttöliittymäasetukset
class UserPreferences(BaseModel):
    # Käyttöliittymän kieli ("fi" tai "en")
    ui_language: str = "fi"
    # Ulkoasuteema ("light" tai "dark")
    theme: str = "light"


# Yhden kurssin tallennettu edistyminen ja kielivalinta
class CourseProgress(BaseModel):
    # Käyttäjän valitsema opiskelukieli tälle kurssille
    preferred_course_language: str = "fi"
    # Lista suoritettujen oppituntien tunnisteista, esimerkiksi ["01-01"]
    completed_lessons: List[str] = []
    # Lista kesken (aloitettujen) oppituntien tunnisteista, esimerkiksi ["01-01"]
    in_progress_lessons: List[str] = []
    # Viimeksi avattu tai päivitetty oppitunti
    last_accessed_lesson: Optional[str] = None
    # Kurssin suoritusprosentti (0.0 - 100.0)
    completion_percentage: float = 0.0


# Koko data/progress.json-tiedoston ylätason rakenne
class ProgressData(BaseModel):
    # Käyttäjän yleiset asetukset
    preferences: UserPreferences = UserPreferences()
    # Kurssikohtaiset edistymistiedot kurssin ID:llä avainnettuna
    courses: Dict[str, CourseProgress] = {}


# --- 4. KOKEIDEN SISÄLTÖMALLIT (authoring) ---

# Yksi kokeen tehtävälohko editorin DocBlockia vastaavassa muodossa
class ExamItem(BaseModel):
    id: int
    kind: str
    text: Optional[str] = None
    level: Optional[int] = None
    headers: Optional[List[str]] = None
    rows: Optional[List[List[str]]] = None
    items: Optional[List[str]] = None
    options: Optional[List[str]] = None
    answer: Optional[str] = None
    explanation: Optional[str] = None
    variant: Optional[str] = None
    title: Optional[str] = None
    url: Optional[str] = None
    alt: Optional[str] = None
    color: Optional[str] = None
    bg: Optional[str] = None
    font_family: Optional[str] = None
    font_size: Optional[str] = None
    align: Optional[str] = None
    bold: Optional[bool] = None
    italic: Optional[bool] = None
    underline: Optional[bool] = None
    strike: Optional[bool] = None
    indent: Optional[int] = None


# Yksi koeasiakirja (authoring-luonnos ja julkaistu tiedosto)
class ExamDocument(BaseModel):
    exam_id: str
    titles: Dict[str, str]
    default_language: str = "fi"
    items: List[ExamItem]
    status: Optional[str] = None
    doc_bg: Optional[str] = None


# --- 5. AI-GENEROINTIPYYNNÖT (authoring) ---

# Yksi generointipyynnön mukana kulkeva materiaalinäyte
class AiMaterial(BaseModel):
    title: str
    excerpt: str = ""


# AI-generointipyynnön sisältö (kurssioppitunti tai koe)
class AiGenerationRequest(BaseModel):
    kind: str  # "course-lesson" | "exam"
    topic: str = ""
    course_id: Optional[str] = None
    lesson_id: Optional[str] = None
    exam_id: Optional[str] = None
    language: str = "fi"
    materials: List[AiMaterial] = []


# Tallennettu generointipyyntö tiloineen
class AiGenerationRecord(BaseModel):
    id: str
    kind: str
    status: str  # "pending" | "done" | "failed"
    payload: AiGenerationRequest
    generated_by: Optional[str] = None
    course_id: Optional[str] = None
    lesson_id: Optional[str] = None
    exam_id: Optional[str] = None
    error: Optional[str] = None
    created_at: Optional[str] = None