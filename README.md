![Learning Platform – modern learning platform for a brighter tomorrow](frontend/public/images/hero-learning-platform.webp)

[English](#english) | [Suomi](#suomi)

<a id="english"></a>

# Knowvera (learning-platform-app)

A universal, content-agnostic, modular learning application.

The platform separates the application engine from teaching materials: courses are brought into the system as standardized, block-based JSON content packages (`content-modules/`), and the application renders headings, paragraphs, tables and callouts, and stores the learner's progress. The repository's `content-modules/` currently contains the Fast English (B1→C2) demo course (8 modules, 41 lessons in Finnish).

---

## Key features (MVP v1.0)

* **Three-level view hierarchy:** Course library → Course front page (summary and modules) → Lesson view (module tabs on top, left sidebar for lessons).
* **Block-based content rendering:** Structured JSON lessons support headings, paragraphs, tables and callouts. Image, video and document support is under future development (FR-25).
* **Progress tracking:** Mark lessons as completed or in-progress, with course-level progress indicators; module status (not started / in progress / completed) is derived from lesson marks.
* **Multilingual UI:** The interface supports Finnish and English (FI/EN). Course content language is determined by the course package — supported teaching languages include Finnish, English, Swedish, German, French, Spanish, Italian, Japanese, Chinese and Korean, plus other natural languages. The bundled demo content is currently in Finnish.
* **UI ergonomics:** Light mode by default, with a quick switch to dark mode.
* **AI-ready content structure:** A standardized JSON and Pydantic schema for AI-assisted course production and translations.

---

## Quick start (local development)

### Requirements

* Python 3.11 or newer
* Node.js 20.19, 22.13 or 24 LTS
* npm
* PowerShell (Windows), macOS or Linux

### 1. Backend

Install dependencies at the repository root. The project virtual environment is in the `venv` folder.

```powershell
python -m venv venv
.\venv\Scripts\python.exe -m pip install -r backend\requirements.txt
```

Start the backend from the `backend` folder:

```powershell
cd backend
..\venv\Scripts\python.exe -m uvicorn main:app --reload --host localhost --port 8000
```

The backend responds at `http://localhost:8000`. Swagger UI is at `http://localhost:8000/docs`.

On macOS and Linux the virtual environment Python is `venv/bin/python`.

The backend reads the following optional environment variables:

| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `LEARNING_PLATFORM_STORAGE` | `sqlite` | Storage backend: `sqlite`, `postgres` or `json`. |
| `LEARNING_PLATFORM_DATA_DIR` | `data/` | Directory for the SQLite database and JSON fallback. Tests use a separate directory. |
| `LEARNING_PLATFORM_DATABASE_URL` | – | PostgreSQL connection string when storage is `postgres`. |
| `LEARNING_PLATFORM_CORS_ORIGINS` | `http://localhost:3000,http://localhost:8000` | Allowed browser origins, comma-separated. |

The default storage is SQLite (`data/progress.db`). On first start, a legacy `data/progress.json` is imported automatically if the database is empty. The JSON file is never deleted, so it serves as a backup. Storage can temporarily be switched back to `json` for troubleshooting.

The CORS variable is only needed for cloud deployment, where frontend and backend have different origins. PostgreSQL is enabled by setting `LEARNING_PLATFORM_STORAGE=postgres` and providing `LEARNING_PLATFORM_DATABASE_URL`.

#### Migrating legacy progress

When moving from JSON storage to a database, the migration can be run manually before deployment:

```powershell
.\venv\Scripts\python.exe backend\migrate_progress.py --dry-run
.\venv\Scripts\python.exe backend\migrate_progress.py
```

The first command validates `data/progress.json`. The second imports its contents into the SQLite database. The command is idempotent, so a second run does not duplicate rows. If validation fails, it exits with code `1` and writes nothing.

With PostgreSQL storage the same command works with `--storage postgres` when `LEARNING_PLATFORM_DATABASE_URL` is set.

#### PostgreSQL tests

PostgreSQL uses the `psycopg` driver. Integration tests are skipped if the test database URL is missing. Locally, run them with a running PostgreSQL server:

```powershell
$env:LEARNING_PLATFORM_TEST_DATABASE_URL = "postgresql://test:test@localhost:5432/learning_platform_test"
.\venv\Scripts\python.exe -m pytest backend\tests\test_postgres.py -q
```

CI starts a `postgres:16` service container and runs the same tests separately. For cloud deployment the connection string is provided via `LEARNING_PLATFORM_DATABASE_URL`. Supabase and other cloud providers append `?sslmode=require` to the URL.

### 2. Frontend

Open a second terminal and go to the frontend folder:

```powershell
cd frontend
npm install
Copy-Item .env.local.example .env.local
npm run dev
```

Open `http://localhost:3000` in your browser.

`.env.local` defines the backend address with `NEXT_PUBLIC_API_BASE_URL`. The default is `http://localhost:8000`. If you use another port, update the value and restart the frontend.

### 3. Production build

```powershell
cd frontend
npm run build
npm run start
```

Next.js embeds `NEXT_PUBLIC_` environment variables at build time. Set `NEXT_PUBLIC_API_BASE_URL` before `npm run build` if the backend is not at the default address.

### 4. Docker image

There is a `Dockerfile` for the backend at the repository root. The image contains the backend dependencies, code and `content-modules/` contents. No secrets are copied into the image.

```powershell
docker build --tag learning-platform-backend .
docker run --rm --publish 8000:8000 --env LEARNING_PLATFORM_STORAGE=sqlite learning-platform-backend
```

The container listens on the port given by the `PORT` environment variable. The default is `8000`, and cloud providers may override it. The health check is `GET /api/health`.

### 5. Smoke test

`scripts/smoke_test.py` checks the health, course list and progress routes. It uses only the Python standard library and writes no data, so it can also run against a deployed environment.

```powershell
.\venv\Scripts\python.exe scripts\smoke_test.py --base-url http://localhost:8000
```

Free-tier backends may wake up slowly. Wait for the health response, for example 60 seconds:

```powershell
.\venv\Scripts\python.exe scripts\smoke_test.py --base-url https://backend.example.com --wait 60
```

The script prints the result of every check and exits with code `1` if any check fails.

### 6. Deployment configuration

`render.yaml` contains a Render blueprint for the backend. The blueprint uses the same Dockerfile and asks for the database connection and CORS origins when the service is created (`sync: false`), so secrets never end up in the repository. `.env.example` shows all backend environment variables.

The same Docker image and environment variables work on AWS and Azure. Cloud-specific configuration is finalized during the actual deployment phase.

### 7. Deployment and rollback

The full deployment guide is in the documentation repository at `docs/05-testaus-ja-julkaisu/julkaisu.md`. It covers options A (Vercel + Render + Supabase), B (AWS) and C (Azure), environment variables, the smoke test, versioning and rollback.

Main deployment steps:

1. Make sure CI is green.
2. Create the database and copy the connection string with `?sslmode=require`.
3. Deploy the backend as a Docker image and set `LEARNING_PLATFORM_STORAGE=postgres`, `LEARNING_PLATFORM_DATABASE_URL` and `LEARNING_PLATFORM_CORS_ORIGINS`.
4. Deploy the frontend and set `NEXT_PUBLIC_API_BASE_URL`.
5. Run the smoke test and record the result.

For rollback, restore the previous frontend and backend deployment. If the database is down, temporarily use `LEARNING_PLATFORM_STORAGE=json`. The schema is backward compatible, so an older backend version can read the same database.

Versions are tagged with git tags. The current release candidate is `v1.0.0-rc.1`.

---

## Tests and quality assurance

Run backend tests from the repository root:

```powershell
.\venv\Scripts\python.exe -m pytest backend\tests -q
```

Run frontend checks from the `frontend` folder:

```powershell
npm run lint
npm run typecheck
npm run build
```

### E2E tests (Playwright)

Run E2E tests from the `frontend` folder:

```powershell
npm run test:e2e
```

Playwright starts the backend on port 8100 and the frontend on port 3000 automatically. The backend uses a separate `.e2e-data/` directory, so tests do not modify the real `data/progress.json` file.

Interactive debug run and HTML report:

```powershell
npm run test:e2e:ui
npm run test:e2e:report
```

Tests use temporary files, so they do not modify the real `data/progress.json` file.

### API tests (Postman & Newman)

The Postman collection and environments are in the `postman/` folder. Install Newman once:

```powershell
cd postman
npm ci
```

A local run requires the backend responding on port 8000:

```powershell
npm run test:api:local
```

The collection contains 14 requests. Every `POST` test is followed by a `DELETE` test, so runs are idempotent. In CI the separate `ci.postman_environment.json` environment and `.postman-data/` directory are used, so the real progress file does not change.

### CI pipeline (GitHub Actions)

All checks run in one workflow: `.github/workflows/ci.yml`.

| Job | Contents |
| :--- | :--- |
| `Backend tests` | `pytest`, PostgreSQL integration tests, Docker build and smoke test |
| `Frontend checks` | `lint`, `typecheck`, `build` |
| `E2E tests` | Playwright, 9 tests |
| `API tests (Newman)` | Postman collection, JUnit report |
| `CI success` | Aggregate job that fails if any previous job fails |

The pipeline starts on pushes to `main`, on pull requests and manually. Reports are stored as artifacts for seven days.

### Branch protection

Branch protection for `main` is set in GitHub settings: `Settings → Branches → Add branch protection rule`. Select `CI success` as the required status check. The rule blocks merging until the whole pipeline passes. This setting is manual because it cannot be made from a file stored in the repository.

---

## Project structure

* `backend/` contains the FastAPI application, Pydantic schemas and `pytest` tests.
* `frontend/` contains the Next.js user interface and Playwright E2E tests (`frontend/tests/`).
* `postman/` contains the Postman collection, environments and the Newman run.
* `scripts/` contains the deployment smoke test (`smoke_test.py`).
* `content-modules/` contains the JSON course contents.
* `Dockerfile` and `render.yaml` describe the deployable backend packaging.
* `data/` contains local progress (SQLite database `progress.db`, JSON fallback `progress.json`).

---

## Tech stack

* **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS
* **Backend:** Python 3.11+, FastAPI, Pydantic
* **Storage (MVP):** SQLite (`data/progress.db`) by default, PostgreSQL for cloud deployment and JSON as fallback; course content in the `content-modules/` folder
* **Testing & QA:** `pytest` (backend), Playwright (E2E), Postman & Newman (API), GitHub Actions (CI), Robot Framework later

---

## Project documentation

All software production planning documents, architecture descriptions, data models and *Zero to Hero* lecture materials are managed in the separate documentation repository (`00-learning-platform-docs`).

---

## License (All Rights Reserved / View Only)

**Copyright © 2026 MipoRepo. All rights reserved.**

This repository and its source code are published **for viewing purposes only (*View Only*)**.
* Copying, modifying, distributing, republishing, sublicensing or using the code commercially or non-commercially is **strictly prohibited** without the author's prior written permission.

---

<a id="suomi"></a>

# learning-platform-app

Universaali, sisältöriippumaton (*Content-Agnostic*) ja moduulipohjainen oppimisalustasovellus.

Alusta erottaa sovellusmoottorin ja opetusmateriaalit toisistaan: kurssit tuodaan järjestelmään standardoidun, lohkopohjaisen JSON-skeeman mukaisina sisältöpaketteina (`content-modules/`), ja sovellus renderöi otsikot, kappaleet, taulukot ja huomiolaatikot sekä tallentaa opiskelijan edistymisen. Repositorion `content-modules/` sisältää tällä hetkellä Fast English (B1→C2) -demokurssin (8 moduulia, 41 suomenkielistä oppituntia).

---

## Keskeiset ominaisuudet (MVP v1.0)

* **Kolmiportainen näkymähierarkia:** Kurssikirjasto → Kurssin etusivu (yhteenveto ja moduulit) → Oppituntinäkymä (moduulin välilehdet ylhäällä, vasen sivupalkki oppitunneille).
* **Lohkopohjainen sisällön esitys (*Block-Based Content*):** Rakenteiset JSON-oppitunnit tukevat otsikoita, kappaleita, taulukoita ja huomiolaatikoita (*callout*). Kuvien, videoiden ja dokumenttien tuki on jatkokehityksessä (FR-25).
* **Edistymisen seuranta (*Progress Tracking*):** Oppituntien merkitseminen suoritetuksi tai kesken-tilaan sekä edistymismittarit kurssitasolla; moduulin tila (aloittamatta / kesken / suoritettu) johdetaan oppituntien merkinnöistä.
* **Monikielisyys:** Käyttöliittymä tukee suomea ja englantia (FI/EN). Kurssisisällön kieli määräytyy kurssipaketin mukaan — tuettuja opetuskieliä ovat muun muassa suomi, englanti, ruotsi, saksa, ranska, espanja, italia, japani, kiina ja korea sekä muut luonnolliset kielet. Mukana toimitettava demosisältö on tällä hetkellä suomenkielinen.
* **Käyttöliittymän ergonomia:** Oletuksena vaalea tila (*Light Mode*) sekä nopea vaihto tummaan tilaan (*Dark Mode*).
* **AI-Ready-sisältörakenne:** Vakioitu JSON- ja Pydantic-skeema tekoälyavusteista kurssituotantoa ja käännöksiä varten.

---

## Pika-aloitus (paikallinen kehitys)

### Vaatimukset

* Python 3.11 tai uudempi
* Node.js 20.19, 22.13 tai 24 LTS
* npm
* PowerShell (Windows), macOS tai Linux

### 1. Backend

Asenna riippuvuudet repositorion juuressa. Projektin virtuaaliympäristö on `venv`-kansiossa.

```powershell
python -m venv venv
.\venv\Scripts\python.exe -m pip install -r backend\requirements.txt
```

Käynnistä backend `backend`-kansiosta:

```powershell
cd backend
..\venv\Scripts\python.exe -m uvicorn main:app --reload --host localhost --port 8000
```

Backend vastaa osoitteessa `http://localhost:8000`. Swagger UI on osoitteessa `http://localhost:8000/docs`.

macOS- ja Linux-ympäristöissä virtuaaliympäristön Python on `venv/bin/python`.

Backend lukee seuraavat vapaaehtoiset ympäristömuuttujat:

| Muuttuja | Oletusarvo | Tarkoitus |
| :--- | :--- | :--- |
| `LEARNING_PLATFORM_STORAGE` | `sqlite` | Tallennustapa: `sqlite`, `postgres` tai `json`. |
| `LEARNING_PLATFORM_DATA_DIR` | `data/` | SQLite-tietokannan ja JSON-varmuuskopion hakemisto. Testit käyttävät erillistä hakemistoa. |
| `LEARNING_PLATFORM_DATABASE_URL` | – | PostgreSQL-yhteysosoite, kun tallennustapa on `postgres`. |
| `LEARNING_PLATFORM_CORS_ORIGINS` | `http://localhost:3000,http://localhost:8000` | Sallitut selainten origin-osoitteet pilkulla erotettuna. |

Oletustallennus on SQLite (`data/progress.db`). Ensimmäisellä käynnistyksellä vanha `data/progress.json` tuodaan automaattisesti tietokantaan, jos tietokanta on tyhjä. JSON-tiedostoa ei poisteta, joten se toimii varmuuskopiona. Tallennustavan voi palauttaa väliaikaisesti arvoon `json`, jos tietokantaongelmia pitää selvittää.

CORS-muuttujaa tarvitaan vasta pilvijulkaisussa, jossa frontend ja backend ovat eri osoitteissa. PostgreSQL otetaan käyttöön asettamalla `LEARNING_PLATFORM_STORAGE=postgres` ja antamalla `LEARNING_PLATFORM_DATABASE_URL`.

#### Vanhan edistymisen migraatio

Kun siirrytään JSON-tallennuksesta tietokantaan, migraation voi ajaa käsin ennen julkaisua:

```powershell
.\venv\Scripts\python.exe backend\migrate_progress.py --dry-run
.\venv\Scripts\python.exe backend\migrate_progress.py
```

Ensimmäinen komento validoi `data/progress.json`-tiedoston. Jälkimmäinen siirtää tiedoston sisällön SQLite-tietokantaan. Komento on idempotentti, joten toinen ajo ei kopioi samoja rivejä uudelleen. Jos validointi epäonnistuu, komento palauttaa virhekoodin `1` eikä kirjoita tietokantaan mitään.

PostgreSQL-tallennustavalla sama komento toimii valitsimella `--storage postgres`, kun `LEARNING_PLATFORM_DATABASE_URL` on asetettu.

#### PostgreSQL-testit

PostgreSQL-yhteydessä käytetään `psycopg`-ajuria. Integraatiotestit ohitetaan, jos testitietokannan osoite puuttuu. Paikallisesti testit voi ajaa, kun PostgreSQL palvelin on käynnissä:

```powershell
$env:LEARNING_PLATFORM_TEST_DATABASE_URL = "postgresql://test:test@localhost:5432/learning_platform_test"
.\venv\Scripts\python.exe -m pytest backend\tests\test_postgres.py -q
```

CI käynnistää `postgres:16`-palvelucontainerin ja ajaa samat testit erikseen. Pilvijulkaisussa yhteysosoite annetaan `LEARNING_PLATFORM_DATABASE_URL`-muuttujalla. Supabasen ja muiden pilvipalvelujen osoitteeseen lisätään `?sslmode=require`.

### 2. Frontend

Avaa toinen terminaali ja siirry frontend-kansioon:

```powershell
cd frontend
npm install
Copy-Item .env.local.example .env.local
npm run dev
```

Avaa selain osoitteessa `http://localhost:3000`.

`.env.local` määrittelee backendin osoitteen muuttujalla `NEXT_PUBLIC_API_BASE_URL`. Oletusarvo on `http://localhost:8000`. Jos käytät toista porttia, päivitä arvo ja käynnistä frontend uudelleen.

### 3. Tuotantoversio

```powershell
cd frontend
npm run build
npm run start
```

Next.js upottaa `NEXT_PUBLIC_`-alkuiset ympäristömuuttujat koodiin jo build-vaiheessa. Aseta siis `NEXT_PUBLIC_API_BASE_URL` ennen `npm run build` -komentoa, jos backend ei ole oletusosoitteessa.

### 4. Docker-kuva

Backendistä on `Dockerfile` repositorion juuressa. Kuva sisältää backendin riippuvuudet, koodin ja `content-modules/`-sisällöt. Salaisuuksia ei kopioida kuvaan.

```powershell
docker build --tag learning-platform-backend .
docker run --rm --publish 8000:8000 --env LEARNING_PLATFORM_STORAGE=sqlite learning-platform-backend
```

Kontti kuuntelee ympäristömuuttujan `PORT` osoittamaa porttia. Oletusarvo on `8000`, ja pilvipalvelu voi ohittaa sen. Terveystarkistus käyttää reittiä `GET /api/health`.

### 5. Savutesti

`scripts/smoke_test.py` tarkistaa health-, kurssilista- ja edistymisreitit. Skripti käyttää vain Pythonin standardikirjastoa eikä kirjoita dataa, joten sen voi ajaa myös julkaistua ympäristöä vasten.

```powershell
.\venv\Scripts\python.exe scripts\smoke_test.py --base-url http://localhost:8000
```

Ilmaisten pilvipalvelujen backend voi herätä hitaasti. Silloin health-vastausta voi odottaa esimerkiksi 60 sekuntia:

```powershell
.\venv\Scripts\python.exe scripts\smoke_test.py --base-url https://backend.example.com --wait 60
```

Skripti tulostaa jokaisen tarkistuksen tuloksen ja palauttaa virhekoodin `1`, jos jokin tarkistus epäonnistuu.

### 6. Julkaisukonfiguraatio

`render.yaml` sisältää Renderin blueprintin backendille. Blueprint käyttää samaa Dockerfileä ja jättää tietokantayhteyden sekä CORS-osoitteen kysyttäväksi palvelua luotaessa (`sync: false`), joten salaisuudet eivät päädy repositorioon. `.env.example` näyttää kaikki backendin ympäristömuuttujat.

Sama Docker-kuva ja samat ympäristömuuttujat toimivat AWS:ssa ja Azuressa. Pilvikohtainen konfiguraatio viimeistellään vasta varsinaisessa julkaisuvaiheessa.

### 7. Julkaisu ja rollback

Julkaisun kokonaisohje on dokumentaatiorepositoriossa tiedostossa `docs/05-testaus-ja-julkaisu/julkaisu.md`. Se kattaa vaihtoehdot A (Vercel + Render + Supabase), B (AWS) ja C (Azure), ympäristömuuttujat, savutestin, versioinnin ja rollbackin.

Julkaisun päävaiheet:

1. Varmista, että CI on vihreä.
2. Luo tietokanta ja kopioi yhteysosoite `?sslmode=require`-asetuksella.
3. Julkaise backend Docker-kuvana ja aseta `LEARNING_PLATFORM_STORAGE=postgres`, `LEARNING_PLATFORM_DATABASE_URL` ja `LEARNING_PLATFORM_CORS_ORIGINS`.
4. Julkaise frontend ja aseta `NEXT_PUBLIC_API_BASE_URL`.
5. Aja savutesti ja kirjaa tulos.

Rollbackissa palautetaan frontendin ja backendin edellinen deployment. Jos tietokanta on alhaalla, käytetään väliaikaisesti `LEARNING_PLATFORM_STORAGE=json`. Skeema on taaksepäin yhteensopiva, joten vanha backend-versio voi lukea samaa tietokantaa.

Versiot merkitään git-tageilla. Tämänhetkinen release candidate on `v1.0.0-rc.1`.

---

## Testit ja laadunvarmistus

Backendin testit ajetaan repositorion juuresta:

```powershell
.\venv\Scripts\python.exe -m pytest backend\tests -q
```

Frontendin tarkastukset ajetaan `frontend`-kansiosta:

```powershell
npm run lint
npm run typecheck
npm run build
```

### E2E-testit (Playwright)

E2E-testit ajetaan `frontend`-kansiosta:

```powershell
npm run test:e2e
```

Playwright käynnistää backendin porttiin 8100 ja frontendin porttiin 3000 automaattisesti. Backend käyttää erillistä `.e2e-data/`-hakemistoa, joten testit eivät muuta oikeaa `data/progress.json`-tiedostoa.

Interaktiivinen debug-ajo ja HTML-raportti:

```powershell
npm run test:e2e:ui
npm run test:e2e:report
```

Testit käyttävät väliaikaisia tiedostoja, joten ne eivät muuta oikeaa `data/progress.json`-tiedostoa.

### API-testit (Postman & Newman)

Postman-kokoelma ja ympäristöt ovat `postman/`-kansiossa. Asenna Newman kerran:

```powershell
cd postman
npm ci
```

Paikallinen ajo edellyttää, että backend vastaa portissa 8000:

```powershell
npm run test:api:local
```

Kokoelma sisältää 14 pyyntöä. Jokainen `POST`-testi seuraa `DELETE`-testillä, joten ajo on idempotentti. CI:ssä käytetään erillistä `ci.postman_environment.json`-ympäristöä ja `.postman-data/`-hakemistoa, jotta oikea edistymistiedosto ei muutu.

### CI-putki (GitHub Actions)

Kaikki tarkistukset ajetaan yhdessä työnkulussa: `.github/workflows/ci.yml`.

| Job | Sisältö |
| :--- | :--- |
| `Backend tests` | `pytest`, PostgreSQL-integraatiotestit, Docker-build ja savutesti |
| `Frontend checks` | `lint`, `typecheck`, `build` |
| `E2E tests` | Playwright, 9 testiä |
| `API tests (Newman)` | Postman-kokoelma, JUnit-raportti |
| `CI success` | Koontijob, joka epäonnistuu, jos yksikin edellinen epäonnistuu |

Putki käynnistyy pushista `main`-haaraan, pull requestista ja manuaalisesti. Raportit tallennetaan artefakteina seitsemäksi päiväksi.

### Branch protection

`main`-haaran suojaus asetetaan GitHubin asetuksista: `Settings → Branches → Add branch protection rule`. Pakolliseksi tarkistukseksi valitaan `CI success`. Sääntö estää yhdistämisen, kunnes koko putki on läpi. Asetus on manuaalinen, koska sitä ei voi tehdä repositoryyn tallennetusta tiedostosta.

---

## Projektin rakenne

* `backend/` sisältää FastAPI-sovelluksen, Pydantic-skeemat ja `pytest`-testit.
* `frontend/` sisältää Next.js-käyttöliittymän ja Playwright E2E -testit (`frontend/tests/`).
* `postman/` sisältää Postman-kokoelman, ympäristöt ja Newman-ajon.
* `scripts/` sisältää julkaisun savutestin (`smoke_test.py`).
* `content-modules/` sisältää kurssien JSON-sisällöt.
* `Dockerfile` ja `render.yaml` kuvaavat backendin julkaisukelpoisen paketoinnin.
* `data/` sisältää paikallisen edistymisen (SQLite-tietokanta `progress.db`, JSON-varatie `progress.json`).

---

## Teknologiavalinnat (*Tech Stack*)

* **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS
* **Backend:** Python 3.11+, FastAPI, Pydantic
* **Tietovarasto (MVP):** SQLite (`data/progress.db`) oletuksena, PostgreSQL pilvijulkaisuun ja JSON varatienä; kurssisisältö `content-modules/`-kansiossa
* **Testaus & QA:** `pytest` (backend), Playwright (E2E), Postman & Newman (API), GitHub Actions (CI), jatkossa `Robot Framework`

---

## Projektin dokumentaatio

Kaikki ohjelmistotuotannon suunnitteludokumentit, arkkitehtuurikuvaukset, tietomallit ja *Zero to Hero* -luentomateriaalit hallitaan erillisessä dokumentaatiorepositoriossa (`00-learning-platform-docs`).

---

## Lisenssi ja käyttöoikeudet (*License – All Rights Reserved / View Only*)

**Copyright © 2026 MipoRepo. Kaikki oikeudet pidätetään (*All Rights Reserved*).**

Tämä repositorio ja sen lähdekoodi on julkaistu **ainoastaan katselua varten (*View Only*)**.
* Koodin kopioiminen, muokkaaminen, jakaminen, uudelleenjulkaisu, alilisensointi tai kaupallinen ja ei-kaupallinen käyttö on **ehdottomasti kielletty** ilman tekijän etukäteen antamaa kirjallista lupaa.
