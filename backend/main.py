# Tuodaan Pythonin sisäänrakennettu json-kirjasto JSON-tiedostojen lukemiseen ja kirjoittamiseen
import json

# Tuodaan os-moduuli ympäristömuuttujien lukemiseen
import os

# Tuodaan Path-työkalu, jolla tiedostopolut toimivat siististi kaikissa käyttöjärjestelmissä
from pathlib import Path

# Tuodaan tyypitystyökalut listojen, sanakirjojen ja valinnaisten arvojen määrittelyyn
from typing import Dict, List, Optional

# Tuodaan FastAPI-pääluokka, HTTPException ja Query-kyselyparametri
from fastapi import FastAPI, HTTPException, Query

# Tuodaan CORS-väliohjelmisto, jotta selain (http://localhost:3000) saa ottaa yhteyttä palvelimeen
from fastapi.middleware.cors import CORSMiddleware

# Tuodaan omat Pydantic-tietomallit tiedostosta schemas.py
from schemas import CourseManifest, CourseProgress, LessonDetail

# Tuodaan tallennuskerros, joka voi käyttää SQLiteä, PostgreSQL:ää tai JSONia
from storage import ProgressRepository, create_repository

# Sisällöntuotannon (authoring) reitit: drafts, julkaisu, AI-pyynnöt
from authoring_api import router as authoring_router

# Luodaan FastAPI-sovellus ja annetaan sille nimi, kuvaus ja versio /docs-sivua varten
app = FastAPI(
    title="Learning Platform API",
    description="Modulaarisen oppimisalustan REST API -rajapinta",
    version="0.2.0",
)

# Kytketään authoring-reitit (kurssien/kokeiden luonnokset, julkaisu, AI-pyynnöt)
app.include_router(authoring_router)

# Luetaan sallitut CORS-origin-osoitteet ympäristömuuttujasta. Oletusarvo pitää
# paikallisen kehityksen ennallaan, ja pilvijulkaisussa arvoksi voi antaa
# esimerkiksi frontendin julkisen osoitteen. Arvo on pilkulla erotettu lista.
DEFAULT_CORS_ORIGINS = "http://localhost:3000,http://localhost:8000"


# Apufunktio, joka muuttaa pilkulla erotetun merkkijonon siistiksi listaksi.
# Tyhjät välilyönnit ja tyhjät osat poistetaan, jotta ympäristömuuttujan
# muotoiluvirheet eivät riko sovelluksen käynnistystä.
def parse_cors_origins(value: str) -> List[str]:
    return [origin.strip() for origin in value.split(",") if origin.strip()]


# Luetaan CORS-origin-osoitteet kerran sovelluksen käynnistyessä
CORS_ORIGINS = parse_cors_origins(
    os.environ.get("LEARNING_PLATFORM_CORS_ORIGINS", DEFAULT_CORS_ORIGINS)
)

# Sallitaan HTTP-pyynnöt paikallisista kehitysympäristöistä tai ympäristömuuttujassa
# määritellyistä osoitteista
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Määritellään projektin juurikansio suhteessa tähän main.py-tiedostoon (backend/ -> juuri)
BASE_DIR = Path(__file__).resolve().parent.parent

# Määritellään polut kurssipakettien kansioon ja tallennetun edistymisen tiedostoon
CONTENT_DIR = BASE_DIR / "content-modules"
# Datahakemisto voidaan ohittaa ympäristömuuttujalla esimerkiksi E2E-testeissä.
# Oletusarvo säilyttää normaalin kehityskäytön ennallaan.
DATA_DIR = Path(
    os.environ.get("LEARNING_PLATFORM_DATA_DIR", str(BASE_DIR / "data"))
)
PROGRESS_FILE = DATA_DIR / "progress.json"
DB_FILE = DATA_DIR / "progress.db"

# Tallennustapa valitaan ympäristömuuttujalla. Oletus on SQLite.
STORAGE_MODE = os.environ.get("LEARNING_PLATFORM_STORAGE", "sqlite")
DATABASE_URL = os.environ.get("LEARNING_PLATFORM_DATABASE_URL")

# Tallennusolio luodaan vasta ensimmäisellä pyynnöllä, jotta testit voivat
# vaihtaa datahakemiston ennen yhteyden avaamista.
_progress_repository: Optional[ProgressRepository] = None


# Palauttaa käytössä olevan tallennuksen ja luo sen tarvittaessa.
def get_progress_repository() -> ProgressRepository:
    global _progress_repository
    if _progress_repository is None:
        _progress_repository = create_repository(
            STORAGE_MODE, DATA_DIR, PROGRESS_FILE, DATABASE_URL
        )
    return _progress_repository


# Sulkee tallennuksen ja nollaa sen. Testit ja migraatiotyökalu käyttävät tätä.
def reset_progress_repository() -> None:
    global _progress_repository
    if _progress_repository is not None:
        _progress_repository.close()
    _progress_repository = None


# Apufunktio, joka lukee JSON-tiedoston levyltä ja palauttaa 404-virheen, jos sitä ei löydy
def read_json_file(file_path: Path, not_found_message: str) -> dict:
    # Tarkistetaan, että tiedosto on olemassa ennen lukemista
    if not file_path.exists():
        raise HTTPException(status_code=404, detail=not_found_message)
    # Avataan tiedosto UTF-8-merkistöllä, jotta ääkköset (ä, ö) toimivat oikein
    with open(file_path, "r", encoding="utf-8") as file:
        return json.load(file)


# Apufunktio, joka etsii oppituntiviitteen kurssin moduuleista tunnisteen perusteella
def find_lesson_reference(course_data: dict, lesson_id: str) -> Optional[dict]:
    # Käydään läpi kaikki moduulit ja niiden oppitunnit
    for module in course_data.get("modules", []):
        for lesson in module.get("lessons", []):
            # Palautetaan heti, kun tunniste täsmää
            if lesson.get("lesson_id") == lesson_id:
                return lesson
    # Palautetaan None, jos oppituntia ei löytynyt
    return None


# Apufunktio, joka laskee kurssin kaikkien oppituntien yhteismäärän
def count_course_lessons(course_data: dict) -> int:
    total = 0
    # Käydään läpi kaikki kurssin moduulit ja lasketaan niiden oppitunnit
    for module in course_data.get("modules", []):
        total += len(module.get("lessons", []))
    return total


# Apufunktio, joka laskee suoritusprosentin turvallisesti ilman nollalla jakoa
def calculate_completion_percentage(completed_count: int, total_count: int) -> float:
    # Jos oppitunteja on 0, palautetaan suoraan 0.0
    if total_count <= 0:
        return 0.0
    # Lasketaan prosenttiosuus yhden desimaalin tarkkuudella
    return round((completed_count / total_count) * 100, 1)


# Tarkistaa, että taustapalvelin on käynnissä ja löytää kurssikansion
@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "message": "FastAPI-taustapalvelin toimii!",
        "content_dir_exists": CONTENT_DIR.exists(),
        "storage": STORAGE_MODE,
    }


# Lukee kaikki content-modules/-kansiosta löytyvät kurssit ja tarkistaa ne Pydanticilla
@app.get("/api/courses", response_model=List[CourseManifest])
def get_all_courses():
    # Jos kurssikansiota ei löydy levyltä, palautetaan selkeä 404-virhe
    if not CONTENT_DIR.exists():
        raise HTTPException(
            status_code=404,
            detail="Kurssikansiota (content-modules) ei löytynyt.",
        )

    courses: List[CourseManifest] = []

    # Käydään läpi kaikki alikansiot content-modules/-kansiossa aakkosjärjestyksessä
    for course_folder in sorted(CONTENT_DIR.iterdir()):
        manifest_path = course_folder / "course.json"
        if course_folder.is_dir() and manifest_path.exists():
            raw_data = read_json_file(
                manifest_path,
                f"Kurssin '{course_folder.name}' course.json-tiedostoa ei löytynyt.",
            )
            # Pydantic tarkistaa JSON-datan rakenteen ja muuntaa sen CourseManifest-objektiksi
            validated_course = CourseManifest(**raw_data)
            courses.append(validated_course)

    return courses


# Hakee yksittäisen kurssin tiedot tunnisteen perusteella
@app.get("/api/courses/{course_id}", response_model=CourseManifest)
def get_course(course_id: str):
    manifest_path = CONTENT_DIR / course_id / "course.json"
    raw_data = read_json_file(
        manifest_path,
        f"Kurssia '{course_id}' ei löytynyt.",
    )
    return CourseManifest(**raw_data)


# Hakee yksittäisen oppitunnin sisällön kielivalinnalla (?lang=fi/en)
@app.get("/api/courses/{course_id}/lessons/{lesson_id}", response_model=LessonDetail)
def get_lesson(
    course_id: str,
    lesson_id: str,
    lang: Optional[str] = Query(default=None, description="Opetuskieli, esim. 'fi' tai 'en'"),
):
    # Haetaan ensin kurssin perustiedot course.json-tiedostosta
    manifest_path = CONTENT_DIR / course_id / "course.json"
    course_data = read_json_file(
        manifest_path,
        f"Kurssia '{course_id}' ei löytynyt.",
    )

    # Valitaan pyydetty kieli tai kurssin oletuskieli
    selected_lang = lang or course_data.get("default_language", "fi")

    # Etsitään oppitunti kurssin moduuleista apufunktion avulla
    found_lesson = find_lesson_reference(course_data, lesson_id)

    # Jos oppituntia ei löydy kurssista, palautetaan 404 Not Found
    if not found_lesson:
        raise HTTPException(
            status_code=404,
            detail=f"Oppituntia '{lesson_id}' ei löytynyt kurssista '{course_id}'.",
        )

    # Haetaan oppitunnin kielikohtainen tiedostopolku
    lesson_files: Dict[str, str] = found_lesson.get("files", {})
    relative_file = lesson_files.get(selected_lang)

    # Jos pyydetylle kielelle ei ole tiedostoa, palautetaan 404 Not Found
    if not relative_file:
        raise HTTPException(
            status_code=404,
            detail=f"Oppitunnille '{lesson_id}' ei ole sisältöä kielellä '{selected_lang}'.",
        )

    # Luetaan oppitunnin JSON-tiedosto ja validoidaan se LessonDetail-mallilla
    lesson_path = CONTENT_DIR / course_id / relative_file
    lesson_data = read_json_file(
        lesson_path,
        f"Oppituntitiedostoa '{relative_file}' ei löytynyt.",
    )
    return LessonDetail(**lesson_data)


# Hakee opiskelijan edistymisen tietylle kurssille
@app.get("/api/progress/{course_id}", response_model=CourseProgress)
def get_course_progress(course_id: str):
    manifest_path = CONTENT_DIR / course_id / "course.json"
    course_data = read_json_file(
        manifest_path,
        f"Kurssia '{course_id}' ei löytynyt.",
    )
    total_lessons = count_course_lessons(course_data)

    progress_store = get_progress_repository()
    course_entry = progress_store.get_course_progress(
        course_id, course_data.get("default_language", "fi")
    )
    completed = course_entry.get("completed_lessons", [])

    return CourseProgress(
        preferred_course_language=course_entry.get(
            "preferred_course_language", course_data.get("default_language", "fi")
        ),
        completed_lessons=completed,
        in_progress_lessons=course_entry.get("in_progress_lessons", []),
        last_accessed_lesson=course_entry.get("last_accessed_lesson"),
        completion_percentage=calculate_completion_percentage(len(completed), total_lessons),
    )


# Merkitsee oppitunnin suoritetuksi ja tallentaa muutoksen progress.json-tiedostoon
@app.post("/api/progress/{course_id}/{lesson_id}", response_model=CourseProgress)
def mark_lesson_completed(course_id: str, lesson_id: str):
    manifest_path = CONTENT_DIR / course_id / "course.json"
    course_data = read_json_file(
        manifest_path,
        f"Kurssia '{course_id}' ei löytynyt.",
    )

    # Varmistetaan, että oppitunti on olemassa kurssissa ennen edistymisen tallentamista
    if find_lesson_reference(course_data, lesson_id) is None:
        raise HTTPException(
            status_code=404,
            detail=f"Oppituntia '{lesson_id}' ei löytynyt kurssista '{course_id}'.",
        )

    total_lessons = count_course_lessons(course_data)

    progress_store = get_progress_repository()
    course_entry = progress_store.mark_completed(
        course_id, lesson_id, course_data.get("default_language", "fi")
    )

    completed = course_entry["completed_lessons"]
    return CourseProgress(
        preferred_course_language=course_entry.get(
            "preferred_course_language", course_data.get("default_language", "fi")
        ),
        completed_lessons=completed,
        in_progress_lessons=course_entry.get("in_progress_lessons", []),
        last_accessed_lesson=course_entry.get("last_accessed_lesson"),
        completion_percentage=calculate_completion_percentage(len(completed), total_lessons),
    )


# Merkitsee oppitunnin kesken (aloitetuksi, ei vielä suoritetuksi)
@app.post("/api/progress/{course_id}/{lesson_id}/in-progress", response_model=CourseProgress)
def mark_lesson_in_progress(course_id: str, lesson_id: str):
    manifest_path = CONTENT_DIR / course_id / "course.json"
    course_data = read_json_file(
        manifest_path,
        f"Kurssia '{course_id}' ei löytynyt.",
    )

    # Varmistetaan, että oppitunti on olemassa kurssissa ennen merkintää
    if find_lesson_reference(course_data, lesson_id) is None:
        raise HTTPException(
            status_code=404,
            detail=f"Oppituntia '{lesson_id}' ei löytynyt kurssista '{course_id}'.",
        )

    total_lessons = count_course_lessons(course_data)

    progress_store = get_progress_repository()
    course_entry = progress_store.mark_in_progress(
        course_id, lesson_id, course_data.get("default_language", "fi")
    )

    completed = course_entry.get("completed_lessons", [])
    return CourseProgress(
        preferred_course_language=course_entry.get(
            "preferred_course_language", course_data.get("default_language", "fi")
        ),
        completed_lessons=completed,
        in_progress_lessons=course_entry.get("in_progress_lessons", []),
        last_accessed_lesson=course_entry.get("last_accessed_lesson"),
        completion_percentage=calculate_completion_percentage(len(completed), total_lessons),
    )


# Poistaa oppitunnin kesken-merkinnän
@app.delete("/api/progress/{course_id}/{lesson_id}/in-progress", response_model=CourseProgress)
def unmark_lesson_in_progress(course_id: str, lesson_id: str):
    manifest_path = CONTENT_DIR / course_id / "course.json"
    course_data = read_json_file(
        manifest_path,
        f"Kurssia '{course_id}' ei löytynyt.",
    )

    # Varmistetaan, että oppitunti on olemassa kurssissa ennen poistoa
    if find_lesson_reference(course_data, lesson_id) is None:
        raise HTTPException(
            status_code=404,
            detail=f"Oppituntia '{lesson_id}' ei löytynyt kurssista '{course_id}'.",
        )

    total_lessons = count_course_lessons(course_data)

    progress_store = get_progress_repository()
    course_entry = progress_store.unmark_in_progress(
        course_id, lesson_id, course_data.get("default_language", "fi")
    )

    completed = course_entry.get("completed_lessons", [])
    return CourseProgress(
        preferred_course_language=course_entry.get(
            "preferred_course_language", course_data.get("default_language", "fi")
        ),
        completed_lessons=completed,
        in_progress_lessons=course_entry.get("in_progress_lessons", []),
        last_accessed_lesson=course_entry.get("last_accessed_lesson"),
        completion_percentage=calculate_completion_percentage(len(completed), total_lessons),
    )


# Poistaa oppitunnin suoritusmerkinnän ja tallentaa päivitetyn tilan progress.json-tiedostoon
@app.delete("/api/progress/{course_id}/{lesson_id}", response_model=CourseProgress)
def unmark_lesson_completed(course_id: str, lesson_id: str):
    manifest_path = CONTENT_DIR / course_id / "course.json"
    course_data = read_json_file(
        manifest_path,
        f"Kurssia '{course_id}' ei löytynyt.",
    )

    # Varmistetaan, että oppitunti on olemassa kurssissa ennen poistoa
    if find_lesson_reference(course_data, lesson_id) is None:
        raise HTTPException(
            status_code=404,
            detail=f"Oppituntia '{lesson_id}' ei löytynyt kurssista '{course_id}'.",
        )

    total_lessons = count_course_lessons(course_data)

    progress_store = get_progress_repository()
    course_entry = progress_store.unmark_completed(
        course_id, lesson_id, course_data.get("default_language", "fi")
    )

    completed = course_entry["completed_lessons"]
    return CourseProgress(
        preferred_course_language=course_entry.get(
            "preferred_course_language", course_data.get("default_language", "fi")
        ),
        completed_lessons=completed,
        in_progress_lessons=course_entry.get("in_progress_lessons", []),
        last_accessed_lesson=course_entry.get("last_accessed_lesson"),
        completion_percentage=calculate_completion_percentage(len(completed), total_lessons),
    )