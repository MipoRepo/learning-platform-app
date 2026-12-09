# Tallennuskerros erottaa rajapintalogiikan siitä, mihin edistyminen tallennetaan.
# Tässä tiedostossa on kolme toteutusta:
# 1. SQLite paikalliseen kehitykseen ja testeihin.
# 2. PostgreSQL pilvijulkaisuun.
# 3. JSON varatienä vanhaan tallennukseen palaamiseen.
#
# Reitit käyttävät vain ProgressRepository-rajapintaa, joten tallennustavan
# vaihtaminen ei vaadi muutoksia main.py-tiedoston reitteihin.

# Tuodaan abc-työkalut rajapinnan määrittelemiseen
from abc import ABC, abstractmethod

# Tuodaan json vanhan progress.json-tiedoston lukemiseen ja kirjoittamiseen
import json

# Tuodaan os tiedoston atomiseen korvaamiseen ja ympäristömuuttujien lukemiseen
import os

# Tuodaan datetime ja timezone UTC-aikaleimojen kirjoittamiseen
from datetime import datetime, timezone

# Tuodaan Path tiedostopolkujen käsittelyyn
from pathlib import Path

# Tuodaan tyypitystyökalut
from typing import Any, Dict, Optional

# Tuodaan Pydanticin validointivirhe, jotta JSON voidaan tarkistaa ennen migraatiota
from pydantic import ValidationError

# Tuodaan SQLAlchemyn ydinosat tietokantayhteyteen ja kyselyihin
from sqlalchemy import (
    Column,
    ForeignKey,
    Integer,
    MetaData,
    String,
    Table,
    create_engine,
    event,
    func,
    select,
)

# Tuodaan IntegrityError virheiden käsittelyyn
from sqlalchemy.exc import IntegrityError

# Tuodaan edistymistiedoston Pydantic-malli
from schemas import ProgressData


# Määritellään tietokannan taulut yhdessä paikassa, jotta SQLite ja PostgreSQL
# käyttävät varmasti samaa skeemaa.
metadata = MetaData()

# Käyttöliittymän yleiset asetukset. Taulussa on tasan yksi rivi (id = 1).
preferences_table = Table(
    "preferences",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("ui_language", String(8), nullable=False),
    Column("theme", String(16), nullable=False),
)

# Kurssikohtainen edistyminen ja viimeksi käsitelty oppitunti.
courses_table = Table(
    "courses",
    metadata,
    Column("course_id", String(128), primary_key=True),
    Column("preferred_course_language", String(8), nullable=False),
    Column("last_accessed_lesson", String(128), nullable=True),
)

# Suoritetut oppitunnit. Yhdistetty pääavain estää duplikaatit.
completed_lessons_table = Table(
    "completed_lessons",
    metadata,
    Column(
        "course_id",
        String(128),
        ForeignKey("courses.course_id", ondelete="CASCADE"),
        primary_key=True,
    ),
    Column("lesson_id", String(128), primary_key=True),
    Column("completed_at", String(32), nullable=False),
)

# Kesken olevat oppitunnit. Yhdistetty pääavain estää duplikaatit.
in_progress_lessons_table = Table(
    "in_progress_lessons",
    metadata,
    Column(
        "course_id",
        String(128),
        ForeignKey("courses.course_id", ondelete="CASCADE"),
        primary_key=True,
    ),
    Column("lesson_id", String(128), primary_key=True),
    Column("started_at", String(32), nullable=False),
)

# Sisäinen kirjanpito siitä, onko JSON-migraatio jo tehty.
storage_meta_table = Table(
    "storage_meta",
    metadata,
    Column("key", String(64), primary_key=True),
    Column("value", String(255), nullable=False),
)


# Virhe, joka syntyy, jos tallennustapa on tuntematon tai sen asetus puuttuu.
class StorageConfigurationError(ValueError):
    pass


# Virhe, joka syntyy, jos vanha edistymistiedosto on rikki tai väärän muotoinen.
class ProgressValidationError(ValueError):
    pass


# Lukee ja validoi progress.json-tiedoston Pydantic-mallilla ennen migraatiota.
# Näin puolikas tai väärän muotoinen tiedosto ei päädy tietokantaan asti.
def load_progress_json(json_path: Path) -> Dict[str, Any]:
    path = Path(json_path)
    if not path.exists():
        raise ProgressValidationError(
            f"Edistymistiedostoa '{path}' ei löytynyt."
        )
    try:
        raw = json.loads(path.read_text(encoding="utf-8-sig"))
    except UnicodeDecodeError as error:
        raise ProgressValidationError(
            f"Edistymistiedosto '{path}' ei ole kelvollista UTF-8-tekstiä."
        ) from error
    except json.JSONDecodeError as error:
        raise ProgressValidationError(
            f"Edistymistiedosto '{path}' ei ole kelvollista JSONia: "
            f"{error.msg} (rivi {error.lineno})."
        ) from error
    try:
        validated = ProgressData.model_validate(raw)
    except ValidationError as error:
        raise ProgressValidationError(
            f"Edistymistiedoston '{path}' rakenne ei vastaa skeemaa: {error}"
        ) from error
    return validated.model_dump()


# Rajapinta, jonka jokainen tallennustoteutus toteuttaa.
class ProgressRepository(ABC):
    # Palauttaa käyttöliittymän asetukset.
    @abstractmethod
    def get_preferences(self) -> Dict[str, str]:
        raise NotImplementedError

    # Tallentaa käyttöliittymän asetukset.
    @abstractmethod
    def update_preferences(self, ui_language: str, theme: str) -> None:
        raise NotImplementedError

    # Palauttaa yhden kurssin edistymisen.
    @abstractmethod
    def get_course_progress(
        self, course_id: str, default_language: str = "fi"
    ) -> Dict[str, Any]:
        raise NotImplementedError

    # Merkitsee oppitunnin suoritetuksi.
    @abstractmethod
    def mark_completed(
        self, course_id: str, lesson_id: str, default_language: str = "fi"
    ) -> Dict[str, Any]:
        raise NotImplementedError

    # Poistaa oppitunnin suoritusmerkinnän.
    @abstractmethod
    def unmark_completed(
        self, course_id: str, lesson_id: str, default_language: str = "fi"
    ) -> Dict[str, Any]:
        raise NotImplementedError

    # Merkitsee oppitunnin kesken (aloitetuksi).
    @abstractmethod
    def mark_in_progress(
        self, course_id: str, lesson_id: str, default_language: str = "fi"
    ) -> Dict[str, Any]:
        raise NotImplementedError

    # Poistaa oppitunnin kesken-merkinnän.
    @abstractmethod
    def unmark_in_progress(
        self, course_id: str, lesson_id: str, default_language: str = "fi"
    ) -> Dict[str, Any]:
        raise NotImplementedError

    # Siirtää vanhan JSON-tiedoston sisällön tähän tallennukseen.
    @abstractmethod
    def import_from_json(self, json_path: Path) -> Dict[str, int]:
        raise NotImplementedError

    # Kertoo tallennuksen tilan health-reittiä varten.
    @abstractmethod
    def health(self) -> Dict[str, Any]:
        raise NotImplementedError

    # Vapauttaa mahdolliset tietokantayhteydet.
    def close(self) -> None:
        return None


# Apufunktio, joka muodostaa tyhjän kurssiedistymisen oletusarvot.
def _default_course_progress(default_language: str) -> Dict[str, Any]:
    return {
        "preferred_course_language": default_language,
        "completed_lessons": [],
        "in_progress_lessons": [],
        "last_accessed_lesson": None,
    }


# JSON-toteutus säilyttää vanhan tiedostorakenteen ja toimii varatienä.
class JsonProgressRepository(ProgressRepository):
    def __init__(self, json_path: Path):
        self.json_path = Path(json_path)

    # Lukee JSON-tiedoston tai palauttaa oletusrakenteen, jos tiedostoa ei ole.
    def _read(self) -> Dict[str, Any]:
        if not self.json_path.exists():
            return {
                "preferences": {"ui_language": "fi", "theme": "light"},
                "courses": {},
            }
        with open(self.json_path, "r", encoding="utf-8-sig") as file:
            data = json.load(file)
        data.setdefault("preferences", {"ui_language": "fi", "theme": "light"})
        data.setdefault("courses", {})
        return data

    # Kirjoittaa tiedoston ensin väliaikaiseen tiedostoon ja vasta sitten
    # varsinaiseen polkuun. Näin keskeytynyt kirjoitus ei riko JSON-tiedostoa.
    def _write(self, data: Dict[str, Any]) -> None:
        self.json_path.parent.mkdir(parents=True, exist_ok=True)
        temp_path = self.json_path.with_suffix(self.json_path.suffix + ".tmp")
        with open(temp_path, "w", encoding="utf-8") as file:
            json.dump(data, file, ensure_ascii=False, indent=2)
        os.replace(temp_path, self.json_path)

    def get_preferences(self) -> Dict[str, str]:
        data = self._read()
        preferences = data.get("preferences", {})
        return {
            "ui_language": preferences.get("ui_language", "fi"),
            "theme": preferences.get("theme", "light"),
        }

    def update_preferences(self, ui_language: str, theme: str) -> None:
        data = self._read()
        data["preferences"] = {"ui_language": ui_language, "theme": theme}
        self._write(data)

    def get_course_progress(
        self, course_id: str, default_language: str = "fi"
    ) -> Dict[str, Any]:
        data = self._read()
        entry = data["courses"].get(course_id)
        if entry is None:
            return _default_course_progress(default_language)
        return {
            "preferred_course_language": entry.get(
                "preferred_course_language", default_language
            ),
            "completed_lessons": list(entry.get("completed_lessons", [])),
            "in_progress_lessons": list(entry.get("in_progress_lessons", [])),
            "last_accessed_lesson": entry.get("last_accessed_lesson"),
        }

    def mark_completed(
        self, course_id: str, lesson_id: str, default_language: str = "fi"
    ) -> Dict[str, Any]:
        data = self._read()
        entry = data["courses"].setdefault(
            course_id, _default_course_progress(default_language)
        )
        if lesson_id not in entry["completed_lessons"]:
            entry["completed_lessons"].append(lesson_id)
        # Suoritus poistaa kesken-merkinnän samasta oppitunnista.
        entry["in_progress_lessons"] = [
            lid
            for lid in entry.get("in_progress_lessons", [])
            if lid != lesson_id
        ]
        entry["last_accessed_lesson"] = lesson_id
        self._write(data)
        return self.get_course_progress(course_id, default_language)

    def unmark_completed(
        self, course_id: str, lesson_id: str, default_language: str = "fi"
    ) -> Dict[str, Any]:
        data = self._read()
        entry = data["courses"].setdefault(
            course_id, _default_course_progress(default_language)
        )
        if lesson_id in entry["completed_lessons"]:
            entry["completed_lessons"].remove(lesson_id)
        self._write(data)
        return self.get_course_progress(course_id, default_language)

    def mark_in_progress(
        self, course_id: str, lesson_id: str, default_language: str = "fi"
    ) -> Dict[str, Any]:
        data = self._read()
        entry = data["courses"].setdefault(
            course_id, _default_course_progress(default_language)
        )
        in_progress = entry.setdefault("in_progress_lessons", [])
        if (
            lesson_id not in in_progress
            and lesson_id not in entry["completed_lessons"]
        ):
            in_progress.append(lesson_id)
        entry["last_accessed_lesson"] = lesson_id
        self._write(data)
        return self.get_course_progress(course_id, default_language)

    def unmark_in_progress(
        self, course_id: str, lesson_id: str, default_language: str = "fi"
    ) -> Dict[str, Any]:
        data = self._read()
        entry = data["courses"].setdefault(
            course_id, _default_course_progress(default_language)
        )
        in_progress = entry.setdefault("in_progress_lessons", [])
        if lesson_id in in_progress:
            in_progress.remove(lesson_id)
        self._write(data)
        return self.get_course_progress(course_id, default_language)

    def import_from_json(self, json_path: Path) -> Dict[str, int]:
        source_path = Path(json_path)
        # Validointi tehdään myös JSON-kohteeseen, jotta migraatiokomento ei
        # hyväksy rikkinäistä lähdetiedostoa. Itse tiedosto kirjoitetaan
        # alkuperäisessä muodossaan, jotta ylimääräisiä kenttiä ei lisätä.
        load_progress_json(source_path)
        data = self._read_from_path(source_path)
        self._write(data)
        courses = data.get("courses", {})
        lesson_count = sum(
            len(entry.get("completed_lessons", [])) for entry in courses.values()
        )
        return {"courses": len(courses), "lessons": lesson_count}

    # Lukee JSONin annetusta polusta ilman, että tallennuksen oma polku muuttuu.
    def _read_from_path(self, path: Path) -> Dict[str, Any]:
        if not path.exists():
            return {"preferences": {"ui_language": "fi", "theme": "light"}, "courses": {}}
        with open(path, "r", encoding="utf-8-sig") as file:
            data = json.load(file)
        data.setdefault("preferences", {"ui_language": "fi", "theme": "light"})
        data.setdefault("courses", {})
        return data

    def health(self) -> Dict[str, Any]:
        return {"storage": "json", "ok": self.json_path.parent.exists()}


# Tietokantatoteutus toimii sekä SQLitellä että PostgreSQL:llä.
class DatabaseProgressRepository(ProgressRepository):
    def __init__(self, database_url: str, storage_name: str):
        self.storage_name = storage_name
        connect_args = {}
        if database_url.startswith("sqlite"):
            # TestClient tekee pyynnöt eri säikeistä, joten SQLiten
            # samanaikaisuustarkistus pitää väljentää.
            connect_args = {"check_same_thread": False}
        self.engine = create_engine(
            database_url, future=True, pool_pre_ping=True, connect_args=connect_args
        )
        if database_url.startswith("sqlite"):
            # SQLite ei kytke vierasavaimia päälle oletuksena.
            @event.listens_for(self.engine, "connect")
            def _enable_sqlite_foreign_keys(dbapi_connection, _connection_record):
                cursor = dbapi_connection.cursor()
                cursor.execute("PRAGMA foreign_keys=ON")
                cursor.close()
        metadata.create_all(self.engine)

    # Apufunktio, joka lukee kurssin ja sen suoritetut oppitunnit yhdellä yhteydellä.
    def _read_course(
        self, connection, course_id: str, default_language: str
    ) -> Dict[str, Any]:
        course_row = connection.execute(
            select(courses_table).where(courses_table.c.course_id == course_id)
        ).mappings().first()
        if course_row is None:
            return _default_course_progress(default_language)
        lesson_rows = connection.execute(
            select(completed_lessons_table.c.lesson_id)
            .where(completed_lessons_table.c.course_id == course_id)
            .order_by(
                completed_lessons_table.c.completed_at,
                completed_lessons_table.c.lesson_id,
            )
        ).scalars().all()
        progress_rows = connection.execute(
            select(in_progress_lessons_table.c.lesson_id)
            .where(in_progress_lessons_table.c.course_id == course_id)
            .order_by(
                in_progress_lessons_table.c.started_at,
                in_progress_lessons_table.c.lesson_id,
            )
        ).scalars().all()
        return {
            "preferred_course_language": course_row["preferred_course_language"],
            "completed_lessons": list(lesson_rows),
            "in_progress_lessons": list(progress_rows),
            "last_accessed_lesson": course_row["last_accessed_lesson"],
        }

    # Varmistaa, että kurssille on olemassa rivi ennen kirjoittamista.
    def _ensure_course(
        self, connection, course_id: str, default_language: str
    ) -> None:
        exists = connection.execute(
            select(courses_table.c.course_id).where(
                courses_table.c.course_id == course_id
            )
        ).first()
        if exists is None:
            try:
                # Savepoint sallii virheen käsittelyn myös PostgreSQL:ssä:
                # rinnakkainen pyyntö voi ehtiä luoda saman rivin ensin.
                with connection.begin_nested():
                    connection.execute(
                        courses_table.insert().values(
                            course_id=course_id,
                            preferred_course_language=default_language,
                            last_accessed_lesson=None,
                        )
                    )
            except IntegrityError:
                pass

    def get_preferences(self) -> Dict[str, str]:
        with self.engine.connect() as connection:
            row = connection.execute(
                select(preferences_table).where(preferences_table.c.id == 1)
            ).mappings().first()
        if row is None:
            return {"ui_language": "fi", "theme": "light"}
        return {"ui_language": row["ui_language"], "theme": row["theme"]}

    def update_preferences(self, ui_language: str, theme: str) -> None:
        with self.engine.begin() as connection:
            row = connection.execute(
                select(preferences_table.c.id).where(preferences_table.c.id == 1)
            ).first()
            if row is None:
                connection.execute(
                    preferences_table.insert().values(
                        id=1, ui_language=ui_language, theme=theme
                    )
                )
            else:
                connection.execute(
                    preferences_table.update()
                    .where(preferences_table.c.id == 1)
                    .values(ui_language=ui_language, theme=theme)
                )

    def get_course_progress(
        self, course_id: str, default_language: str = "fi"
    ) -> Dict[str, Any]:
        with self.engine.connect() as connection:
            return self._read_course(connection, course_id, default_language)

    def mark_completed(
        self, course_id: str, lesson_id: str, default_language: str = "fi"
    ) -> Dict[str, Any]:
        with self.engine.begin() as connection:
            self._ensure_course(connection, course_id, default_language)
            connection.execute(
                courses_table.update()
                .where(courses_table.c.course_id == course_id)
                .values(last_accessed_lesson=lesson_id)
            )
            exists = connection.execute(
                select(completed_lessons_table.c.lesson_id).where(
                    completed_lessons_table.c.course_id == course_id,
                    completed_lessons_table.c.lesson_id == lesson_id,
                )
            ).first()
            if exists is None:
                try:
                    # Savepoint sallii virheen käsittelyn myös PostgreSQL:ssä:
                    # rinnakkainen pyyntö voi ehtiä lisätä saman merkinnän ensin.
                    with connection.begin_nested():
                        connection.execute(
                            completed_lessons_table.insert().values(
                                course_id=course_id,
                                lesson_id=lesson_id,
                                completed_at=datetime.now(timezone.utc).isoformat(),
                            )
                        )
                except IntegrityError:
                    pass
            # Suoritus poistaa oppitunnin kesken-merkinnän.
            connection.execute(
                in_progress_lessons_table.delete().where(
                    in_progress_lessons_table.c.course_id == course_id,
                    in_progress_lessons_table.c.lesson_id == lesson_id,
                )
            )
            return self._read_course(connection, course_id, default_language)

    def unmark_completed(
        self, course_id: str, lesson_id: str, default_language: str = "fi"
    ) -> Dict[str, Any]:
        with self.engine.begin() as connection:
            self._ensure_course(connection, course_id, default_language)
            connection.execute(
                completed_lessons_table.delete().where(
                    completed_lessons_table.c.course_id == course_id,
                    completed_lessons_table.c.lesson_id == lesson_id,
                )
            )
            return self._read_course(connection, course_id, default_language)

    def mark_in_progress(
        self, course_id: str, lesson_id: str, default_language: str = "fi"
    ) -> Dict[str, Any]:
        with self.engine.begin() as connection:
            self._ensure_course(connection, course_id, default_language)
            connection.execute(
                courses_table.update()
                .where(courses_table.c.course_id == course_id)
                .values(last_accessed_lesson=lesson_id)
            )
            # Valmis oppitunti ei voi olla samalla kesken-tilassa.
            already_completed = connection.execute(
                select(completed_lessons_table.c.lesson_id).where(
                    completed_lessons_table.c.course_id == course_id,
                    completed_lessons_table.c.lesson_id == lesson_id,
                )
            ).first()
            if already_completed is None:
                exists = connection.execute(
                    select(in_progress_lessons_table.c.lesson_id).where(
                        in_progress_lessons_table.c.course_id == course_id,
                        in_progress_lessons_table.c.lesson_id == lesson_id,
                    )
                ).first()
                if exists is None:
                    try:
                        # Savepoint sallii virheen käsittelyn myös
                        # PostgreSQL:ssä rinnakkaispyyntöjen varalta.
                        with connection.begin_nested():
                            connection.execute(
                                in_progress_lessons_table.insert().values(
                                    course_id=course_id,
                                    lesson_id=lesson_id,
                                    started_at=datetime.now(timezone.utc).isoformat(),
                                )
                            )
                    except IntegrityError:
                        pass
            return self._read_course(connection, course_id, default_language)

    def unmark_in_progress(
        self, course_id: str, lesson_id: str, default_language: str = "fi"
    ) -> Dict[str, Any]:
        with self.engine.begin() as connection:
            self._ensure_course(connection, course_id, default_language)
            connection.execute(
                in_progress_lessons_table.delete().where(
                    in_progress_lessons_table.c.course_id == course_id,
                    in_progress_lessons_table.c.lesson_id == lesson_id,
                )
            )
            return self._read_course(connection, course_id, default_language)

    # Tarkistaa, onko tietokannassa jo dataa.
    def is_empty(self) -> bool:
        with self.engine.connect() as connection:
            course_count = connection.execute(
                select(func.count()).select_from(courses_table)
            ).scalar_one()
            preference_count = connection.execute(
                select(func.count()).select_from(preferences_table)
            ).scalar_one()
            meta_count = connection.execute(
                select(func.count()).select_from(storage_meta_table)
            ).scalar_one()
        return course_count == 0 and preference_count == 0 and meta_count == 0

    # Tarkistaa, onko JSON-migraatio jo suoritettu.
    def has_imported_json(self) -> bool:
        with self.engine.connect() as connection:
            row = connection.execute(
                select(storage_meta_table.c.value).where(
                    storage_meta_table.c.key == "json_import_completed"
                )
            ).first()
        return row is not None

    def import_from_json(self, json_path: Path) -> Dict[str, int]:
        # Validointi tapahtuu ennen transaktiota. Jos tiedosto on rikki,
        # tietokantaan ei kirjoiteta yhtään riviä.
        data = load_progress_json(Path(json_path))
        courses = data.get("courses", {})
        preferences = data.get("preferences", {})
        lesson_count = 0

        with self.engine.begin() as connection:
            if not connection.execute(
                select(storage_meta_table.c.key).where(
                    storage_meta_table.c.key == "json_import_completed"
                )
            ).first():
                preference_exists = connection.execute(
                    select(preferences_table.c.id).where(preferences_table.c.id == 1)
                ).first()
                if preference_exists is None:
                    connection.execute(
                        preferences_table.insert().values(
                            id=1,
                            ui_language=preferences.get("ui_language", "fi"),
                            theme=preferences.get("theme", "light"),
                        )
                    )
                for course_id, entry in courses.items():
                    if not connection.execute(
                        select(courses_table.c.course_id).where(
                            courses_table.c.course_id == course_id
                        )
                    ).first():
                        connection.execute(
                            courses_table.insert().values(
                                course_id=course_id,
                                preferred_course_language=entry.get(
                                    "preferred_course_language", "fi"
                                ),
                                last_accessed_lesson=entry.get(
                                    "last_accessed_lesson"
                                ),
                            )
                        )
                    for lesson_id in entry.get("completed_lessons", []):
                        exists = connection.execute(
                            select(completed_lessons_table.c.lesson_id).where(
                                completed_lessons_table.c.course_id == course_id,
                                completed_lessons_table.c.lesson_id == lesson_id,
                            )
                        ).first()
                        if exists is None:
                            connection.execute(
                                completed_lessons_table.insert().values(
                                    course_id=course_id,
                                    lesson_id=lesson_id,
                                    completed_at=datetime.now(timezone.utc).isoformat(),
                                )
                            )
                            lesson_count += 1
                    for lesson_id in entry.get("in_progress_lessons", []):
                        exists = connection.execute(
                            select(in_progress_lessons_table.c.lesson_id).where(
                                in_progress_lessons_table.c.course_id == course_id,
                                in_progress_lessons_table.c.lesson_id == lesson_id,
                            )
                        ).first()
                        if exists is None:
                            connection.execute(
                                in_progress_lessons_table.insert().values(
                                    course_id=course_id,
                                    lesson_id=lesson_id,
                                    started_at=datetime.now(timezone.utc).isoformat(),
                                )
                            )
                connection.execute(
                    storage_meta_table.insert().values(
                        key="json_import_completed", value="1"
                    )
                )
        return {"courses": len(courses), "lessons": lesson_count}

    def health(self) -> Dict[str, Any]:
        try:
            with self.engine.connect() as connection:
                connection.execute(select(1))
            return {"storage": self.storage_name, "ok": True}
        except Exception as error:  # pragma: no cover - suojataan health-reitti
            return {"storage": self.storage_name, "ok": False, "error": str(error)}

    def close(self) -> None:
        self.engine.dispose()


# Apufunktio, joka muuntaa pilvipalvelun PostgreSQL-osoitteen psycopg-ajurille.
# Supabase ja monet muut palvelut antavat osoitteen muodossa postgresql://...
# Ilman ajurin nimeä SQLAlchemy yrittäisi käyttää psycopg2:ta, jota ei ole asennettu.
def normalize_database_url(database_url: str) -> str:
    url = database_url.strip()
    if url.startswith("postgres://"):
        return "postgresql+psycopg://" + url[len("postgres://") :]
    if url.startswith("postgresql://"):
        return "postgresql+psycopg://" + url[len("postgresql://") :]
    return url


# Apufunktio, joka rakentaa tallennuksen ympäristömuuttujien perusteella.
def create_repository(
    storage: str,
    data_dir: Path,
    json_path: Optional[Path] = None,
    database_url: Optional[str] = None,
    auto_import: bool = True,
) -> ProgressRepository:
    mode = (storage or "sqlite").strip().lower()
    data_dir = Path(data_dir)
    json_path = Path(json_path) if json_path is not None else data_dir / "progress.json"

    if mode == "json":
        return JsonProgressRepository(json_path)

    if mode == "sqlite":
        data_dir.mkdir(parents=True, exist_ok=True)
        database_url = f"sqlite:///{(data_dir / 'progress.db').as_posix()}"
        repository: ProgressRepository = DatabaseProgressRepository(
            database_url, "sqlite"
        )
    elif mode == "postgres":
        if not database_url:
            raise StorageConfigurationError(
                "LEARNING_PLATFORM_DATABASE_URL puuttuu, vaikka tallennustapa on postgres."
            )
        repository = DatabaseProgressRepository(
            normalize_database_url(database_url), "postgres"
        )
    else:
        raise StorageConfigurationError(
            f"Tuntematon tallennustapa '{storage}'. Sallitut arvot: sqlite, postgres, json."
        )

    # Jos tietokanta on tyhjä ja vanha JSON on olemassa, siirretään data
    # automaattisesti. Tämä estää olemassa olevan edistymisen katoamisen.
    # Migraatiokomento käyttää auto_import=False ja hallitsee tuonnin itse.
    if (
        auto_import
        and isinstance(repository, DatabaseProgressRepository)
        and repository.is_empty()
        and not repository.has_imported_json()
        and json_path.exists()
    ):
        try:
            repository.import_from_json(json_path)
        except Exception:
            # Suljetaan yhteys, jotta rikkinäinen lähdetiedosto ei jätä
            # avointa tietokantakahvaa prosessiin.
            repository.close()
            raise

    return repository
