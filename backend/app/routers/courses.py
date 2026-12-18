import re
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload
from app.database import get_db
from app.models import Course, Enrollment, Lesson, LessonProgress, User
from app.schemas import (
    CourseCreate,
    CourseDetail,
    CourseSummary,
    LessonCreate,
    LessonOut,
    LessonProgressUpdate,
)
from app.security import get_current_user, get_optional_user, require_roles
from app.services.progress_service import (
    create_notification,
    recalculate_enrollment_progress,
)

router = APIRouter(prefix="/api", tags=["Courses"])


def _slugify(text: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return slug or "course"


def _build_course_summary(
    course: Course,
    enrollment: Optional[Enrollment] = None,
) -> CourseSummary:
    return CourseSummary(
        id=course.id,
        slug=course.slug,
        title=course.title,
        subtitle=course.subtitle,
        description=course.description,
        category=course.category,
        level=course.level,
        duration=course.duration,
        constellation_name=course.constellation_name,
        accent_color=course.accent_color,
        instructor_name=course.instructor.name if course.instructor else "ASTRALENS Faculty",
        lesson_count=len(course.lessons),
        exam_count=len(course.exams),
        enrolled=enrollment is not None,
        progress_pct=enrollment.progress_pct if enrollment else 0.0,
        is_published=course.is_published,
    )


@router.get("/courses", response_model=dict)
def list_courses(
    q: Optional[str] = Query(default=None),
    category: Optional[str] = Query(default=None),
    level: Optional[str] = Query(default=None),
    enrolled_only: bool = Query(default=False),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=12, ge=1, le=50),
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user),
):
    query = (
        db.query(Course)
        .options(joinedload(Course.lessons), joinedload(Course.exams), joinedload(Course.instructor))
        .filter(Course.is_published.is_(True))
    )
    if q:
        pattern = f"%{q.strip()}%"
        query = query.filter(
            Course.title.ilike(pattern)
            | Course.subtitle.ilike(pattern)
            | Course.category.ilike(pattern)
        )
    if category and category.lower() != "all":
        query = query.filter(Course.category == category)
    if level and level.lower() != "all":
        query = query.filter(Course.level == level)

    courses = query.order_by(Course.id.asc()).all()

    enrollment_map: dict[int, Enrollment] = {}
    if current_user:
        enrollments = db.query(Enrollment).filter(Enrollment.user_id == current_user.id).all()
        enrollment_map = {e.course_id: e for e in enrollments}

    if enrolled_only:
        courses = [c for c in courses if c.id in enrollment_map]

    total = len(courses)
    start = (page - 1) * page_size
    paged = courses[start : start + page_size]

    items = [_build_course_summary(c, enrollment_map.get(c.id)) for c in paged]
    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
    }


@router.get("/courses/{slug}", response_model=CourseDetail)
def get_course_detail(
    slug: str,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user),
):
    course = (
        db.query(Course)
        .options(joinedload(Course.lessons), joinedload(Course.exams), joinedload(Course.instructor))
        .filter(Course.slug == slug)
        .first()
    )
    if not course:
        raise HTTPException(status_code=404, detail="Course not found.")

    enrollment = None
    progress_map: dict[int, LessonProgress] = {}
    if current_user:
        enrollment = (
            db.query(Enrollment)
            .filter(Enrollment.user_id == current_user.id, Enrollment.course_id == course.id)
            .first()
        )
        lesson_ids = [l.id for l in course.lessons]
        if lesson_ids:
            records = (
                db.query(LessonProgress)
                .filter(
                    LessonProgress.user_id == current_user.id,
                    LessonProgress.lesson_id.in_(lesson_ids),
                )
                .all()
            )
            progress_map = {r.lesson_id: r for r in records}

    summary = _build_course_summary(course, enrollment)
    lessons_out: List[LessonOut] = []
    for lesson in sorted(course.lessons, key=lambda l: l.order_index):
        rec = progress_map.get(lesson.id)
        lessons_out.append(
            LessonOut(
                id=lesson.id,
                course_id=lesson.course_id,
                title=lesson.title,
                order_index=lesson.order_index,
                duration_minutes=lesson.duration_minutes,
                summary=lesson.summary,
                content_markdown=lesson.content_markdown,
                checkpoints=lesson.checkpoints or [],
                star_x=lesson.star_x,
                star_y=lesson.star_y,
                completed=rec.completed if rec else False,
                notes=rec.notes if rec else "",
                checkpoint_results=rec.checkpoint_results if rec else {},
            )
        )

    return CourseDetail(**summary.model_dump(), lessons=lessons_out)


@router.post("/courses/{course_id}/enroll", response_model=CourseSummary)
def enroll_in_course(
    course_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    course = (
        db.query(Course)
        .options(joinedload(Course.lessons), joinedload(Course.exams), joinedload(Course.instructor))
        .filter(Course.id == course_id)
        .first()
    )
    if not course:
        raise HTTPException(status_code=404, detail="Course not found.")

    enrollment = (
        db.query(Enrollment)
        .filter(Enrollment.user_id == current_user.id, Enrollment.course_id == course.id)
        .first()
    )
    if not enrollment:
        enrollment = Enrollment(user_id=current_user.id, course_id=course.id, progress_pct=0.0)
        db.add(enrollment)
        create_notification(
            db,
            user_id=current_user.id,
            title="New constellation charted",
            message=f"You enrolled in {course.title}. Your first star awaits!",
            notif_type="info",
            link=f"/portal/lessons/{course.slug}",
        )
        db.commit()
        db.refresh(enrollment)

    return _build_course_summary(course, enrollment)


@router.patch("/lessons/{lesson_id}/progress")
def update_lesson_progress(
    lesson_id: int,
    payload: LessonProgressUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found.")

    course = db.query(Course).filter(Course.id == lesson.course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found.")

    # Auto-enroll if student begins studying directly
    enrollment = (
        db.query(Enrollment)
        .filter(Enrollment.user_id == current_user.id, Enrollment.course_id == course.id)
        .first()
    )
    if not enrollment:
        enrollment = Enrollment(user_id=current_user.id, course_id=course.id, progress_pct=0.0)
        db.add(enrollment)
        db.flush()

    progress = (
        db.query(LessonProgress)
        .filter(LessonProgress.user_id == current_user.id, LessonProgress.lesson_id == lesson.id)
        .first()
    )
    if not progress:
        progress = LessonProgress(user_id=current_user.id, lesson_id=lesson.id)
        db.add(progress)

    if payload.completed is not None:
        progress.completed = payload.completed
        progress.completed_at = datetime.now(timezone.utc) if payload.completed else None
    if payload.notes is not None:
        progress.notes = payload.notes
    if payload.checkpoint_answers is not None:
        existing_cp = dict(progress.checkpoint_results or {})
        for cp in lesson.checkpoints or []:
            cp_id = str(cp.get("id"))
            if cp_id in payload.checkpoint_answers:
                selected = payload.checkpoint_answers[cp_id]
                correct_idx = cp.get("correct_index", 0)
                existing_cp[cp_id] = {
                    "selected": selected,
                    "correct_index": correct_idx,
                    "is_correct": selected == correct_idx,
                    "topic": cp.get("topic", lesson.title),
                    "explanation": cp.get("explanation", ""),
                }
        progress.checkpoint_results = existing_cp

    db.flush()
    enrollment = recalculate_enrollment_progress(db, current_user.id, course)
    db.commit()
    db.refresh(progress)
    db.refresh(enrollment)

    weak_topics = [
        res["topic"]
        for res in (progress.checkpoint_results or {}).values()
        if not res.get("is_correct", True)
    ]

    return {
        "lesson_id": lesson.id,
        "completed": progress.completed,
        "notes": progress.notes,
        "checkpoint_results": progress.checkpoint_results or {},
        "lesson_weak_topics": list(dict.fromkeys(weak_topics)),
        "course_progress_pct": enrollment.progress_pct,
        "course_completed": enrollment.progress_pct >= 100.0,
    }


@router.post("/courses", response_model=CourseSummary, status_code=status.HTTP_201_CREATED)
def create_course(
    payload: CourseCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("instructor", "admin")),
):
    base_slug = _slugify(payload.slug or payload.title)
    slug = base_slug
    counter = 1
    while db.query(Course).filter(Course.slug == slug).first():
        counter += 1
        slug = f"{base_slug}-{counter}"

    course = Course(
        slug=slug,
        title=payload.title.strip(),
        subtitle=payload.subtitle.strip(),
        description=payload.description.strip(),
        category=payload.category.strip(),
        level=payload.level.strip(),
        duration=payload.duration.strip(),
        constellation_name=payload.constellation_name.strip(),
        accent_color=payload.accent_color.strip(),
        instructor_id=current_user.id,
        is_published=payload.is_published,
    )
    db.add(course)
    db.commit()
    db.refresh(course)
    return _build_course_summary(course)


@router.post("/courses/{course_id}/lessons", response_model=LessonOut, status_code=status.HTTP_201_CREATED)
def add_lesson(
    course_id: int,
    payload: LessonCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("instructor", "admin")),
):
    course = db.query(Course).filter(Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found.")

    lesson = Lesson(
        course_id=course.id,
        title=payload.title.strip(),
        order_index=payload.order_index,
        duration_minutes=payload.duration_minutes,
        summary=payload.summary.strip(),
        content_markdown=payload.content_markdown,
        star_x=payload.star_x,
        star_y=payload.star_y,
    )
    db.add(lesson)
    db.commit()
    db.refresh(lesson)
    return LessonOut.model_validate(lesson)
