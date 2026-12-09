![Learning Platform – modern learning platform for a brighter tomorrow](frontend/public/images/hero-learning-platform.webp)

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
