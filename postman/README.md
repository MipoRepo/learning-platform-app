# Postman-kokoelma

Tämä kansio sisältää Learning Platform API:n sopimustestit. Kokoelma voidaan ajaa
graafisessa Postmanissa tai komentoriviltä Newmanilla.

## Tiedostot

| Tiedosto | Tarkoitus |
| :--- | :--- |
| `learning-platform.postman_collection.json` | 14 pyyntöä ja niiden testiskriptit |
| `local.postman_environment.json` | Paikallinen ympäristö, backend portissa 8000 |
| `ci.postman_environment.json` | CI-ympäristö, backend portissa 8100 |
| `reports/` | Newmanin tuottamat raportit (ei versionhallintaan) |

## Paikallinen ajo

Käynnistä backend erillisessä terminaalissa. Käytä erillistä datahakemistoa, jotta
testit eivät muuta oikeaa `data/progress.json`-tiedostoa.

```powershell
$env:LEARNING_PLATFORM_DATA_DIR = "..\.postman-data"
.\venv\Scripts\python.exe -m uvicorn main:app --host localhost --port 8000
```

Asenna Newman ja aja kokoelma:

```powershell
cd postman
npm install
npm run test:api:local
```

## CI-ajo

CI-ympäristö olettaa, että backend vastaa portissa 8100 ja käyttää eristettyä
datahakemistoa. Raportti kirjoitetaan tiedostoon `reports/newman.xml`.

```powershell
npm run test:api
```

## Testien rakenne

Kokoelma etenee järjestyksessä. Toinen pyyntö tallentaa `courseId`-arvon ja
kolmas `lessonId`-arvon kokoelmamuuttujiin, joten seuraavat pyynnöt käyttävät
samaa kurssia ja oppituntia.

Edistymistestit noudattavat kaavaa: nollaa tila, tarkista lähtötila, merkitse
suoritetuksi, tarkista tallennus ja poista merkintä. Näin ajo on toistettava
myös silloin, kun datahakemisto säilyy ajojen välillä.

Virhepolut testaavat olematonta kurssia, olematonta oppituntia ja tuntematonta
kielikoodia. Jokainen niistä odottaa `404`-statuskoodia ja `detail`-viestiä.
