# Savutesti julkaistua tai paikallista backendia vasten.
#
# Skripti käyttää vain Pythonin standardikirjastoa, joten se toimii ilman
# asennettavia riippuvuuksia. Se ei kirjoita dataa, joten sen voi ajaa
# turvallisesti myös tuotantoympäristöä vasten.
#
# Käyttö:
#     python scripts/smoke_test.py
#     python scripts/smoke_test.py --base-url http://localhost:8100
#     python scripts/smoke_test.py --base-url https://backend.example.com --wait 60
#
# Skripti palauttaa virhekoodin 1, jos jokin tarkistus epäonnistuu.

# Tuodaan argparse komentoriviparametrien lukemiseen
import argparse

# Tuodaan json vastausten tulkitsemiseen
import json

# Tuodaan os ympäristömuuttujan lukemiseen
import os

# Tuodaan sys virhekoodin ja virrastojen käsittelyyn
import sys

# Tuodaan time odottamiseen ja aikakatkaisun laskemiseen
import time

# Tuodaan urllib-virhetyypit verkkoyhteyksien käsittelyyn
import urllib.error

# Tuodaan urllib.request HTTP-pyyntöjen tekemiseen ilman ulkoisia kirjastoja
import urllib.request

# Tuodaan tyypitystyökalut luettavuuden parantamiseen
from typing import Any, Dict, List, Optional, Tuple

# Oletusosoite voidaan antaa ympäristömuuttujalla, jotta sama skripti toimii
# sekä paikallisesti että pilvessä ilman komentorivin muokkaamista.
DEFAULT_BASE_URL = os.environ.get(
    "LEARNING_PLATFORM_SMOKE_URL", "http://localhost:8000"
)


# Hakee JSON-vastauksen annetusta polusta ja palauttaa tilakoodin ja datan.
def fetch_json(
    base_url: str, path: str, timeout: float
) -> Tuple[int, Any]:
    url = base_url.rstrip("/") + path
    request = urllib.request.Request(
        url,
        headers={"Accept": "application/json"},
        method="GET",
    )
    with urllib.request.urlopen(request, timeout=timeout) as response:
        body = response.read().decode("utf-8")
        return response.status, json.loads(body)


# Odottaa, että health-reitti vastaa. Ilmaisten pilvipalvelujen backend voi
# sammua käyttämättömyyden jälkeen, joten ensimmäinen pyyntö voi kestää kauan.
def wait_for_health(
    base_url: str, wait_seconds: float, timeout: float
) -> Dict[str, Any]:
    deadline = time.monotonic() + wait_seconds
    last_error: Optional[str] = None

    while True:
        try:
            status, payload = fetch_json(base_url, "/api/health", timeout)
            if status == 200 and isinstance(payload, dict):
                if payload.get("status") == "ok":
                    return payload
                last_error = f"health palautti tilan '{payload.get('status')}'"
            else:
                last_error = f"health palautti HTTP-tilakoodin {status}"
        except (
            urllib.error.HTTPError,
            urllib.error.URLError,
            json.JSONDecodeError,
            TimeoutError,
            OSError,
        ) as error:
            last_error = str(error)

        if time.monotonic() >= deadline:
            raise RuntimeError(
                f"Health-tarkistus ei onnistunut {wait_seconds:.0f} sekunnissa: "
                f"{last_error}"
            )
        time.sleep(2)


# Suorittaa kaikki savutestin tarkistukset ja palauttaa niiden tulokset.
# Jokainen tulos on kolmikko: nimi, onnistuminen ja selite.
def run_checks(
    base_url: str, wait_seconds: float, timeout: float
) -> List[Tuple[str, bool, str]]:
    results: List[Tuple[str, bool, str]] = []

    # 1. Health-reitti kertoo, että palvelin on käynnissä ja tallennustapa tiedetään.
    health = wait_for_health(base_url, wait_seconds, timeout)
    storage = health.get("storage")
    results.append(
        (
            "GET /api/health",
            bool(storage),
            f"status={health.get('status')}, storage={storage}",
        )
    )

    # 2. Kurssilista ei saa olla tyhjä, muuten frontendillä ei ole sisältöä.
    status, courses = fetch_json(base_url, "/api/courses", timeout)
    courses_ok = status == 200 and isinstance(courses, list) and len(courses) > 0
    results.append(
        (
            "GET /api/courses",
            courses_ok,
            f"HTTP {status}, kursseja {len(courses) if isinstance(courses, list) else 0}",
        )
    )

    # Jos kursseja ei ole, edistymisen tarkistusta ei voi tehdä mielekkäästi.
    if not courses_ok:
        return results

    # 3. Edistymisvastauksen rakenne tarkistetaan ensimmäisellä kurssilla.
    course_id = courses[0].get("course_id")
    if not course_id:
        results.append(
            ("GET /api/progress/{course_id}", False, "course_id puuttuu")
        )
        return results

    status, progress = fetch_json(
        base_url, f"/api/progress/{course_id}", timeout
    )
    progress_ok = (
        status == 200
        and isinstance(progress, dict)
        and isinstance(progress.get("completed_lessons"), list)
        and isinstance(progress.get("preferred_course_language"), str)
        and isinstance(progress.get("completion_percentage"), (int, float))
    )
    results.append(
        (
            "GET /api/progress/{course_id}",
            progress_ok,
            f"HTTP {status}, kurssi {course_id}",
        )
    )

    return results


# Rakentaa komentoriviparserin.
def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description=(
            "Tarkistaa, että backend vastaa health-, kurssilista- ja "
            "edistymisreiteillä. Ei kirjoita dataa."
        )
    )
    parser.add_argument(
        "--base-url",
        default=DEFAULT_BASE_URL,
        help=(
            "Backendin osoite. Oletus: LEARNING_PLATFORM_SMOKE_URL tai "
            "http://localhost:8000."
        ),
    )
    parser.add_argument(
        "--wait",
        type=float,
        default=0,
        help="Kuinka monta sekuntia health-vastausta odotetaan (oletus: 0).",
    )
    parser.add_argument(
        "--timeout",
        type=float,
        default=10,
        help="Yksittäisen HTTP-pyynnön aikakatkaisu sekunteina (oletus: 10).",
    )
    return parser


# Suorittaa savutestin ja palauttaa prosessin virhekoodin.
def main(argv: Optional[List[str]] = None) -> int:
    args = build_parser().parse_args(argv)

    try:
        results = run_checks(args.base_url, args.wait, args.timeout)
    except Exception as error:  # pragma: no cover - suojataan odottamaton virhe
        print(f"VIRHE: {error}", file=sys.stderr)
        return 1

    for name, ok, detail in results:
        print(f"{'OK' if ok else 'VIRHE'}: {name} - {detail}")

    if all(ok for _, ok, _ in results):
        print(f"Savutesti onnistui: {args.base_url}")
        return 0

    print(f"Savutesti epäonnistui: {args.base_url}", file=sys.stderr)
    return 1


# Suoritetaan skripti, kun tiedosto ajetaan suoraan.
if __name__ == "__main__":
    raise SystemExit(main())
