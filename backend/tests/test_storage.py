# Testit tallennuskerrokselle. Testit käyttävät aina väliaikaista hakemistoa,
# joten oikea data/progress.json tai data/progress.db ei muutu.

# Tuodaan sys ja Path, jotta backend/-kansio löytyy testejä ajettaessa
import sys
from pathlib import Path

# Lisätään backend/-kansio Pythonin hakupolkuun
BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

# Tuodaan json testidataa varten
import json

# Tuodaan pytest virhetestien kirjoittamiseen
import pytest

# Tuodaan testattavat tallennusluokat ja tehdasfunktio
from storage import (
    StorageConfigurationError,
    create_repository,
)


# Apufunktio, joka kirjoittaa väliaikaisen progress.json-tiedoston.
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


# Testaa, että SQLite-tallennus lukee olemassa olevan JSON-datan ensimmäisellä käynnistyksellä.
def test_sqlite_imports_existing_json(tmp_path):
    json_path = tmp_path / "progress.json"
    write_progress_json(json_path, completed_lessons=["01-01"])

    repository = create_repository("sqlite", tmp_path, json_path)
    try:
        progress = repository.get_course_progress("fast-english-b1-c2")
        assert progress["completed_lessons"] == ["01-01"]
        assert progress["preferred_course_language"] == "fi"
        assert repository.get_preferences()["ui_language"] == "fi"
    finally:
        repository.close()


# Testaa, että migraatio on idempotentti eikä lisää samoja oppitunteja kahdesti.
def test_sqlite_import_is_idempotent(tmp_path):
    json_path = tmp_path / "progress.json"
    write_progress_json(json_path, completed_lessons=["01-01", "01-02"])

    repository = create_repository("sqlite", tmp_path, json_path)
    try:
        repository.import_from_json(json_path)
        repository.import_from_json(json_path)
        progress = repository.get_course_progress("fast-english-b1-c2")
        assert sorted(progress["completed_lessons"]) == ["01-01", "01-02"]
    finally:
        repository.close()


# Testaa, että merkintä ja poisto säilyvät tietokannassa.
def test_sqlite_mark_and_unmark(tmp_path):
    repository = create_repository("sqlite", tmp_path)
    try:
        marked = repository.mark_completed("fast-english-b1-c2", "01-01")
        assert marked["completed_lessons"] == ["01-01"]
        assert marked["last_accessed_lesson"] == "01-01"

        unmarked = repository.unmark_completed("fast-english-b1-c2", "01-01")
        assert unmarked["completed_lessons"] == []

        stored = repository.get_course_progress("fast-english-b1-c2")
        assert stored["completed_lessons"] == []
    finally:
        repository.close()


# Testaa, että tuntematon kurssi saa oletusarvot eikä kaada sovellusta.
def test_unknown_course_returns_defaults(tmp_path):
    repository = create_repository("sqlite", tmp_path)
    try:
        progress = repository.get_course_progress("olematon-kurssi", "en")
        assert progress["preferred_course_language"] == "en"
        assert progress["completed_lessons"] == []
        assert progress["last_accessed_lesson"] is None
    finally:
        repository.close()


# Testaa, että JSON-varatie toimii ilman tietokantaa.
def test_json_repository_is_still_available(tmp_path):
    json_path = tmp_path / "progress.json"
    repository = create_repository("json", tmp_path, json_path)
    try:
        repository.mark_completed("fast-english-b1-c2", "01-01")
        stored = repository.get_course_progress("fast-english-b1-c2")
        assert stored["completed_lessons"] == ["01-01"]
        assert json_path.exists()
    finally:
        repository.close()


# Testaa, että tuntematon tallennustapa antaa selkeän virheen.
def test_unknown_storage_mode_raises_error(tmp_path):
    with pytest.raises(StorageConfigurationError):
        create_repository("tuntematon", tmp_path)


# Testaa, että postgres-tila vaatii yhteysosoitteen.
def test_postgres_requires_database_url(tmp_path):
    with pytest.raises(StorageConfigurationError):
        create_repository("postgres", tmp_path)
