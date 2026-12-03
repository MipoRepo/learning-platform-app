# PostgreSQL-integraatiotestit. Testit ohitetaan, jos ympäristömuuttuja
# LEARNING_PLATFORM_TEST_DATABASE_URL puuttuu. Näin paikallinen kehittäjä voi
# ajaa nopean testisarjan ilman erillistä tietokantapalvelinta.
#
# CI:ssä testit ajetaan postgres:16-palvelucontainerilla. Sama skeema ja samat
# operaatiot testataan sekä SQLitellä että PostgreSQL:llä.

# Tuodaan sys ja Path, jotta backend/-kansio löytyy testejä ajettaessa
import sys
from pathlib import Path

# Lisätään backend/-kansio Pythonin hakupolkuun
BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

# Tuodaan json testidataa varten
import json

# Tuodaan os ympäristömuuttujan lukemiseen
import os

# Tuodaan pytest fixtureja ja ohitusta varten
import pytest

# Tuodaan SQLAlchemyn taulut testitietokannan tyhjentämiseen
from storage import create_repository, metadata

# Luetaan testitietokannan osoite. Jos sitä ei ole, testit ohitetaan.
TEST_DATABASE_URL = os.environ.get("LEARNING_PLATFORM_TEST_DATABASE_URL")

pytestmark = pytest.mark.skipif(
    not TEST_DATABASE_URL,
    reason="LEARNING_PLATFORM_TEST_DATABASE_URL puuttuu",
)


# Apufunktio, joka kirjoittaa kelvollisen progress.json-tiedoston.
def write_progress_json(path: Path, completed_lessons=None) -> None:
    data = {
        "preferences": {"ui_language": "fi", "theme": "light"},
        "courses": {
            "fast-english-b1-c2": {
                "preferred_course_language": "fi",
                "completed_lessons": completed_lessons or [],
                "last_accessed_lesson": None,
            }
        },
    }
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")


# Fixture, joka antaa jokaiselle testille puhtaan PostgreSQL-tietokannan.
# Taulut pudotetaan ja luodaan uudelleen, jotta testit eivät näe toistensa dataa.
@pytest.fixture
def postgres_repository(tmp_path):
    repository = create_repository(
        "postgres",
        tmp_path,
        database_url=TEST_DATABASE_URL,
        auto_import=False,
    )
    try:
        with repository.engine.begin() as connection:
            metadata.drop_all(connection)
            metadata.create_all(connection)
        yield repository
    finally:
        repository.close()


# Testaa, että yhteys toimii ja health raportoi postgres-tallennuksen.
def test_postgres_health(postgres_repository):
    health = postgres_repository.health()
    assert health["storage"] == "postgres"
    assert health["ok"] is True


# Testaa, että yhteysosoite käyttää psycopg-ajuria myös silloin, kun
# ympäristömuuttuja annetaan muodossa postgresql://.
def test_postgres_uses_psycopg_driver(postgres_repository):
    assert postgres_repository.engine.url.drivername == "postgresql+psycopg"


# Testaa merkinnän, toiston ja poiston samalla tavalla kuin SQLitellä.
def test_postgres_mark_and_unmark(postgres_repository):
    marked = postgres_repository.mark_completed("fast-english-b1-c2", "01-01")
    assert marked["completed_lessons"] == ["01-01"]
    assert marked["last_accessed_lesson"] == "01-01"

    marked_again = postgres_repository.mark_completed(
        "fast-english-b1-c2", "01-01"
    )
    assert marked_again["completed_lessons"] == ["01-01"]

    unmarked = postgres_repository.unmark_completed(
        "fast-english-b1-c2", "01-01"
    )
    assert unmarked["completed_lessons"] == []

    stored = postgres_repository.get_course_progress("fast-english-b1-c2")
    assert stored["completed_lessons"] == []


# Testaa, että tuntematon kurssi saa oletusarvot myös PostgreSQL:ssä.
def test_postgres_unknown_course_returns_defaults(postgres_repository):
    progress = postgres_repository.get_course_progress("olematon-kurssi", "en")
    assert progress["preferred_course_language"] == "en"
    assert progress["completed_lessons"] == []
    assert progress["last_accessed_lesson"] is None


# Testaa, että JSON-migraatio toimii PostgreSQL:ään ja kirjaa metatiedon.
def test_postgres_import_from_json(postgres_repository, tmp_path):
    json_path = tmp_path / "progress.json"
    write_progress_json(json_path, completed_lessons=["01-01", "01-02"])

    result = postgres_repository.import_from_json(json_path)

    assert result == {"courses": 1, "lessons": 2}
    progress = postgres_repository.get_course_progress("fast-english-b1-c2")
    assert sorted(progress["completed_lessons"]) == ["01-01", "01-02"]
    assert postgres_repository.get_preferences()["ui_language"] == "fi"
    assert postgres_repository.has_imported_json() is True


# Testaa, että toinen migraatio ei kopioi samoja rivejä uudelleen.
def test_postgres_import_is_idempotent(postgres_repository, tmp_path):
    json_path = tmp_path / "progress.json"
    write_progress_json(json_path, completed_lessons=["01-01", "01-02"])

    first = postgres_repository.import_from_json(json_path)
    second = postgres_repository.import_from_json(json_path)

    assert first["lessons"] == 2
    assert second["lessons"] == 0
    progress = postgres_repository.get_course_progress("fast-english-b1-c2")
    assert sorted(progress["completed_lessons"]) == ["01-01", "01-02"]


# Testaa käyttöliittymän asetusten tallennuksen ja päivityksen.
def test_postgres_preferences_roundtrip(postgres_repository):
    assert postgres_repository.get_preferences() == {
        "ui_language": "fi",
        "theme": "light",
    }

    postgres_repository.update_preferences("en", "dark")
    assert postgres_repository.get_preferences() == {
        "ui_language": "en",
        "theme": "dark",
    }

    postgres_repository.update_preferences("fi", "light")
    assert postgres_repository.get_preferences() == {
        "ui_language": "fi",
        "theme": "light",
    }


# Testaa, että is_empty vaihtuu datan myötä.
def test_postgres_is_empty_transitions(postgres_repository):
    assert postgres_repository.is_empty() is True

    postgres_repository.mark_completed("fast-english-b1-c2", "01-01")

    assert postgres_repository.is_empty() is False
