# Sisällöntuotannon (authoring) API:n testit: drafts -> review -> publish -ketju.
import sys
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

import pytest
from fastapi.testclient import TestClient

import ai_generation
import authoring_api
import main

client = TestClient(main.app)


@pytest.fixture
def authoring_env(tmp_path, monkeypatch):
    """Ohjaa sekä julkaisu- että drafts-kansiot testin tilapäishakemistoihin."""
    content_dir = tmp_path / "content-modules"
    drafts_dir = tmp_path / "content-drafts"
    content_dir.mkdir(parents=True)
    monkeypatch.setattr(authoring_api, "CONTENT_DIR", content_dir)
    monkeypatch.setattr(main, "CONTENT_DIR", content_dir)
    monkeypatch.setenv("LEARNING_PLATFORM_DRAFTS_DIR", str(drafts_dir))
    return content_dir, drafts_dir


def _create_course(client: TestClient, course_id: str = "test-course") -> dict:
    response = client.post(
        "/api/authoring/courses",
        json={
            "course_id": course_id,
            "titles": {"fi": "Testikurssi", "en": "Test course"},
            "descriptions": {"fi": "Kuvaus", "en": "Description"},
            "available_languages": ["fi", "en"],
            "default_language": "fi",
            "estimated_hours": 2,
        },
    )
    assert response.status_code == 201, response.text
    return response.json()


def _add_module_and_lesson(client: TestClient, course_id: str = "test-course") -> None:
    response = client.post(
        f"/api/authoring/courses/{course_id}/modules",
        json={"module_id": "01-perusteet", "titles": {"fi": "Perusteet"}},
    )
    assert response.status_code == 201, response.text
    response = client.post(
        f"/api/authoring/courses/{course_id}/lessons",
        json={
            "module_id": "01-perusteet",
            "lesson_id": "01-01",
            "language": "fi",
            "title": "Ensimmäinen oppitunti",
            "estimated_minutes": 15,
            "blocks": [
                {"id": "b1", "type": "heading", "text": "Hei maailma", "level": 2},
                {"id": "b2", "type": "paragraph", "text": "Tämä on **lihavoitua** tekstiä."},
            ],
        },
    )
    assert response.status_code == 201, response.text


def test_draft_save_review_publish_flow(authoring_env):
    content_dir, _drafts_dir = authoring_env
    _create_course(client)
    _add_module_and_lesson(client)

    # Luonnoksen oppitunti on luettavissa authoring-rajapinnasta
    response = client.get("/api/authoring/courses/test-course/lessons/01-01?lang=fi")
    assert response.status_code == 200, response.text
    assert response.json()["blocks"][0]["text"] == "Hei maailma"

    # Ei vielä oppijanäkymässä (vain draft)
    assert all(c["course_id"] != "test-course" for c in client.get("/api/courses").json())

    # Tilansiirrot: review -> approved -> publish
    assert client.post("/api/authoring/courses/test-course/review").status_code == 200
    assert client.post("/api/authoring/courses/test-course/approve").status_code == 200
    response = client.post("/api/authoring/courses/test-course/publish")
    assert response.status_code == 200, response.text
    assert response.json()["status"] == "published"

    # Julkaistu paketti näkyy oppijan lukupolussa
    assert (content_dir / "test-course" / "course.json").exists()
    courses = client.get("/api/courses").json()
    assert any(c["course_id"] == "test-course" for c in courses)
    lesson = client.get("/api/courses/test-course/lessons/01-01?lang=fi")
    assert lesson.status_code == 200, lesson.text
    assert lesson.json()["blocks"][1]["text"] == "Tämä on **lihavoitua** tekstiä."


def test_invalid_block_rejected(authoring_env):
    _create_course(client)
    _add_module_and_lesson(client)
    response = client.put(
        "/api/authoring/courses/test-course/lessons/01-01?lang=fi",
        json={
            "lesson_id": "01-01",
            "language": "fi",
            "title": "Rikkinäinen",
            "estimated_minutes": 5,
            "blocks": [{"text": "lohkosta puuttuu id ja type"}],
        },
    )
    assert response.status_code == 422, response.text


def test_path_traversal_rejected(authoring_env):
    response = client.post(
        "/api/authoring/courses",
        json={"course_id": "../evil", "titles": {"fi": "X"}},
    )
    assert response.status_code == 422, response.text
    _create_course(client)
    response = client.get("/api/authoring/courses/test-course/lessons/..%2Fsecret?lang=fi")
    assert response.status_code in (404, 422), response.text


def test_exam_save_and_publish(authoring_env):
    content_dir, _drafts_dir = authoring_env
    doc = {
        "exam_id": "test-exam",
        "titles": {"fi": "Testikoe"},
        "default_language": "fi",
        "items": [
            {"id": 1, "kind": "heading", "text": "Koe"},
            {
                "id": 2,
                "kind": "question",
                "text": "Mikä on pääkaupunki?",
                "options": ["Helsinki", "Tampere"],
                "answer": "Helsinki",
                "explanation": "Helsinki on Suomen pääkaupunki.",
            },
        ],
    }
    response = client.put("/api/authoring/exams/test-exam", json=doc)
    assert response.status_code == 200, response.text
    assert client.get("/api/authoring/exams/test-exam").json()["items"][1]["answer"] == "Helsinki"

    response = client.post("/api/authoring/exams/test-exam/publish")
    assert response.status_code == 200, response.text
    assert (content_dir / "exams" / "test-exam.json").exists()


def test_ai_generation_with_mocked_llm(authoring_env, monkeypatch):
    _create_course(client)
    _add_module_and_lesson(client)

    def fake_chat(messages):
        return (
            '{"lesson_id": "01-01", "language": "fi", "title": "AI-oppitunti", '
            '"estimated_minutes": 10, "blocks": ['
            '{"id": "b1", "type": "heading", "text": "AI:n tuottama otsikko", "level": 2}, '
            '{"id": "b2", "type": "paragraph", "text": "Generoitua sisältöä."}]}'
        )

    monkeypatch.setattr(ai_generation, "_chat_completion", fake_chat)

    response = client.post(
        "/api/authoring/ai-requests",
        json={
            "kind": "course-lesson",
            "topic": "Helsinki",
            "course_id": "test-course",
            "lesson_id": "01-01",
            "language": "fi",
            "materials": [{"title": "Lähde 1", "excerpt": "Helsinki on pääkaupunki."}],
        },
    )
    assert response.status_code == 201, response.text
    request_id = response.json()["id"]

    response = client.post(f"/api/authoring/ai-requests/{request_id}/generate")
    assert response.status_code == 200, response.text
    assert response.json()["status"] == "done"
    assert response.json()["generated_by"].startswith("openrouter:")

    lesson = client.get("/api/authoring/courses/test-course/lessons/01-01?lang=fi").json()
    assert lesson["blocks"][0]["text"] == "AI:n tuottama otsikko"


def test_ai_generation_without_key_returns_503(authoring_env, monkeypatch):
    monkeypatch.delenv("OPENROUTER_API_KEY", raising=False)
    _create_course(client)
    _add_module_and_lesson(client)
    response = client.post(
        "/api/authoring/ai-requests",
        json={
            "kind": "course-lesson",
            "topic": "Testi",
            "course_id": "test-course",
            "lesson_id": "01-01",
            "language": "fi",
        },
    )
    request_id = response.json()["id"]
    response = client.post(f"/api/authoring/ai-requests/{request_id}/generate")
    assert response.status_code == 503, response.text
    assert "OPENROUTER_API_KEY" in response.json()["detail"]
