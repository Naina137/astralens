import os
import sys
from pathlib import Path

os.environ["ENVIRONMENT"] = "test"

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.database import Base, get_db
from app.main import app
from seed import run_seed

TEST_DB_PATH = BACKEND_DIR / "test_astralens.db"
if TEST_DB_PATH.exists():
    TEST_DB_PATH.unlink()

engine = create_engine(f"sqlite:///{TEST_DB_PATH}", connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base.metadata.create_all(bind=engine)

with TestingSessionLocal() as s:
    run_seed(s)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)


def _login(email: str, password: str) -> str:
    res = client.post("/api/auth/login", json={"email": email, "password": password})
    assert res.status_code == 200, res.text
    return res.json()["access_token"]


def test_health_and_courses():
    r = client.get("/api/health")
    assert r.status_code == 200
    assert r.json()["brand"] == "ASTRALENS"

    c = client.get("/api/courses")
    assert c.status_code == 200
    assert c.json()["total"] == 8


def test_student_portal_rank_weakness_doubts_and_certificate():
    token = _login("naina@astralens.edu", "Student@123")
    headers = {"Authorization": f"Bearer {token}"}

    dash = client.get("/api/portal/dashboard", headers=headers)
    assert dash.status_code == 200
    assert dash.json()["stats"]["enrolled_courses"] == 3
    assert dash.json()["stats"]["certificates_earned"] == 1

    exams = client.get("/api/exams", headers=headers)
    assert exams.status_code == 200
    latest_attempt_id = exams.json()[0]["latest_attempt_id"]
    review = client.get(f"/api/exams/attempts/{latest_attempt_id}", headers=headers)
    assert review.status_code == 200
    body = review.json()
    assert body["rank"] >= 1
    assert body["total_participants"] >= 2
    assert len(body["topic_breakdown"]) >= 1
    assert len(body["leaderboard"]) >= 2

    # Doubt sessions
    doubts = client.get("/api/doubts/my", headers=headers)
    assert doubts.status_code == 200
    assert len(doubts.json()) >= 2

    new_doubt = client.post(
        "/api/doubts",
        headers=headers,
        json={
            "course_id": 2,
            "topic": "Exploratory Statistics",
            "question": "How do I decide between median and trimmed mean for skewed latency?",
            "mode": "live_session",
            "preferred_slot": "Today · 8:00 PM IST",
        },
    )
    assert new_doubt.status_code == 201
    assert new_doubt.json()["college_id"] == "HIT-2026-CS042"

    # Verify certificate dossier & public non-localhost URL
    ver = client.get("/api/certificates/verify/AST-2026-STAR01")
    assert ver.status_code == 200
    assert ver.json()["valid"] is True
    assert ver.json()["college_id"] == "HIT-2026-CS042"
    assert len(ver.json()["skills_verified"]) >= 3
    assert "100%" in ver.json()["mastery_summary"]

    my_certs = client.get("/api/certificates/my", headers=headers)
    assert my_certs.status_code == 200
    assert "localhost" not in my_certs.json()[0]["verify_url"]
    assert my_certs.json()[0]["verify_url"].startswith("https://astralens.vercel.app/verify/")

    marks = client.get("/api/marks/overview", headers=headers)
    assert marks.status_code == 200
    assert len(marks.json()["radar_topics"]) >= 1
    assert len(marks.json()["course_comparison"]) >= 1

    pdf = client.get("/api/certificates/AST-2026-STAR01/pdf")
    assert pdf.status_code == 200
    assert pdf.content.startswith(b"%PDF")


def test_register_validation_college_id_and_internship_apply():
    # Reject invalid name or missing college_id
    bad = client.post(
        "/api/auth/register",
        json={
            "name": "12345",
            "email": "bad@mailinator.com",
            "password": "Password123",
            "college": "Star Univ",
            "college_id": "12",
        },
    )
    assert bad.status_code == 422

    reg = client.post(
        "/api/auth/register",
        json={
            "name": "Tara Singh",
            "email": "tara@astralens.edu",
            "password": "Password123",
            "college": "Starlight Univ",
            "college_id": "SLU-2026-CS099",
            "branch": "CSE",
        },
    )
    assert reg.status_code == 201
    assert reg.json()["user"]["college_id"] == "SLU-2026-CS099"
    assert reg.json()["user"]["approval_status"] == "pending"
    headers = {"Authorization": f"Bearer {reg.json()['access_token']}"}

    # Admin approves Tara
    adm_token = _login("admin@astralens.edu", "Admin@123")
    app_res = client.patch(
        f"/api/admin/users/{reg.json()['user']['id']}/approve?approval_status=approved",
        headers={"Authorization": f"Bearer {adm_token}"},
    )
    assert app_res.status_code == 200
    assert app_res.json()["approval_status"] == "approved"

    resp = client.post(
        "/api/internships/2/apply",
        headers=headers,
        data={"cover_note": "Excited for analytics!"},
        files={"resume": ("tara_resume.pdf", b"%PDF-1.4\n%test\n", "application/pdf")},
    )
    assert resp.status_code == 201


def test_admin_analytics_and_csv_export():
    token = _login("admin@astralens.edu", "Admin@123")
    headers = {"Authorization": f"Bearer {token}"}

    analytics = client.get("/api/admin/analytics", headers=headers)
    assert analytics.status_code == 200
    assert analytics.json()["total_courses"] == 8

    csv_res = client.get("/api/admin/export/analytics.csv", headers=headers)
    assert csv_res.status_code == 200
    assert "Course Title" in csv_res.text
