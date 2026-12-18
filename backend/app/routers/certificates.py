from typing import List
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response
from sqlalchemy.orm import Session, joinedload
from app.config import settings
from app.database import get_db
from app.models import Certificate, Course, Enrollment, Exam, User
from app.schemas import CertificateOut, CertificateVerifyOut
from app.security import get_current_user
from app.services.certificate_pdf import generate_certificate_pdf
from app.services.progress_service import issue_certificate_if_eligible

router = APIRouter(prefix="/api/certificates", tags=["Certificates"])


def _build_cert_dossier(cert: Certificate) -> dict:
    course = cert.course
    student = cert.user
    lessons_sorted = sorted(course.lessons, key=lambda l: l.order_index) if course else []
    skills_verified = [l.title for l in lessons_sorted[:5]]
    exam_count = len(course.exams) if course else 0
    mastery_summary = (
        f"This credential verifies that {student.name} ({student.college_id or 'ASTRALENS Fellow'}) "
        f"completed 100% of the {course.title} ({course.constellation_name} Constellation) curriculum, "
        f"mastering {len(lessons_sorted)} theory-and-checkpoint modules and {exam_count} proctored timed "
        f"assessments with an overall mastery score of {cert.final_score:.1f}%. "
        f"ASTRALENS evaluates conceptual clarity, topic-level diagnostic accuracy, and applied problem-solving."
    )
    return {
        "college": student.college if student else "",
        "college_id": student.college_id if student else "",
        "course_category": course.category if course else "",
        "course_level": course.level if course else "",
        "course_duration": course.duration if course else "",
        "constellation_name": course.constellation_name if course else "",
        "skills_verified": skills_verified,
        "mastery_summary": mastery_summary,
    }


def _to_cert_out(cert: Certificate) -> CertificateOut:
    dossier = _build_cert_dossier(cert)
    return CertificateOut(
        id=cert.id,
        certificate_code=cert.certificate_code,
        user_id=cert.user_id,
        student_name=cert.user.name if cert.user else "",
        college=dossier["college"],
        college_id=dossier["college_id"],
        course_id=cert.course_id,
        course_title=cert.course.title if cert.course else "",
        course_slug=cert.course.slug if cert.course else "",
        course_category=dossier["course_category"],
        course_level=dossier["course_level"],
        course_duration=dossier["course_duration"],
        constellation_name=dossier["constellation_name"],
        skills_verified=dossier["skills_verified"],
        mastery_summary=dossier["mastery_summary"],
        final_score=cert.final_score,
        issued_at=cert.issued_at,
        revoked=cert.revoked,
        verify_url=f"{settings.PUBLIC_APP_URL.rstrip('/')}/verify/{cert.certificate_code}",
    )


def _normalize_cert_code(code: str) -> str:
    return code.strip().upper()


@router.get("/my", response_model=List[CertificateOut])
def my_certificates(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    certs = (
        db.query(Certificate)
        .options(
            joinedload(Certificate.user),
            joinedload(Certificate.course).joinedload(Course.lessons),
            joinedload(Certificate.course).joinedload(Course.exams),
        )
        .filter(Certificate.user_id == current_user.id)
        .order_by(Certificate.issued_at.desc())
        .all()
    )
    return [_to_cert_out(c) for c in certs]


@router.post("/claim/{course_id}", response_model=CertificateOut)
def claim_certificate(
    course_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    course = db.query(Course).filter(Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found.")

    enrollment = (
        db.query(Enrollment)
        .filter(Enrollment.user_id == current_user.id, Enrollment.course_id == course_id)
        .first()
    )
    if not enrollment or enrollment.progress_pct < 100.0:
        raise HTTPException(
            status_code=400,
            detail="Complete 100% of the course lessons to unlock this certificate.",
        )

    cert = issue_certificate_if_eligible(db, current_user.id, course, enrollment.progress_pct)
    db.commit()
    db.refresh(cert)
    cert = (
        db.query(Certificate)
        .options(
            joinedload(Certificate.user),
            joinedload(Certificate.course).joinedload(Course.lessons),
            joinedload(Certificate.course).joinedload(Course.exams),
        )
        .filter(Certificate.id == cert.id)
        .first()
    )
    return _to_cert_out(cert)


@router.get("/{cert_code}/pdf")
def download_certificate_pdf(
    cert_code: str,
    db: Session = Depends(get_db),
):
    cert = (
        db.query(Certificate)
        .options(
            joinedload(Certificate.user),
            joinedload(Certificate.course).joinedload(Course.lessons),
            joinedload(Certificate.course).joinedload(Course.exams),
        )
        .filter(Certificate.certificate_code == _normalize_cert_code(cert_code))
        .first()
    )
    if not cert:
        raise HTTPException(status_code=404, detail="Certificate not found.")
    if cert.revoked:
        raise HTTPException(status_code=403, detail="This certificate has been revoked.")

    dossier = _build_cert_dossier(cert)
    verify_url = f"{settings.PUBLIC_APP_URL.rstrip('/')}/verify/{cert.certificate_code}"
    pdf_bytes = generate_certificate_pdf(
        certificate_code=cert.certificate_code,
        student_name=cert.user.name,
        college=dossier["college"],
        college_id=dossier["college_id"],
        course_title=cert.course.title,
        course_category=dossier["course_category"],
        course_level=dossier["course_level"],
        course_duration=dossier["course_duration"],
        constellation_name=dossier["constellation_name"],
        skills_verified=dossier["skills_verified"],
        mastery_summary=dossier["mastery_summary"],
        final_score=cert.final_score,
        issued_at=cert.issued_at,
        verify_url=verify_url,
    )
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{cert.certificate_code}.pdf"'},
    )


@router.get("/verify/{cert_code}", response_model=CertificateVerifyOut)
def verify_certificate(cert_code: str, db: Session = Depends(get_db)):
    normalized = _normalize_cert_code(cert_code)
    cert = (
        db.query(Certificate)
        .options(
            joinedload(Certificate.user),
            joinedload(Certificate.course).joinedload(Course.lessons),
            joinedload(Certificate.course).joinedload(Course.exams),
        )
        .filter(Certificate.certificate_code == normalized)
        .first()
    )
    if not cert:
        return CertificateVerifyOut(valid=False, status="Not found")

    dossier = _build_cert_dossier(cert)
    if cert.revoked:
        return CertificateVerifyOut(
            valid=False,
            status="Revoked",
            certificate_code=cert.certificate_code,
            student_name=cert.user.name,
            college=dossier["college"],
            college_id=dossier["college_id"],
            course_title=cert.course.title,
            course_category=dossier["course_category"],
            course_level=dossier["course_level"],
            course_duration=dossier["course_duration"],
            constellation_name=dossier["constellation_name"],
            skills_verified=dossier["skills_verified"],
            mastery_summary=dossier["mastery_summary"],
            final_score=cert.final_score,
            issued_at=cert.issued_at,
        )
    return CertificateVerifyOut(
        valid=True,
        status="Verified",
        certificate_code=cert.certificate_code,
        student_name=cert.user.name,
        college=dossier["college"],
        college_id=dossier["college_id"],
        course_title=cert.course.title,
        course_category=dossier["course_category"],
        course_level=dossier["course_level"],
        course_duration=dossier["course_duration"],
        constellation_name=dossier["constellation_name"],
        skills_verified=dossier["skills_verified"],
        mastery_summary=dossier["mastery_summary"],
        final_score=cert.final_score,
        issued_at=cert.issued_at,
    )
