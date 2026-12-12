# -*- coding: utf-8 -*-
"""Sisällöntuotannon (authoring) HTTP-rajapinnat.

Reitit: /api/authoring/courses[...], /api/authoring/exams[...] ja
/api/authoring/ai-requests[...] (OpenRouter-generointi + Claude Code -silta).
"""
import os
from pathlib import Path
from typing import Any, Dict, Optional

from fastapi import APIRouter, Body, HTTPException, Query
from pydantic import ValidationError

from ai_generation import (
    AiGenerationError,
    AiNotConfiguredError,
    _model,
    generate_exam,
    generate_lesson,
)
from content_authoring import (
    AuthoringConflict,
    AuthoringNotFound,
    AuthoringValidation,
    DraftStore,
)
from schemas import AiGenerationRequest

BASE_DIR = Path(__file__).resolve().parent.parent
CONTENT_DIR = BASE_DIR / "content-modules"
DRAFTS_DIR = Path(
    os.environ.get("LEARNING_PLATFORM_DRAFTS_DIR", str(BASE_DIR / "content-drafts"))
)

router = APIRouter(prefix="/api/authoring", tags=["authoring"])


def get_store() -> DraftStore:
    return DraftStore(Path(os.environ.get("LEARNING_PLATFORM_DRAFTS_DIR", str(DRAFTS_DIR))), CONTENT_DIR)


def _http_error(exc: Exception) -> HTTPException:
    if isinstance(exc, AuthoringNotFound):
        return HTTPException(status_code=404, detail=str(exc))
    if isinstance(exc, AuthoringConflict):
        return HTTPException(status_code=409, detail=str(exc))
    if isinstance(exc, (AuthoringValidation, ValidationError)):
        return HTTPException(status_code=422, detail=str(exc)[:2000])
    return HTTPException(status_code=500, detail=str(exc))


# ---------- Kurssit ----------

@router.get("/courses")
def list_courses():
    return get_store().list_courses()


@router.post("/courses", status_code=201)
def create_course(payload: Dict[str, Any] = Body(...)):
    try:
        manifest = get_store().create_course(payload)
    except (AuthoringConflict, AuthoringValidation, ValidationError) as exc:
        raise _http_error(exc) from exc
    return manifest.model_dump(exclude_none=True)


@router.get("/courses/{course_id}")
def get_course(course_id: str):
    try:
        manifest = get_store().get_course(course_id)
    except (AuthoringNotFound, AuthoringValidation) as exc:
        raise _http_error(exc) from exc
    return manifest.model_dump(exclude_none=True)


@router.put("/courses/{course_id}")
def save_course(course_id: str, payload: Dict[str, Any] = Body(...)):
    try:
        manifest = get_store().save_manifest(course_id, payload)
    except (AuthoringNotFound, AuthoringValidation, ValidationError) as exc:
        raise _http_error(exc) from exc
    return manifest.model_dump(exclude_none=True)


@router.get("/courses/{course_id}/lessons/{lesson_id}")
def get_lesson(course_id: str, lesson_id: str, lang: str = Query(default="fi")):
    try:
        return get_store().get_lesson(course_id, lesson_id, lang)
    except (AuthoringNotFound, AuthoringValidation) as exc:
        raise _http_error(exc) from exc


@router.put("/courses/{course_id}/lessons/{lesson_id}")
def save_lesson(course_id: str, lesson_id: str, payload: Dict[str, Any] = Body(...), lang: str = Query(default="fi")):
    try:
        return get_store().save_lesson(course_id, lesson_id, lang, payload)
    except (AuthoringNotFound, AuthoringValidation, ValidationError) as exc:
        raise _http_error(exc) from exc


@router.post("/courses/{course_id}/modules", status_code=201)
def add_module(course_id: str, payload: Dict[str, Any] = Body(...)):
    try:
        manifest = get_store().add_module(course_id, payload.get("module_id", ""), payload.get("titles") or {})
    except (AuthoringNotFound, AuthoringConflict, AuthoringValidation) as exc:
        raise _http_error(exc) from exc
    return manifest.model_dump(exclude_none=True)


@router.post("/courses/{course_id}/lessons", status_code=201)
def add_lesson(course_id: str, payload: Dict[str, Any] = Body(...)):
    try:
        module_id = payload.get("module_id", "")
        manifest = get_store().add_lesson(course_id, module_id, payload)
    except (AuthoringNotFound, AuthoringConflict, AuthoringValidation, ValidationError) as exc:
        raise _http_error(exc) from exc
    return manifest.model_dump(exclude_none=True)


@router.delete("/courses/{course_id}/lessons/{lesson_id}")
def delete_lesson(course_id: str, lesson_id: str):
    try:
        manifest = get_store().delete_lesson(course_id, lesson_id)
    except (AuthoringNotFound, AuthoringValidation) as exc:
        raise _http_error(exc) from exc
    return manifest.model_dump(exclude_none=True)


@router.delete("/courses/{course_id}/modules/{module_id}")
def delete_module(course_id: str, module_id: str):
    try:
        manifest = get_store().delete_module(course_id, module_id)
    except (AuthoringNotFound, AuthoringValidation) as exc:
        raise _http_error(exc) from exc
    return manifest.model_dump(exclude_none=True)


@router.post("/courses/{course_id}/lessons/{lesson_id}/copy-language")
def copy_lesson_language(course_id: str, lesson_id: str, payload: Dict[str, Any] = Body(...)):
    try:
        return get_store().copy_lesson_language(
            course_id, lesson_id, payload.get("from_lang", "fi"), payload.get("to_lang", "en")
        )
    except (AuthoringNotFound, AuthoringValidation, ValidationError) as exc:
        raise _http_error(exc) from exc


@router.post("/courses/{course_id}/review")
def review_course(course_id: str):
    try:
        manifest = get_store().set_status(course_id, "review")
    except (AuthoringNotFound, AuthoringValidation) as exc:
        raise _http_error(exc) from exc
    return manifest.model_dump(exclude_none=True)


@router.post("/courses/{course_id}/approve")
def approve_course(course_id: str):
    try:
        manifest = get_store().set_status(course_id, "approved")
    except (AuthoringNotFound, AuthoringValidation) as exc:
        raise _http_error(exc) from exc
    return manifest.model_dump(exclude_none=True)


@router.post("/courses/{course_id}/publish")
def publish_course(course_id: str):
    try:
        return get_store().publish(course_id)
    except (AuthoringNotFound, AuthoringValidation, ValidationError) as exc:
        raise _http_error(exc) from exc


# ---------- Kokeet ----------

@router.get("/exams")
def list_exams():
    return get_store().list_exams()


@router.get("/exams/{exam_id}")
def get_exam(exam_id: str):
    try:
        return get_store().get_exam(exam_id)
    except (AuthoringNotFound, AuthoringValidation, ValidationError) as exc:
        raise _http_error(exc) from exc


@router.put("/exams/{exam_id}")
def save_exam(exam_id: str, payload: Dict[str, Any] = Body(...)):
    try:
        return get_store().save_exam(exam_id, payload)
    except (AuthoringNotFound, AuthoringValidation, ValidationError) as exc:
        raise _http_error(exc) from exc


@router.post("/exams/{exam_id}/publish")
def publish_exam(exam_id: str):
    try:
        return get_store().publish_exam(exam_id)
    except (AuthoringNotFound, AuthoringValidation, ValidationError) as exc:
        raise _http_error(exc) from exc


# ---------- AI-pyynnöt (OpenRouter + Claude Code -silta) ----------

@router.post("/ai-requests", status_code=201)
def create_ai_request(payload: Dict[str, Any] = Body(...)):
    try:
        request = AiGenerationRequest(**payload)
    except ValidationError as exc:
        raise _http_error(exc) from exc
    record = get_store().create_ai_request(request.model_dump(exclude_none=True))
    return record


@router.get("/ai-requests/{request_id}")
def get_ai_request(request_id: str):
    try:
        return get_store().get_ai_request(request_id)
    except (AuthoringNotFound, AuthoringValidation) as exc:
        raise _http_error(exc) from exc


@router.post("/ai-requests/{request_id}/generate")
def generate_ai_request(request_id: str):
    """Ajaa OpenRouter-generoinnin pyynnölle ja tallentaa tuloksen luonnokseksi."""
    store = get_store()
    try:
        record = store.get_ai_request(request_id)
    except (AuthoringNotFound, AuthoringValidation) as exc:
        raise _http_error(exc) from exc
    if record.get("status") == "done":
        return record
    payload: Dict[str, Any] = record.get("payload") or {}
    kind = record.get("kind") or payload.get("kind", "")
    try:
        if kind == "course-lesson":
            course_id = payload.get("course_id")
            lesson_id = payload.get("lesson_id")
            lang = payload.get("language") or "fi"
            if not course_id or not lesson_id:
                raise AuthoringValidation("Kurssi-oppituntigenerointi vaatii course_id- ja lesson_id-kentät.")
            lesson = generate_lesson(payload)
            store.save_lesson(course_id, lesson_id, lang, lesson)
            return store.update_ai_request(
                request_id, status="done", generated_by=f"openrouter:{_model()}",
                course_id=course_id, lesson_id=lesson_id, error=None,
            )
        if kind == "exam":
            exam_id = payload.get("exam_id")
            if not exam_id:
                raise AuthoringValidation("Koegenerointi vaatii exam_id-kentän.")
            doc = generate_exam(payload)
            store.save_exam(exam_id, doc)
            return store.update_ai_request(
                request_id, status="done", generated_by=f"openrouter:{_model()}",
                exam_id=exam_id, error=None,
            )
        raise AuthoringValidation(f"Tuntematon AI-pyyntötyyppi: {kind!r}")
    except AiNotConfiguredError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except AiGenerationError as exc:
        store.update_ai_request(request_id, status="failed", error=str(exc)[:2000])
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    except (AuthoringNotFound, AuthoringValidation, ValidationError) as exc:
        raise _http_error(exc) from exc


@router.post("/ai-requests/{request_id}/complete")
def complete_ai_request(request_id: str, payload: Dict[str, Any] = Body(...)):
    """Claude Code -sillan valmistumisilmoitus: istunto tallensi luonnoksen suoraan drafts-alueelle."""
    changes: Dict[str, Any] = {"status": "done", "generated_by": payload.get("generated_by") or "claude-code (demo)", "error": None}
    for key in ("course_id", "lesson_id", "exam_id"):
        if payload.get(key):
            changes[key] = payload[key]
    try:
        return get_store().update_ai_request(request_id, **changes)
    except (AuthoringNotFound, AuthoringValidation) as exc:
        raise _http_error(exc) from exc
