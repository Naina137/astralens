import csv
import io
from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session, joinedload
from app.database import get_db
from app.models import (
    Application,
    Attempt,
    Certificate,
    Course,
    Enrollment,
    Exam,
    Internship,
    User,
)
from app.schemas import ApplicationOut, ApplicationStatusUpdate, InternshipCreate, InternshipOut, UserOut
from app.security import require_roles
from app.services.progress_service import create_notification

router = APIRouter(prefix="/api/admin", tags=["Admin"])


@router.get("/analytics")
def get_admin_analytics(
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("admin")),
):
    total_users = db.query(User).count()
    total_students = db.query(User).filter(User.role == "student").count()
    total_courses = db.query(Course).count()
    total_internships = db.query(Internship).count()
    total_enrollments = db.query(Enrollment).count()
    completed_enrollments = db.query(Enrollment).filter(Enrollment.progress_pct >= 100.0).count()
    completion_rate = round((completed_enrollments / total_enrollments) * 100.0, 1) if total_enrollments else 0.0

    attempts = db.query(Attempt).all()
    avg_score = round(sum(a.score_pct for a in attempts) / len(attempts), 1) if attempts else 0.0
    total_certificates = db.query(Certificate).filter(Certificate.revoked.is_(False)).count()
    total_applications = db.query(Application).count()

    courses = db.query(Course).options(joinedload(Course.enrollments)).all()
    course_stats = [
        {
            "course": c.title,
            "enrollments": len(c.enrollments),
            "avg_progress": round(sum(e.progress_pct for e in c.enrollments) / len(c.enrollments), 1)
            if c.enrollments
            else 0.0,
        }
        for c in courses
    ]

    return {
        "total_users": total_users,
        "total_students": total_students,
        "total_courses": total_courses,
        "total_internships": total_internships,
        "total_enrollments": total_enrollments,
        "completion_rate": completion_rate,
        "average_score": avg_score,
        "total_certificates": total_certificates,
        "total_applications": total_applications,
        "course_stats": course_stats,
    }


@router.get("/users")
def list_users(
    approval_status: str | None = None,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("admin")),
):
    query = db.query(User).order_by(User.created_at.desc())
    if approval_status and approval_status != "all":
        query = query.filter(User.approval_status == approval_status)
    total = query.count()
    users = query.offset((page - 1) * page_size).limit(page_size).all()
    pending_count = db.query(User).filter(User.approval_status == "pending").count()
    return {
        "items": [UserOut.model_validate(u) for u in users],
        "total": total,
        "pending_count": pending_count,
        "page": page,
        "page_size": page_size,
    }


@router.patch("/users/{user_id}/approve")
def approve_or_reject_user(
    user_id: int,
    approval_status: str = Query(pattern="^(approved|rejected|pending)$"),
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("admin")),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")
    user.approval_status = approval_status
    create_notification(
        db,
        user_id=user.id,
        title=f"Account {approval_status.title()}",
        message=(
            "Your ASTRALENS Observatory access has been approved by Admin! All courses, exams, and doubt rooms are now unlocked."
            if approval_status == "approved"
            else f"Your registration status was updated to {approval_status}."
        ),
        notif_type="success" if approval_status == "approved" else "info",
        link="/portal/dashboard",
    )
    db.commit()
    db.refresh(user)
    return UserOut.model_validate(user)


@router.post("/users/approve-all")
def approve_all_pending_users(
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("admin")),
):
    pending = db.query(User).filter(User.approval_status == "pending").all()
    for user in pending:
        user.approval_status = "approved"
        create_notification(
            db,
            user_id=user.id,
            title="Account Approved",
            message="Welcome! Admin approved your ASTRALENS Observatory access.",
            notif_type="success",
            link="/portal/dashboard",
        )
    db.commit()
    return {"approved_count": len(pending)}


@router.patch("/users/{user_id}")
def update_user_admin(
    user_id: int,
    role: str | None = None,
    is_active: bool | None = None,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("admin")),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")
    if role is not None:
        if role not in ("student", "instructor", "admin"):
            raise HTTPException(status_code=400, detail="Invalid role.")
        user.role = role
    if is_active is not None:
        user.is_active = is_active
    db.commit()
    db.refresh(user)
    return UserOut.model_validate(user)


@router.post("/internships", response_model=InternshipOut, status_code=status.HTTP_201_CREATED)
def create_internship_admin(
    payload: InternshipCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("admin")),
):
    item = Internship(
        title=payload.title.strip(),
        company=payload.company.strip(),
        domain=payload.domain.strip(),
        location=payload.location.strip(),
        is_remote=payload.is_remote,
        duration=payload.duration.strip(),
        stipend=payload.stipend.strip(),
        stipend_amount=payload.stipend_amount,
        description=payload.description.strip(),
        requirements=payload.requirements,
        skills=payload.skills,
        deadline=payload.deadline.strip(),
        is_open=payload.is_open,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return InternshipOut(
        id=item.id,
        title=item.title,
        company=item.company,
        domain=item.domain,
        location=item.location,
        is_remote=item.is_remote,
        duration=item.duration,
        stipend=item.stipend,
        stipend_amount=item.stipend_amount,
        description=item.description,
        requirements=item.requirements or [],
        skills=item.skills or [],
        deadline=item.deadline,
        is_open=item.is_open,
        created_at=item.created_at,
    )


@router.get("/applications")
def list_all_applications(
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("admin")),
):
    apps = (
        db.query(Application)
        .options(joinedload(Application.user), joinedload(Application.internship))
        .order_by(Application.applied_at.desc())
        .all()
    )
    return [
        ApplicationOut(
            id=a.id,
            user_id=a.user_id,
            student_name=a.user.name if a.user else "",
            student_email=a.user.email if a.user else "",
            internship_id=a.internship_id,
            internship_title=a.internship.title if a.internship else "",
            company=a.internship.company if a.internship else "",
            domain=a.internship.domain if a.internship else "",
            status=a.status,
            cover_note=a.cover_note,
            resume_filename=a.resume_filename,
            applied_at=a.applied_at,
            updated_at=a.updated_at,
        )
        for a in apps
    ]


@router.patch("/applications/{app_id}/status")
def update_application_status(
    app_id: int,
    payload: ApplicationStatusUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("admin")),
):
    app_row = (
        db.query(Application)
        .options(joinedload(Application.internship))
        .filter(Application.id == app_id)
        .first()
    )
    if not app_row:
        raise HTTPException(status_code=404, detail="Application not found.")
    app_row.status = payload.status
    create_notification(
        db,
        user_id=app_row.user_id,
        title="Internship status updated",
        message=f"Your application for {app_row.internship.title} is now {payload.status}.",
        notif_type="internship",
        link="/portal/internships",
    )
    db.commit()
    return {"id": app_row.id, "status": app_row.status}


@router.get("/certificates")
def list_all_certificates(
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("admin")),
):
    certs = (
        db.query(Certificate)
        .options(joinedload(Certificate.user), joinedload(Certificate.course))
        .order_by(Certificate.issued_at.desc())
        .all()
    )
    return [
        {
            "id": c.id,
            "certificate_code": c.certificate_code,
            "student_name": c.user.name if c.user else "",
            "student_email": c.user.email if c.user else "",
            "course_title": c.course.title if c.course else "",
            "final_score": c.final_score,
            "issued_at": c.issued_at,
            "revoked": c.revoked,
        }
        for c in certs
    ]


@router.patch("/certificates/{cert_id}/revoke")
def toggle_certificate_revoke(
    cert_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("admin")),
):
    cert = db.query(Certificate).filter(Certificate.id == cert_id).first()
    if not cert:
        raise HTTPException(status_code=404, detail="Certificate not found.")
    cert.revoked = not cert.revoked
    db.commit()
    return {"id": cert.id, "revoked": cert.revoked}


@router.get("/export/analytics.csv")
def export_analytics_csv(
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("admin")),
):
    courses = db.query(Course).options(joinedload(Course.enrollments), joinedload(Course.certificates)).all()
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Course ID", "Course Title", "Category", "Level", "Enrollments", "Completed", "Certificates Issued"])
    for c in courses:
        completed = sum(1 for e in c.enrollments if e.progress_pct >= 100.0)
        writer.writerow([c.id, c.title, c.category, c.level, len(c.enrollments), completed, len(c.certificates)])
    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": 'attachment; filename="astralens-analytics.csv"'},
    )


@router.get("/export/scores.csv")
def export_scores_csv(
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("admin")),
):
    attempts = (
        db.query(Attempt)
        .options(joinedload(Attempt.user), joinedload(Attempt.exam).joinedload(Exam.course))
        .order_by(Attempt.submitted_at.desc())
        .all()
    )
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Attempt ID", "Student Name", "Student Email", "Course", "Exam", "Score %", "Passed", "Submitted At"])
    for a in attempts:
        writer.writerow([
            a.id,
            a.user.name if a.user else "",
            a.user.email if a.user else "",
            a.exam.course.title if a.exam and a.exam.course else "",
            a.exam.title if a.exam else "",
            a.score_pct,
            a.passed,
            a.submitted_at.isoformat(),
        ])
    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": 'attachment; filename="astralens-scores.csv"'},
    )
