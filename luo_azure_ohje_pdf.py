# -*- coding: utf-8 -*-
"""Luo azure-palvelin-asennukset.pdf (vain Pythonin stdlib)."""
import pathlib

OUT = pathlib.Path(__file__).with_name("azure-palvelin-asennukset.pdf")

LINES = [
    ("title", "Oppimisalustan asennus Azure-virtuaalikoneelle (Ubuntu)"),
    ("body", "Ohje Fast English (B1-C2) -kurssin julkaisemiseen omalla Ubuntu-palvelimella. Sovellus koostuu kahdesta osasta: backend (Python/FastAPI, portti 8000) ja frontend (Next.js, portti 3000). Backendin Docker-kuva sisaltaa myos kurssisisallon (content-modules/)."),
    ("h1", "1. Esivaatimukset"),
    ("body", "Sinulla on oltava: Azure-virtuaalikone, jossa ajaa Ubuntu (esim. 24.04), SSH-yhteys koneeseen, GitHub-tili ja oikeudet MipoRepo/learning-platform-app -repositorioon."),
    ("h1", "2. Asenna tyokalut palvelimelle"),
    ("body", "Kirjaudu palvelimelle SSH:lla ja paivita paketit:"),
    ("code", "sudo apt update"),
    ("code", "sudo apt install -y docker.io git curl"),
    ("code", "sudo systemctl enable --now docker"),
    ("code", "docker --version"),
    ("body", "Frontend tarvitsee Node 22:n. Ubuntu-pakettien Node saattaa olla vanhempi, joten asenna se virallisesta NodeSource-lahteesta:"),
    ("code", "curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -"),
    ("code", "sudo apt install -y nodejs"),
    ("code", "node --version           # tuloksen tulee olla v22.x"),
    ("h1", "3. Hae sovellus palvelimelle"),
    ("code", "git clone https://github.com/MipoRepo/learning-platform-app.git"),
    ("code", "cd learning-platform-app"),
    ("body", "Varmista, etta main-haara sisaltaa kurssin (pull request on mergattu) ja etta kansio content-modules/fast-english-b1-c2 on olemassa:"),
    ("code", "git pull"),
    ("code", "ls content-modules/fast-english-b1-c2"),
    ("h1", "4. Kaynnista backend Docker-kontissa"),
    ("code", "docker build -t learning-platform-backend ."),
    ("code", "docker run -d --name lp-backend --restart unless-stopped \\"),
    ("code", "  -p 8000:8000 \\"),
    ("code", "  -e LEARNING_PLATFORM_STORAGE=sqlite \\"),
    ("code", "  -e LEARNING_PLATFORM_CORS_ORIGINS=http://<PALVELIMESI_IP>:3000 \\"),
    ("code", "  learning-platform-backend"),
    ("body", "Korvaa <PALVELIMESI_IP> virtuaalikoneesi julkisella IP-osoitteella. Kontti kuuntelee porttia 8000 (ymparistomuuttuja PORT voi yliajaa sen)."),
    ("h1", "5. Rakenna ja kaynnista frontend"),
    ("code", "cd frontend"),
    ("code", "npm ci"),
    ("code", "NEXT_PUBLIC_API_BASE_URL=http://<PALVELIMESI_IP>:8000 npm run build"),
    ("code", "nohup npm run start > /tmp/frontend.log 2>&1 &"),
    ("body", "Huom: NEXT_PUBLIC_-alkuiset muuttujat upotetaan koodiin jo build-vaiheessa, joten osoite on asetettava ennen npm run build -komentoa. Kaynnistys nohupilla riittaa ensimmaiseen testaukseen; pysyvampaan kayttoon suositellaan systemd-palvelua tai pm2:ta."),
    ("h1", "6. Avaa palomuuri (Azure NSG) ja tarkista"),
    ("body", "Luo Azuren verkkorajoitteen (NSG) saantree ryhmat (inbound security rules): SSH 22 (oma IP-alueesi), 3000 (HTTP frontend) ja 8000 (HTTP backend). Ensimmaiseen testaukseen riittaa, etta SSH toimii ja portit 3000/8000 ovat auki IP-osoitteestasi."),
    ("code", "curl http://localhost:8000/api/health"),
    ("code", "python3 ../scripts/smoke_test.py --base-url http://localhost:8000"),
    ("body", "Avaa selaimessa http://<PALVELIMESI_IP>:3000 - kurssin Fast English (B1-C2) pitaa nakya kurssilistassa ja oppituntien aueta."),
    ("h1", "7. Huomioitavaa"),
    ("body", "SQLite riittaa alkuun yhdella palvelimella. Tieto katoaa, jos kontti luodaan uusiksi ilman volumea. Varsinaiseen julkaisuun kaytetaan PostgreSQLia: LEARNING_PLATFORM_STORAGE=postgres, LEARNING_PLATFORM_DATABASE_URL (liite ?sslmode=require) seka LEARNING_PLATFORM_CORS_ORIGINS."),
    ("body", "Domain ja TLS (https) lisataan myohemmin kanteishalvauksen (esim. nginx tai Caddy) kautta. Silloin frontendin ja backendin osoitteet voidaan piilottaa yhden portin 443 taakse."),
    ("body", "Paivitys myohemmin: git pull, rakenna kuva uudelleen (docker build), kaynnista kontti uudelleen, rakenna frontend uudelleen ja aja savutesti (scripts/smoke_test.py)."),
    ("note", "Versio: 1.0 - 2026-12-09. Laadittu kurssituotannon hubissa (00-learning-platform-course-materials), sovellus: MipoRepo/learning-platform-app."),
]

PAGE_W, PAGE_H, MARGIN = 595, 842, 50
CW = PAGE_W - 2 * MARGIN
FONTS = {
    "title": ("F2", 20, 26),
    "h1": ("F2", 14, 20),
    "body": ("F1", 11, 15),
    "code": ("F3", 9, 13),
    "note": ("F1", 9, 13),
}

def esc(s):
    return s.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")

def wrap(text, n):
    out, cur = [], ""
    for w in text.split():
        if len(cur) + len(w) + 1 <= n:
            cur = (cur + " " + w).strip()
        else:
            out.append(cur)
            cur = w
    if cur:
        out.append(cur)
    return out or [""]

pages = [[]]
y = PAGE_H - MARGIN
for style, text in LINES:
    font, size, leading = FONTS.get(style, FONTS["body"])
    if style in ("title", "h1"):
        y -= 10
    maxc = int(CW / (size * 0.55)) if style != "code" else int(CW / (size * 0.62))
    for raw in text.split("\n"):
        wrapped = [raw] if style == "code" and len(raw) <= maxc else wrap(raw, maxc)
        for line in wrapped:
            if y < MARGIN + leading:
                pages.append([])
                y = PAGE_H - MARGIN
            pages[-1].append(f"BT /{font} {size} Tf 1 0 0 1 {MARGIN} {y:.0f} Tm ({esc(line)}) Tj ET")
            y -= leading
    y -= 6

objects = {
    1: "<< /Type /Catalog /Pages 2 0 R >>",
    3: "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    4: "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
    5: "<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>",
}
kids = []
for i, page_lines in enumerate(pages):
    content = "\n".join(page_lines).encode("latin-1", "replace")
    cid, pid = 6 + 2 * i, 7 + 2 * i
    kids.append(pid)
    objects[cid] = (f"<< /Length {len(content)} >>\nstream\n".encode("latin-1")
                    + content + b"\nendstream")
    objects[pid] = (f"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents {cid} 0 R "
                    "/Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> >>")
objects[2] = "<< /Type /Pages /Kids [" + " ".join(f"{k} 0 R" for k in kids) + f"] /Count {len(kids)} >>"

out = bytearray(b"%PDF-1.4\n")
offsets = {}
for num in sorted(objects):
    offsets[num] = len(out)
    body = objects[num] if isinstance(objects[num], bytes) else objects[num].encode("latin-1", "replace")
    out += f"{num} 0 obj\n".encode() + body + b"\nendobj\n"
xref = len(out)
n = max(objects) + 1
out += f"xref\n0 {n}\n0000000000 65535 f \n".encode()
for num in range(1, n):
    out += f"{offsets[num]:010d} 00000 n \n".encode()
out += f"trailer\n<< /Size {n} /Root 1 0 R >>\nstartxref\n{xref}\n%%EOF\n".encode()
OUT.write_bytes(bytes(out))
print("Kirjoitettu:", OUT)
