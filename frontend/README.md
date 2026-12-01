# Oppimisalustan frontend

Tämä hakemisto sisältää oppimisalustan Next.js-käyttöliittymän. Sovellus
hakee kurssit ja oppitunnit FastAPI-backendistä sekä tallentaa
edistymisen backendin kautta `data/progress.json`-tiedostoon.

Tarkempi arkkitehtuuri- ja vaihesuunnitelma on
dokumentaatiorepositoriossa tiedostossa
`06-opiskelu-ja-luennot/03-frontend-react-nextjs/05-toteutussuunnitelma-frontend.md`.

## Vaatimukset

* Node.js 20.19, 22.13 tai 24 LTS
* npm
* Käynnissä oleva backend. Oletusosoite on `http://localhost:8000`.

## Asennus

1. Siirry frontend-kansioon.

```powershell
cd frontend
```

2. Asenna riippuvuudet.

```powershell
npm install
```

3. Kopioi ympäristöesimerkki ja tarkista backendin osoite.

```powershell
Copy-Item .env.local.example .env.local
```

Tiedoston sisältö on oletuksena:

    NEXT_PUBLIC_API_BASE_URL=http://localhost:8000

Jos backend on eri portissa, päivitä arvo. Next.js lukee `NEXT_PUBLIC_`-alkuiset
ympäristömuuttujat build-vaiheessa, joten käynnistä kehityspalvelin tai build
uudelleen muutoksen jälkeen.

## Backendin käynnistys

Avaa erillinen terminaali ja käynnistä backend `backend`-kansiosta:

```powershell
cd backend
..\venv\Scripts\python.exe -m uvicorn main:app --reload --host localhost --port 8000
```

Backend vastaa osoitteessa `http://localhost:8000` ja sen Swagger UI on
osoitteessa `http://localhost:8000/docs`.

## Kehityspalvelin

Käynnistä frontend frontend-kansiosta:

```powershell
npm run dev
```

Avaa selain osoitteessa `http://localhost:3000`.

Kurssin opetuskieltä voi vaihtaa URL-parametrilla, esimerkiksi
`http://localhost:3000/courses/fast-english-b1-c2?lang=en`. Käyttöliittymän
kieli ja teema tallentuvat selaimen `localStorage`-muistiin.

## Tuotantoversio

```powershell
npm run build
npm run start
```

Tuotantoversio käynnistyy oletuksena osoitteeseen `http://localhost:3000`.

## Tarkastukset

```powershell
npm run lint
npm run typecheck
npm run build
```

Backendin testit ajetaan sovellusrepositorion juuresta:

```powershell
.\venv\Scripts\python.exe -m pytest backend\tests -q
```

## Rakenne

* `app/` sisältää Next.js:n App Router -sivut, layoutit ja reittien
  lataus-, virhe- ja 404-tilat.
* `components/` sisältää käyttöliittymäkomponentit.
* `contexts/` sisältää kielen ja teeman React-kontekstit.
* `lib/` sisältää API-kutsut, tyypit, käännökset ja apufunktiot.

## Vianetsintä

* **Kurssit eivät lataudu:** tarkista, että backend on käynnissä ja että
  `NEXT_PUBLIC_API_BASE_URL` osoittaa samaan porttiin.
* **Väärä teema tai kieli ensimmäisellä latauksella:** selaimen
  `localStorage` on tyhjä tai estetty. Sovellus käyttää silloin oletuksia.
* **Muutit backendin osoitetta:** pysäytä kehityspalvelin ja käynnistä se
  uudelleen, jotta uusi ympäristömuuttuja tulee käyttöön.
