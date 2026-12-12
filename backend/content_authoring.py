# -*- coding: utf-8 -*-
"""Tiedostopohjainen sisällöntuotannon tallennus (drafts + julkaisu).

DraftStore säilyttää kurssiluonnokset `content-drafts/<course-id>/`-kansioissa
samassa pakettirakenteessa kuin julkaistut `content-modules/`-paketit, ja
julkaisu kopioi validoidun paketin atomisesti julkaisukansioon.
"""
import json
import re
import shutil
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

from pydantic import ValidationError

from schemas import CourseManifest, ExamDocument, LessonDetail, LessonReference, ModuleInfo

_SLUG_RE = re.compile(r"^[a-z0-9][a-z0-9_-]{0,63}$")
_ALLOWED_LANGS = {"fi", "en"}


class AuthoringNotFound(LookupError):
    pass


class AuthoringConflict(RuntimeError):
    pass


class AuthoringValidation(ValueError):
    pass


def _check_id(value: str, kind: str) -> str:
    if not _SLUG_RE.match(value or ""):
        raise AuthoringValidation(f"Virheellinen {kind}-tunniste: {value!r}")
    return value


def _check_lang(lang: str) -> str:
    if lang not in _ALLOWED_LANGS:
        raise AuthoringValidation(f"Virheellinen kielikoodi: {lang!r} (sallitut: fi, en)")
    return lang


def _atomic_write_json(path: Path, data: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(path.suffix + f".tmp-{uuid.uuid4().hex[:8]}")
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    tmp.replace(path)


def _read_json(path: Path) -> Any:
    return json.loads(path.read_text(encoding="utf-8"))


def _validate(model_cls, data: Any, what: str):
    try:
        return model_cls(**data)
    except (ValidationError, TypeError) as exc:
        raise AuthoringValidation(f"{what} ei läpäissyt skeemavalidointia: {exc}") from exc


class DraftStore:
    """Kurssipakettien luonnosten ja julkaisujen tiedostotallennus."""

    def __init__(self, drafts_dir: Path, content_dir: Path):
        self.drafts_dir = Path(drafts_dir)
        self.content_dir = Path(content_dir)

    # ---------- polkuapurit ----------

    def _draft_dir(self, course_id: str) -> Path:
        return self.drafts_dir / _check_id(course_id, "kurssi")

    def _published_dir(self, course_id: str) -> Path:
        return self.content_dir / _check_id(course_id, "kurssi")

    def _exams_drafts_dir(self) -> Path:
        return self.drafts_dir / "exams"

    def _exams_published_dir(self) -> Path:
        return self.content_dir / "exams"

    def _requests_dir(self) -> Path:
        return self.drafts_dir / "_ai-requests"

    def _load_manifest(self, course_dir: Path) -> CourseManifest:
        path = course_dir / "course.json"
        if not path.exists():
            raise AuthoringNotFound(f"Kurssia '{course_dir.name}' ei löytynyt.")
        return _validate(CourseManifest, _read_json(path), "Kurssin manifesti")  # type: ignore[arg-type]

    def _save_manifest(self, course_dir: Path, manifest: CourseManifest) -> None:
        _atomic_write_json(course_dir / "course.json", manifest.model_dump(exclude_none=True))

    @staticmethod
    def _find_ref(manifest: CourseManifest, lesson_id: str):
        for module in manifest.modules:
            for ref in module.lessons:
                if ref.lesson_id == lesson_id:
                    return module, ref
        return None, None

    def ensure_draft(self, course_id: str) -> Path:
        """Palauttaa luonnoskansion; kopioi julkaistusta jos luonnosta ei ole (copy-on-write)."""
        draft_dir = self._draft_dir(course_id)
        if (draft_dir / "course.json").exists():
            return draft_dir
        published_dir = self._published_dir(course_id)
        if (published_dir / "course.json").exists():
            if draft_dir.exists():
                shutil.rmtree(draft_dir)
            shutil.copytree(published_dir, draft_dir)
            return draft_dir
        raise AuthoringNotFound(f"Kurssia '{course_id}' ei löytynyt (ei luonnosta eikä julkaistua).")

    # ---------- kurssit ----------

    def list_courses(self) -> List[Dict[str, Any]]:
        result: Dict[str, Dict[str, Any]] = {}
        if self.content_dir.exists():
            for manifest_path in sorted(self.content_dir.glob("*/course.json")):
                try:
                    manifest = CourseManifest(**_read_json(manifest_path))
                except Exception:
                    continue
                result[manifest.course_id] = {
                    "course_id": manifest.course_id,
                    "titles": manifest.titles,
                    "status": manifest.status or "published",
                    "draft": False,
                }
        if self.drafts_dir.exists():
            for manifest_path in sorted(self.drafts_dir.glob("*/course.json")):
                try:
                    manifest = CourseManifest(**_read_json(manifest_path))
                except Exception:
                    continue
                result[manifest.course_id] = {
                    "course_id": manifest.course_id,
                    "titles": manifest.titles,
                    "status": manifest.status or "draft",
                    "draft": True,
                }
        return [result[key] for key in sorted(result)]

    def create_course(self, data: Dict[str, Any]) -> CourseManifest:
        course_id = _check_id(str(data.get("course_id", "")), "kurssi")
        if (self._draft_dir(course_id) / "course.json").exists() or (
            self._published_dir(course_id) / "course.json"
        ).exists():
            raise AuthoringConflict(f"Kurssi '{course_id}' on jo olemassa.")
        manifest = CourseManifest(
            course_id=course_id,
            available_languages=data.get("available_languages") or ["fi"],
            default_language=data.get("default_language") or "fi",
            titles=data.get("titles") or {"fi": ""},
            descriptions=data.get("descriptions") or {"fi": ""},
            estimated_hours=int(data.get("estimated_hours") or 0),
            modules=data.get("modules") or [],
            status="draft",
            doc_bg=data.get("doc_bg"),
            sources=data.get("sources"),
        )
        self._save_manifest(self._draft_dir(course_id), manifest)
        return manifest

    def get_course(self, course_id: str) -> CourseManifest:
        return self._load_manifest(self.ensure_draft(course_id))

    def save_manifest(self, course_id: str, data: Dict[str, Any]) -> CourseManifest:
        draft_dir = self.ensure_draft(course_id)
        existing = self._load_manifest(draft_dir)
        manifest = _validate(CourseManifest, data, "Kurssin manifesti")
        manifest.course_id = course_id
        if manifest.status is None:
            manifest.status = existing.status
        self._save_manifest(draft_dir, manifest)
        return manifest

    def set_status(self, course_id: str, status: str) -> CourseManifest:
        draft_dir = self.ensure_draft(course_id)
        manifest = self._load_manifest(draft_dir)
        manifest.status = status
        self._save_manifest(draft_dir, manifest)
        return manifest

    # ---------- oppitunnit ----------

    def get_lesson(self, course_id: str, lesson_id: str, lang: str) -> Dict[str, Any]:
        _check_lang(lang)
        draft_dir = self.ensure_draft(course_id)
        manifest = self._load_manifest(draft_dir)
        _module, ref = self._find_ref(manifest, lesson_id)
        if ref is None:
            raise AuthoringNotFound(f"Oppituntia '{lesson_id}' ei löytynyt kurssista '{course_id}'.")
        rel = ref.files.get(lang)
        if not rel:
            raise AuthoringNotFound(f"Oppitunnille '{lesson_id}' ei ole sisältöä kielellä '{lang}'.")
        path = draft_dir / rel
        if not path.exists():
            raise AuthoringNotFound(f"Oppituntitiedostoa '{rel}' ei löytynyt.")
        return _validate(LessonDetail, _read_json(path), "Oppitunti").model_dump(exclude_none=True)

    def save_lesson(self, course_id: str, lesson_id: str, lang: str, data: Dict[str, Any]) -> Dict[str, Any]:
        _check_lang(lang)
        draft_dir = self.ensure_draft(course_id)
        manifest = self._load_manifest(draft_dir)
        module, ref = self._find_ref(manifest, lesson_id)
        if ref is None:
            raise AuthoringNotFound(f"Oppituntia '{lesson_id}' ei löytynyt kurssista '{course_id}'.")
        lesson = _validate(LessonDetail, data, "Oppitunti")
        lesson.lesson_id = lesson_id
        lesson.language = lang
        if lang not in ref.files:
            ref.files[lang] = f"{lang}/{module.module_id}/{lesson_id}.json"
            self._save_manifest(draft_dir, manifest)
        _atomic_write_json(draft_dir / ref.files[lang], lesson.model_dump(exclude_none=True))
        return lesson.model_dump(exclude_none=True)

    def add_module(self, course_id: str, module_id: str, titles: Dict[str, str]) -> CourseManifest:
        _check_id(module_id, "moduuli")
        draft_dir = self.ensure_draft(course_id)
        manifest = self._load_manifest(draft_dir)
        if any(m.module_id == module_id for m in manifest.modules):
            raise AuthoringConflict(f"Moduuli '{module_id}' on jo olemassa.")
        order = (max((m.order for m in manifest.modules), default=0) + 1)
        manifest.modules.append(ModuleInfo(module_id=module_id, order=order, titles=titles or {}, lessons=[]))
        self._save_manifest(draft_dir, manifest)
        return manifest

    def add_lesson(self, course_id: str, module_id: str, payload: Dict[str, Any]) -> CourseManifest:
        _check_id(module_id, "moduuli")
        lesson_id = _check_id(str(payload.get("lesson_id", "")), "oppitunti")
        lang = _check_lang(str(payload.get("language") or "fi"))
        draft_dir = self.ensure_draft(course_id)
        manifest = self._load_manifest(draft_dir)
        module = next((m for m in manifest.modules if m.module_id == module_id), None)
        if module is None:
            raise AuthoringNotFound(f"Moduulia '{module_id}' ei löytynyt kurssista '{course_id}'.")
        _m, existing = self._find_ref(manifest, lesson_id)
        if existing is not None:
            raise AuthoringConflict(f"Oppitunti '{lesson_id}' on jo olemassa.")
        titles = payload.get("titles") or {lang: payload.get("title", "")}
        rel = f"{lang}/{module_id}/{lesson_id}.json"
        ref = LessonReference(
            lesson_id=lesson_id,
            order=len(module.lessons) + 1,
            titles=titles,
            files={lang: rel},
            estimated_minutes=int(payload.get("estimated_minutes") or 30),
        )
        module.lessons.append(ref)
        self._save_manifest(draft_dir, manifest)
        lesson = LessonDetail(
            lesson_id=lesson_id,
            language=lang,
            title=payload.get("title") or titles.get(lang, ""),
            estimated_minutes=ref.estimated_minutes,
            blocks=payload.get("blocks") or [],
        )
        _atomic_write_json(draft_dir / rel, lesson.model_dump(exclude_none=True))
        return manifest

    def delete_lesson(self, course_id: str, lesson_id: str) -> CourseManifest:
        draft_dir = self.ensure_draft(course_id)
        manifest = self._load_manifest(draft_dir)
        module, ref = self._find_ref(manifest, lesson_id)
        if ref is None:
            raise AuthoringNotFound(f"Oppituntia '{lesson_id}' ei löytynyt kurssista '{course_id}'.")
        module.lessons = [r for r in module.lessons if r.lesson_id != lesson_id]
        self._save_manifest(draft_dir, manifest)
        for rel in ref.files.values():
            path = draft_dir / rel
            if path.exists():
                path.unlink()
        return manifest

    def delete_module(self, course_id: str, module_id: str) -> CourseManifest:
        _check_id(module_id, "moduuli")
        draft_dir = self.ensure_draft(course_id)
        manifest = self._load_manifest(draft_dir)
        module = next((m for m in manifest.modules if m.module_id == module_id), None)
        if module is None:
            raise AuthoringNotFound(f"Moduulia '{module_id}' ei löytynyt kurssista '{course_id}'.")
        files = []
        for ref in module.lessons:
            files.extend(ref.files.values())
        manifest.modules = [m for m in manifest.modules if m.module_id != module_id]
        self._save_manifest(draft_dir, manifest)
        for rel in files:
            path = draft_dir / rel
            if path.exists():
                path.unlink()
        return manifest

    def copy_lesson_language(self, course_id: str, lesson_id: str, from_lang: str, to_lang: str) -> Dict[str, Any]:
        _check_lang(from_lang)
        _check_lang(to_lang)
        lesson = self.get_lesson(course_id, lesson_id, from_lang)
        lesson["language"] = to_lang
        return self.save_lesson(course_id, lesson_id, to_lang, lesson)

    def publish(self, course_id: str) -> Dict[str, Any]:
        draft_dir = self.ensure_draft(course_id)
        manifest = self._load_manifest(draft_dir)
        # Validoi koko paketti ennen kopiointia
        for module in manifest.modules:
            for ref in module.lessons:
                for lang, rel in ref.files.items():
                    path = draft_dir / rel
                    if not path.exists():
                        raise AuthoringValidation(f"Julkaisu estetty: puuttuva oppituntitiedosto {rel}.")
                    _validate(LessonDetail, _read_json(path), f"Oppitunti {ref.lesson_id}")
        published = manifest.model_copy(update={"status": "published"})
        tmp_dir = self.content_dir / f".tmp-{course_id}-{uuid.uuid4().hex[:8]}"
        if tmp_dir.exists():
            shutil.rmtree(tmp_dir)
        shutil.copytree(draft_dir, tmp_dir)
        self._save_manifest(tmp_dir, published)
        target = self._published_dir(course_id)
        self.content_dir.mkdir(parents=True, exist_ok=True)
        trash_dir = None
        if target.exists():
            trash_dir = self.content_dir / f".trash-{course_id}-{uuid.uuid4().hex[:8]}"
            target.rename(trash_dir)
        tmp_dir.rename(target)
        if trash_dir is not None:
            shutil.rmtree(trash_dir, ignore_errors=True)
        return {"course_id": course_id, "status": "published"}

    # ---------- kokeet ----------

    def _exam_draft_path(self, exam_id: str) -> Path:
        return self._exams_drafts_dir() / f"{_check_id(exam_id, 'koe')}.json"

    def _exam_published_path(self, exam_id: str) -> Path:
        return self._exams_published_dir() / f"{_check_id(exam_id, 'koe')}.json"

    def list_exams(self) -> List[Dict[str, Any]]:
        result: Dict[str, Dict[str, Any]] = {}
        for base, is_draft in ((self._exams_published_dir(), False), (self._exams_drafts_dir(), True)):
            if base.exists():
                for path in sorted(base.glob("*.json")):
                    try:
                        doc = ExamDocument(**_read_json(path))
                    except Exception:
                        continue
                    result[doc.exam_id] = {
                        "exam_id": doc.exam_id,
                        "titles": doc.titles,
                        "status": doc.status or ("draft" if is_draft else "published"),
                        "draft": is_draft,
                    }
        return [result[key] for key in sorted(result)]

    def get_exam(self, exam_id: str) -> Dict[str, Any]:
        draft_path = self._exam_draft_path(exam_id)
        if not draft_path.exists():
            published_path = self._exam_published_path(exam_id)
            if not published_path.exists():
                raise AuthoringNotFound(f"Koetta '{exam_id}' ei löytynyt.")
            draft_path.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(published_path, draft_path)
        return _validate(ExamDocument, _read_json(draft_path), "Koeasiakirja").model_dump(exclude_none=True)

    def save_exam(self, exam_id: str, data: Dict[str, Any]) -> Dict[str, Any]:
        doc = _validate(ExamDocument, data, "Koeasiakirja")
        doc.exam_id = exam_id
        if doc.status is None:
            doc.status = "draft"
        _atomic_write_json(self._exam_draft_path(exam_id), doc.model_dump(exclude_none=True))
        return doc.model_dump(exclude_none=True)

    def publish_exam(self, exam_id: str) -> Dict[str, Any]:
        doc_dict = self.get_exam(exam_id)
        doc = _validate(ExamDocument, doc_dict, "Koeasiakirja")
        published = doc.model_copy(update={"status": "published"})
        _atomic_write_json(self._exam_published_path(exam_id), published.model_dump(exclude_none=True))
        return {"exam_id": exam_id, "status": "published"}

    # ---------- AI-pyynnöt (Claude Code -silta + OpenRouter) ----------

    def create_ai_request(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        record = {
            "id": f"ai-{uuid.uuid4().hex[:12]}",
            "kind": payload.get("kind", ""),
            "status": "pending",
            "payload": payload,
            "generated_by": None,
            "course_id": payload.get("course_id"),
            "lesson_id": payload.get("lesson_id"),
            "exam_id": payload.get("exam_id"),
            "error": None,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        _atomic_write_json(self._requests_dir() / f"{record['id']}.json", record)
        return record

    def get_ai_request(self, request_id: str) -> Dict[str, Any]:
        path = self._requests_dir() / f"{_check_id(request_id, 'AI-pyyntö')}.json"
        if not path.exists():
            raise AuthoringNotFound(f"AI-pyyntöä '{request_id}' ei löytynyt.")
        return _read_json(path)

    def update_ai_request(self, request_id: str, **changes: Any) -> Dict[str, Any]:
        record = self.get_ai_request(request_id)
        record.update(changes)
        _atomic_write_json(self._requests_dir() / f"{record['id']}.json", record)
        return record
