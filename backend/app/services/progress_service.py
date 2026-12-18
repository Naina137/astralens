import secrets
from datetime import datetime, timezone
from typing import Optional
from sqlalchemy.orm import Session
from app.models import Attempt, Certificate, Course, Enrollment, Exam, Lesson, LessonProgress, Notification


def generate_certificate_code() -> str:
    year = datetime.now(timezone.utc).year
    token = secrets.token_hex(3).upper()
    return f"AST-{year}-{token}"


def create_notification(
    db: Session,
    user_id: int,
    title: str,
    message: str,
    notif_type: str = "info",
    link: str = "/portal/dashboard",
) -> Notification:
    notif = Notification(
        user_id=user_id,
        title=title,
        message=message,
        type=notif_type,
        link=link,
    )
    db.add(notif)
    return notif


def compute_course_best_score(db: Session, user_id: int, course_id: int) -> float:
    exam_ids = [row[0] for row in db.query(Exam.id).filter(Exam.course_id == course_id).all()]
    if not exam_ids:
        return 100.0
    attempts = (
        db.query(Attempt.score_pct)
        .filter(Attempt.user_id == user_id, Attempt.exam_id.in_(exam_ids))
        .all()
    )
    if not attempts:
        return 100.0
    return round(sum(a[0] for a in attempts) / len(attempts), 1)


def issue_certificate_if_eligible(
    db: Session,
    user_id: int,
    course: Course,
    progress_pct: float,
) -> Optional[Certificate]:
    if progress_pct < 100.0:
        return None
    existing = (
        db.query(Certificate)
        .filter(Certificate.user_id == user_id, Certificate.course_id == course.id)
        .first()
    )
    score = compute_course_best_score(db, user_id, course.id)
    if existing:
        existing.final_score = score
        return existing

    cert = Certificate(
        certificate_code=generate_certificate_code(),
        user_id=user_id,
        course_id=course.id,
        final_score=score,
    )
    db.add(cert)
    create_notification(
        db,
        user_id=user_id,
        title="Constellation complete!",
        message=f"You completed {course.title} and unlocked certificate {cert.certificate_code}.",
        notif_type="certificate",
        link="/portal/certificates",
    )
    return cert


def recalculate_enrollment_progress(db: Session, user_id: int, course: Course) -> Enrollment:
    enrollment = (
        db.query(Enrollment)
        .filter(Enrollment.user_id == user_id, Enrollment.course_id == course.id)
        .first()
    )
    if not enrollment:
        enrollment = Enrollment(user_id=user_id, course_id=course.id, progress_pct=0.0)
        db.add(enrollment)
        db.flush()

    lesson_ids = [row[0] for row in db.query(Lesson.id).filter(Lesson.course_id == course.id).all()]
    total = len(lesson_ids)
    if total == 0:
        enrollment.progress_pct = 0.0
        return enrollment

    completed_count = (
        db.query(LessonProgress)
        .filter(
            LessonProgress.user_id == user_id,
            LessonProgress.lesson_id.in_(lesson_ids),
            LessonProgress.completed.is_(True),
        )
        .count()
    )
    pct = round((completed_count / total) * 100.0, 1)
    was_completed = enrollment.completed_at is not None
    enrollment.progress_pct = pct

    if pct >= 100.0:
        if not was_completed:
            enrollment.completed_at = datetime.now(timezone.utc)
        issue_certificate_if_eligible(db, user_id, course, pct)
    else:
        enrollment.completed_at = None

    return enrollment
