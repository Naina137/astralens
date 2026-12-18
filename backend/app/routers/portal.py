from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from app.database import get_db
from app.models import (
    Application,
    Attempt,
    Certificate,
    Course,
    Enrollment,
    Exam,
    LessonProgress,
    Notification,
    SupportTicket,
    User,
)
from app.schemas import NotificationOut, SupportTicketCreate, SupportTicketOut
from app.security import get_current_user

router = APIRouter(prefix="/api", tags=["Student Portal"])


@router.get("/portal/dashboard")
def get_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    enrollments = (
        db.query(Enrollment)
        .options(
            joinedload(Enrollment.course).joinedload(Course.lessons),
            joinedload(Enrollment.course).joinedload(Course.exams),
        )
        .filter(Enrollment.user_id == current_user.id)
        .order_by(Enrollment.enrolled_at.desc())
        .all()
    )

    progress_records = {
        lp.lesson_id: lp.completed
        for lp in db.query(LessonProgress).filter(LessonProgress.user_id == current_user.id).all()
    }

    certificates_count = (
        db.query(Certificate)
        .filter(Certificate.user_id == current_user.id, Certificate.revoked.is_(False))
        .count()
    )
    attempts = (
        db.query(Attempt)
        .options(joinedload(Attempt.exam).joinedload(Exam.course))
        .filter(Attempt.user_id == current_user.id)
        .order_by(Attempt.submitted_at.desc())
        .all()
    )
    applications_count = db.query(Application).filter(Application.user_id == current_user.id).count()

    enrolled_courses = []
    for enr in enrollments:
        c = enr.course
        lessons_sorted = sorted(c.lessons, key=lambda l: l.order_index)
        constellation_stars = [
            {
                "id": l.id,
                "title": l.title,
                "order_index": l.order_index,
                "x": l.star_x,
                "y": l.star_y,
                "completed": progress_records.get(l.id, False),
            }
            for l in lessons_sorted
        ]
        completed_lessons = sum(1 for s in constellation_stars if s["completed"])
        enrolled_courses.append(
            {
                "id": c.id,
                "slug": c.slug,
                "title": c.title,
                "category": c.category,
                "level": c.level,
                "duration": c.duration,
                "constellation_name": c.constellation_name,
                "accent_color": c.accent_color,
                "progress_pct": enr.progress_pct,
                "completed_lessons": completed_lessons,
                "total_lessons": len(lessons_sorted),
                "stars": constellation_stars,
            }
        )

    completed_courses = sum(1 for enr in enrollments if enr.progress_pct >= 100.0)
    overall_completion = (
        round(sum(enr.progress_pct for enr in enrollments) / len(enrollments), 1)
        if enrollments
        else 0.0
    )

    recent_scores = [
        {
            "attempt_id": a.id,
            "exam_id": a.exam_id,
            "exam_title": a.exam.title if a.exam else "",
            "course_title": a.exam.course.title if a.exam and a.exam.course else "",
            "score_pct": a.score_pct,
            "passed": a.passed,
            "submitted_at": a.submitted_at,
        }
        for a in attempts[:5]
    ]

    # Activity timeline combining enrollments, attempts, applications, certificates
    timeline = []
    for enr in enrollments:
        timeline.append(
            {
                "kind": "enrollment",
                "title": f"Enrolled in {enr.course.title}",
                "detail": f"{enr.progress_pct}% completed",
                "link": f"/portal/lessons/{enr.course.slug}",
                "timestamp": enr.enrolled_at,
            }
        )
    for a in attempts[:6]:
        timeline.append(
            {
                "kind": "exam",
                "title": f"Assessment submitted · {a.score_pct}%",
                "detail": a.exam.title if a.exam else "",
                "link": f"/portal/exams/result/{a.id}",
                "timestamp": a.submitted_at,
            }
        )
    certs = (
        db.query(Certificate)
        .options(joinedload(Certificate.course))
        .filter(Certificate.user_id == current_user.id)
        .all()
    )
    for cert in certs:
        timeline.append(
            {
                "kind": "certificate",
                "title": f"Unlocked certificate {cert.certificate_code}",
                "detail": cert.course.title if cert.course else "",
                "link": "/portal/certificates",
                "timestamp": cert.issued_at,
            }
        )
    apps = (
        db.query(Application)
        .options(joinedload(Application.internship))
        .filter(Application.user_id == current_user.id)
        .all()
    )
    for app_row in apps:
        timeline.append(
            {
                "kind": "internship",
                "title": f"Applied to {app_row.internship.title}",
                "detail": f"{app_row.internship.company} · {app_row.status.title()}",
                "link": "/portal/internships",
                "timestamp": app_row.applied_at,
            }
        )
    timeline.sort(key=lambda x: x["timestamp"], reverse=True)

    return {
        "stats": {
            "enrolled_courses": len(enrollments),
            "completed_courses": completed_courses,
            "certificates_earned": certificates_count,
            "assessments_taken": len(attempts),
            "internships_applied": applications_count,
            "overall_completion": overall_completion,
        },
        "enrolled_courses": enrolled_courses,
        "recent_scores": recent_scores,
        "activity_timeline": timeline[:8],
    }


@router.get("/notifications", response_model=List[NotificationOut])
def list_notifications(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(Notification)
        .filter(Notification.user_id == current_user.id)
        .order_by(Notification.created_at.desc())
        .limit(50)
        .all()
    )


@router.patch("/notifications/{notif_id}/read", response_model=NotificationOut)
def mark_notification_read(
    notif_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    notif = (
        db.query(Notification)
        .filter(Notification.id == notif_id, Notification.user_id == current_user.id)
        .first()
    )
    if not notif:
        raise HTTPException(status_code=404, detail="Notification not found.")
    notif.is_read = True
    db.commit()
    db.refresh(notif)
    return notif


@router.post("/notifications/read-all")
def mark_all_notifications_read(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    (
        db.query(Notification)
        .filter(Notification.user_id == current_user.id, Notification.is_read.is_(False))
        .update({"is_read": True})
    )
    db.commit()
    return {"ok": True}


@router.get("/support/tickets", response_model=List[SupportTicketOut])
def list_my_tickets(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(SupportTicket)
        .filter(SupportTicket.user_id == current_user.id)
        .order_by(SupportTicket.created_at.desc())
        .all()
    )


@router.post("/support/tickets", response_model=SupportTicketOut, status_code=status.HTTP_201_CREATED)
def create_ticket(
    payload: SupportTicketCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    ticket = SupportTicket(
        user_id=current_user.id,
        subject=payload.subject.strip(),
        category=payload.category.strip(),
        message=payload.message.strip(),
        status="open",
    )
    db.add(ticket)
    db.commit()
    db.refresh(ticket)
    return ticket
