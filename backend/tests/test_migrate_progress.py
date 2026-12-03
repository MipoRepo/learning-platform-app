# Testit migraatiokomennolle. Testit käyttävät väliaikaista hakemistoa,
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

# Tuodaan migraatiokomento testattavaksi ilman aliprosessia
import migrate_progress

# Tuodaan tallennuskerros tietokannan tarkistamiseen
from storage import create_repository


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


# Lukee migraation jälkeen tietokannan sisällön erillisellä yhteydellä.
def read_lessons(data_dir: Path):
    repository = create_repository("sqlite", data_dir, auto_import=False)
    try:
        return repository.get_course_progress("fast-english-b1-c2")[
            "completed_lessons"
        ]
    finally:
        repository.close()


# Testaa, että komento siirtää JSON-datan SQLite-tietokantaan.
def test_migrate_progress_imports_json(tmp_path, capsys):
    json_path = tmp_path / "progress.json"
    write_progress_json(json_path, completed_lessons=["01-01", "01-02"])

    exit_code = migrate_progress.run(
        ["--storage", "sqlite", "--data-dir", str(tmp_path)]
    )

    assert exit_code == 0
    output = capsys.readouterr().out
    assert "Migraatio valmis" in output
    assert sorted(read_lessons(tmp_path)) == ["01-01", "01-02"]


# Testaa, että toinen ajo ei kopioi samoja rivejä uudelleen.
def test_migrate_progress_is_idempotent(tmp_path, capsys):
    json_path = tmp_path / "progress.json"
    write_progress_json(json_path, completed_lessons=["01-01"])

    first = migrate_progress.run(
        ["--storage", "sqlite", "--data-dir", str(tmp_path)]
    )
    second = migrate_progress.run(
        ["--storage", "sqlite", "--data-dir", str(tmp_path)]
    )

    assert first == 0
    assert second == 0
    assert "jo suoritettu" in capsys.readouterr().out
    assert read_lessons(tmp_path) == ["01-01"]


# Testaa, että rikkinäinen JSON palauttaa virhekoodin eikä luo tietokantaa.
def test_migrate_progress_rejects_invalid_json(tmp_path, capsys):
    json_path = tmp_path / "progress.json"
    json_path.write_text("{ rikki", encoding="utf-8")

    exit_code = migrate_progress.run(
        ["--storage", "sqlite", "--data-dir", str(tmp_path)]
    )

    assert exit_code == 1
    assert "VIRHE" in capsys.readouterr().err
    assert not (tmp_path / "progress.db").exists()


# Testaa, että puuttuva lähdetiedosto palauttaa virhekoodin.
def test_migrate_progress_rejects_missing_file(tmp_path, capsys):
    exit_code = migrate_progress.run(
        ["--storage", "sqlite", "--data-dir", str(tmp_path)]
    )

    assert exit_code == 1
    assert "ei löytynyt" in capsys.readouterr().err


# Testaa, että --dry-run validoi tiedoston muttei luo tietokantaa.
def test_migrate_progress_dry_run_does_not_create_database(tmp_path, capsys):
    json_path = tmp_path / "progress.json"
    write_progress_json(json_path, completed_lessons=["01-01"])

    exit_code = migrate_progress.run(
        ["--storage", "sqlite", "--data-dir", str(tmp_path), "--dry-run"]
    )

    assert exit_code == 0
    assert "Validointi onnistui" in capsys.readouterr().out
    assert not (tmp_path / "progress.db").exists()


# Testaa, että json-tallennustavalla komento on turvallinen no-op.
def test_migrate_progress_json_mode_is_noop(tmp_path, capsys):
    json_path = tmp_path / "progress.json"
    write_progress_json(json_path, completed_lessons=["01-01"])

    exit_code = migrate_progress.run(
        ["--storage", "json", "--data-dir", str(tmp_path)]
    )

    assert exit_code == 0
    assert "ei tarvita" in capsys.readouterr().out
    assert not (tmp_path / "progress.db").exists()
