# Backendin tuotantokuva. Kuva sisältää vain ajoympäristön riippuvuudet,
# backend-koodin ja kurssisisällöt. Salaisuudet annetaan vasta ajonaikaisina
# ympäristömuuttujina, joten niitä ei koskaan kopioida kuvaan.
FROM python:3.11-slim AS runtime

# Estetään .pyc-tiedostojen synty ja varmistetaan, että lokit tulostuvat heti.
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PORT=8000

# Luodaan erillinen käyttäjä, jolla sovellus ajetaan. Juurikäyttäjänä ajaminen
# olisi tarpeeton tietoturvariski kontissa.
RUN groupadd --system app \
    && useradd --system --gid app --create-home app

WORKDIR /app

# Asennetaan riippuvuudet ensin, jotta Docker voi hyödyntää kerrosvälimuistia.
COPY backend/requirements.txt backend/requirements.txt
RUN pip install --no-cache-dir --upgrade pip \
    && pip install --no-cache-dir -r backend/requirements.txt

# Kopioidaan sovelluskoodi ja kurssisisältö. data/-hakemistoa ei kopioida,
# koska paikallinen edistymistiedosto ei kuulu julkaistavaan kuvaan.
COPY backend/ backend/
COPY content-modules/ content-modules/

# Luodaan kirjoitettava datahakemisto SQLite-varatietä ja JSON-varmuuskopiota
# varten. Pilvessä tallennus on yleensä PostgreSQL, mutta varatien on toimittava.
RUN mkdir -p /app/data \
    && chown -R app:app /app

USER app

WORKDIR /app/backend

# Dokumentoidaan kuunneltava portti. Pilvipalvelu voi ohittaa sen PORT-muuttujalla.
EXPOSE 8000

# Terveystarkistus käyttää vain Pythonin standardikirjastoa, joten kuvaan ei
# tarvita curl-työkalua. Tarkistus epäonnistuu, jos /api/health ei vastaa.
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD python -c "import os, urllib.request; urllib.request.urlopen(f\"http://localhost:{os.environ.get('PORT', '8000')}/api/health\", timeout=4)"

# Käynnistetään Uvicorn kuuntelemaan kaikkia verkkorajapintoja. Kontin sisällä
# on pakko käyttää osoitetta 0.0.0.0, jotta pilvipalvelun liikenne ohjautuu perille.
CMD ["sh", "-c", "uvicorn main:app --host 0.0.0.0 --port ${PORT:-8000}"]
