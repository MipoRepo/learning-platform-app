# -*- coding: utf-8 -*-
"""OpenRouter-pohjainen AI-generointi authoring-luonnoksille.

Konfiguraatio ympäristömuuttujista:
- OPENROUTER_API_KEY (vaaditaan live-generointiin)
- OPENROUTER_MODEL (oletus: openai/gpt-4o-mini)
- OPENROUTER_BASE_URL (oletus: https://openrouter.ai/api/v1)

Ilman avainta funktiot nostavat AiNotConfiguredErrorin (409/503-polku
käyttöliittymässä), ja pyynnön voi toteuttaa paikallisesti Claude Code
-istunnossa (silta openrouter-generate-päätteen sijaan).
"""
import json
import os
import urllib.error
import urllib.request
from typing import Any, Dict, List

from pydantic import ValidationError

from schemas import ExamDocument, LessonDetail


class AiNotConfiguredError(RuntimeError):
    pass


class AiGenerationError(RuntimeError):
    pass


def _model() -> str:
    return os.environ.get("OPENROUTER_MODEL", "openai/gpt-4o-mini")


def _chat_completion(messages: List[Dict[str, str]]) -> str:
    """Kutsuu OpenRouterin chat completions -rajapintaa ja palauttaa viestin sisällön."""
    api_key = os.environ.get("OPENROUTER_API_KEY")
    if not api_key:
        raise AiNotConfiguredError(
            "OPENROUTER_API_KEY puuttuu backendin ympäristöstä. "
            "Aseta avain backend/.env-tiedostoon tai ympäristömuuttujaksi, "
            "tai toteuta pyyntö paikallisesti Claude Code -istunnossa (silta)."
        )
    base_url = os.environ.get("OPENROUTER_BASE_URL", "https://openrouter.ai/api/v1").rstrip("/")
    body = json.dumps(
        {"model": _model(), "messages": messages, "temperature": 0.4}
    ).encode("utf-8")
    request = urllib.request.Request(
        f"{base_url}/chat/completions",
        data=body,
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {api_key}",
            "X-Title": "Knowvera",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=120) as response:
            data = json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        detail = ""
        try:
            detail = exc.read().decode("utf-8", errors="ignore")[:500]
        except Exception:
            pass
        raise AiGenerationError(f"OpenRouter HTTP {exc.code}: {detail}") from exc
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as exc:
        raise AiGenerationError(f"OpenRouter-yhteys epäonnistui: {exc}") from exc
    try:
        return data["choices"][0]["message"]["content"]
    except (KeyError, IndexError, TypeError) as exc:
        raise AiGenerationError("OpenRouter-vastaus ei sisältänyt viestiä odotetussa muodossa.") from exc


def _extract_json(text: str) -> Dict[str, Any]:
    stripped = text.strip()
    if stripped.startswith("```"):
        lines = [ln for ln in stripped.splitlines() if not ln.strip().startswith("```")]
        stripped = "\n".join(lines).strip()
    start, end = stripped.find("{"), stripped.rfind("}")
    if start < 0 or end <= start:
        raise AiGenerationError("Mallin vastaus ei sisältänyt JSON-oliota.")
    try:
        return json.loads(stripped[start : end + 1])
    except json.JSONDecodeError as exc:
        raise AiGenerationError(f"Mallin vastaus ei ollut kelvollista JSONia: {exc}") from exc


_BLOCK_FIELDS = (
    "id (merkkijono, esim. b1), type (heading|paragraph|table|callout|image|video|link|"
    "bulletList|numberedList), text (markdown-lite: **lihavointi**, *kursivointi*, "
    "[teksti](url)), level (otsikkotaso 1-3), headers/rows (taulukot), items (listat), "
    "url/alt (media ja linkit), color, bg, font_family, font_size (s|m|l), align "
    "(left|center|right|justify), bold, italic"
)


def _materials_text(payload: Dict[str, Any]) -> str:
    parts = []
    for material in (payload.get("materials") or [])[:3]:
        title = material.get("title", "")
        excerpt = (material.get("excerpt") or "")[:4000]
        parts.append(f"Lähde: {title}\n{excerpt}")
    return "\n\n".join(parts) if parts else "(ei liitettyjä materiaaleja)"


def generate_lesson(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Generoi yhden oppitunnin luonnoksen ja validoi sen LessonDetail-skeemalla."""
    lang = payload.get("language") or "fi"
    lesson_id = payload.get("lesson_id") or "ai-lesson"
    system = (
        "Olet kurssisisällön kirjoittaja. Vastaa VAIN JSON-muodossa, ilman markdown-aitoja. "
        "JSONin muoto: {\"lesson_id\": str, \"language\": str, \"title\": str, "
        "\"estimated_minutes\": int, \"blocks\": [LOHKOT]}. "
        f"LOHKON kentät: {_BLOCK_FIELDS}. Kirjoita sisältö kielellä '{lang}'. "
        "Käytä vain annettujen materiaalien tietoja äläkä keksi lähdeviitteitä."
    )
    user = (
        f"Aihe: {payload.get('topic', '')}\n"
        f"Oppitunnin tunniste: {lesson_id}\n"
        f"Kohdekieli: {lang}\n\nMateriaalit:\n{_materials_text(payload)}"
    )
    last_error: Exception | None = None
    for _attempt in range(2):
        content = _chat_completion(
            [
                {"role": "system", "content": system},
                {"role": "user", "content": user},
            ]
        )
        try:
            data = _extract_json(content)
            data["lesson_id"] = lesson_id
            data["language"] = lang
            return LessonDetail(**data).model_dump(exclude_none=True)
        except (ValidationError, TypeError) as exc:
            last_error = exc
            user += (
                "\n\nEdellinen vastauksesi ei läpäissyt rakennevaatimuksia: "
                f"{str(exc)[:600]}\nKorjaa JSON ja vastaa uudelleen vain JSON."
            )
    raise AiGenerationError(f"Malli ei tuottanut validoitavaa oppituntia kahdella yrityksellä: {last_error}")


def generate_exam(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Generoi koeasiakirjan luonnoksen ja validoi sen ExamDocument-skeemalla."""
    lang = payload.get("language") or "fi"
    exam_id = payload.get("exam_id") or "ai-exam"
    system = (
        "Olet kokeiden laatija. Vastaa VAIN JSON-muodossa, ilman markdown-aitoja. "
        "JSONin muoto: {\"exam_id\": str, \"titles\": {\"fi\": str, \"en\": str}, "
        "\"default_language\": str, \"items\": [ITEMIT]}. "
        "ITEMIN kentät: id (kokonaisluku), kind (heading|instructions|paragraph|question|gap|"
        "table|open|callout|image|video|link|bulletList|numberedList), text, options "
        "(monivalintavaihtoehdot listana), answer (oikea vastaus merkkijonona; monivalinnassa "
        "tasan yhden vaihtoehdon kanssa identtinen), explanation (vastauksen perustelu), "
        "headers/rows/items/url/alt sekä muotoilukentät color,bg,font_family,font_size,align,"
        "bold,italic. Kirjoita sisältö kielellä '" + lang + "'. Varmista, että monivalintatehtävissä "
        "on tasan yksi oikea vastaus."
    )
    user = (
        f"Aihe: {payload.get('topic', '')}\n"
        f"Kokeen tunniste: {exam_id}\n"
        f"Kohdekieli: {lang}\n\nMateriaalit:\n{_materials_text(payload)}"
    )
    last_error: Exception | None = None
    for _attempt in range(2):
        content = _chat_completion(
            [
                {"role": "system", "content": system},
                {"role": "user", "content": user},
            ]
        )
        try:
            data = _extract_json(content)
            data["exam_id"] = exam_id
            data.setdefault("default_language", lang)
            return ExamDocument(**data).model_dump(exclude_none=True)
        except (ValidationError, TypeError) as exc:
            last_error = exc
            user += (
                "\n\nEdellinen vastauksesi ei läpäissyt rakennevaatimuksia: "
                f"{str(exc)[:600]}\nKorjaa JSON ja vastaa uudelleen vain JSON."
            )
    raise AiGenerationError(f"Malli ei tuottanut validoitavaa koetta kahdella yrityksellä: {last_error}")
