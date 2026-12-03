# Komentorivityökalu, joka siirtää vanhan data/progress.json-tiedoston
# SQLite- tai PostgreSQL-tietokantaan.
#
# Käyttö:
#     python backend/migrate_progress.py
#     python backend/migrate_progress.py --dry-run
#     python backend/migrate_progress.py --storage postgres
#
# Komento validoi tiedoston ennen kirjoittamista. Jos validointi epäonnistuu,
# tietokantaan ei kirjoiteta mitään ja ohjelma palauttaa virhekoodin 1.

# Tuodaan argparse komentoriviparametrien lukemiseen
import argparse

# Tuodaan os ympäristömuuttujien lukemiseen
import os

# Tuodaan sys virhekoodin ja virrastojen käsittelyyn
import sys

# Tuodaan Path tiedostopolkujen käsittelyyn
from pathlib import Path

# Tuodaan tyypitystyökalut
from typing import List, Optional

# Varmistetaan, että backend-kansio löytyy, kun skripti ajetaan suoraan
BACKEND_DIR = Path(__file__).resolve().parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

# Tuodaan tallennuskerroksen osat
from storage import (
    DatabaseProgressRepository,
    ProgressValidationError,
    StorageConfigurationError,
    create_repository,
    load_progress_json,
)

# Projektin juurihakemisto ja oletusdatahakemisto
REPO_ROOT = BACKEND_DIR.parent
DEFAULT_DATA_DIR = os.environ.get(
    "LEARNING_PLATFORM_DATA_DIR", str(REPO_ROOT / "data")
)


# Rakentaa komentoriviparserin ja sen vaihtoehdot.
def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description=(
            "Siirtää vanhan progress.json-tiedoston tietokantaan. "
            "Komento on idempotentti: toinen ajo ei kopioi samoja rivejä uudelleen."
        )
    )
    parser.add_argument(
        "--storage",
        default=os.environ.get("LEARNING_PLATFORM_STORAGE", "sqlite"),
        help="Tallennustapa: sqlite, postgres tai json (oletus: ympäristömuuttuja tai sqlite).",
    )
    parser.add_argument(
        "--data-dir",
        default=DEFAULT_DATA_DIR,
        help="Hakemisto, jossa progress.json ja SQLite-tietokanta sijaitsevat.",
    )
    parser.add_argument(
        "--json-path",
        default=None,
        help="Lähdetiedoston polku. Oletus: <data-dir>/progress.json.",
    )
    parser.add_argument(
        "--database-url",
        default=os.environ.get("LEARNING_PLATFORM_DATABASE_URL"),
        help="PostgreSQL-yhteysosoite. Oletus: ympäristömuuttuja.",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Validoi tiedosto tulostamatta tietokantaan.",
    )
    return parser


# Laskee yhteenvedon validoidusta datasta.
def summarize(data: dict) -> tuple:
    courses = data.get("courses", {})
    lesson_count = sum(
        len(entry.get("completed_lessons", [])) for entry in courses.values()
    )
    return len(courses), lesson_count


# Suorittaa migraation ja palauttaa prosessin virhekoodin.
# Erillinen funktio tekee komentorivistä testattavan ilman aliprosessia.
def run(argv: Optional[List[str]] = None) -> int:
    args = build_parser().parse_args(argv)
    storage_mode = (args.storage or "sqlite").strip().lower()
    data_dir = Path(args.data_dir)
    json_path = Path(args.json_path) if args.json_path else data_dir / "progress.json"

    # Validointi tehdään aina ennen tietokantayhteyden avaamista.
    try:
        data = load_progress_json(json_path)
    except ProgressValidationError as error:
        print(f"VIRHE: {error}", file=sys.stderr)
        return 1

    course_count, lesson_count = summarize(data)

    if args.dry_run:
        print(
            f"Validointi onnistui: {course_count} kurssia, "
            f"{lesson_count} suoritettua oppituntia."
        )
        return 0

    if storage_mode == "json":
        print("Tallennustapa on jo json; migraatiota ei tarvita.")
        return 0

    repository = None
    try:
        # auto_import=False, jotta komento voi itse kertoa, mitä tehtiin.
        repository = create_repository(
            storage_mode,
            data_dir,
            json_path,
            args.database_url,
            auto_import=False,
        )
        if not isinstance(repository, DatabaseProgressRepository):
            print(
                "VIRHE: valittu tallennustapa ei ole tietokanta.",
                file=sys.stderr,
            )
            return 1

        if repository.has_imported_json():
            print("Migraatio on jo suoritettu aiemmin. Tietokantaa ei muutettu.")
            return 0

        if not repository.is_empty():
            print(
                "Huomio: tietokannassa on jo dataa. "
                "Puuttuvat kurssit ja oppitunnit lisätään."
            )

        result = repository.import_from_json(json_path)
        print(
            f"Migraatio valmis: {result['courses']} kurssia, "
            f"{result['lessons']} uutta suoritettua oppituntia."
        )
        print(f"Lähdetiedosto säilytettiin: {json_path}")
        return 0
    except (ProgressValidationError, StorageConfigurationError) as error:
        print(f"VIRHE: {error}", file=sys.stderr)
        return 1
    finally:
        if repository is not None:
            repository.close()


# Suoritetaan komento, kun tiedosto ajetaan suoraan.
if __name__ == "__main__":
    raise SystemExit(run())
