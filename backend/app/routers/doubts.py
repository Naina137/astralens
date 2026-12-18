from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from app.database import get_db
from app.models import Course, DoubtSession, User
from app.schemas import DoubtSessionCreate, DoubtSessionOut, DoubtSessionReply
from app.security import get_current_user, require_roles
from app.services.progress_service import create_notification

router = APIRouter(prefix="/api/doubts", tags=["Doubt Sessions"])


def _to_out(d: DoubtSession) -> DoubtSessionOut:
    return DoubtSessionOut(
        id=d.id,
        user_id=d.user_id,
        student_name=d.user.name if d.user else "Learner",
        college_id=d.user.college_id if d.user else "",
        course_id=d.course_id,
        course_title=d.course.title if d.course else "General / Multi-Course",
        topic=d.topic,
        question=d.question,
        mode=d.mode,
        preferred_slot=d.preferred_slot,
        status=d.status,
        meeting_link=d.meeting_link,
        mentor_reply=d.mentor_reply,
        replied_by_name=d.replied_by_name,
        created_at=d.created_at,
        updated_at=d.updated_at,
    )


@router.get("/my", response_model=List[DoubtSessionOut])
def my_doubts(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rows = (
        db.query(DoubtSession)
        .options(joinedload(DoubtSession.user), joinedload(DoubtSession.course))
        .filter(DoubtSession.user_id == current_user.id)
        .order_by(DoubtSession.created_at.desc())
        .all()
    )
    return [_to_out(r) for r in rows]


@router.get("/community", response_model=List[DoubtSessionOut])
def community_doubts(
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    rows = (
        db.query(DoubtSession)
        .options(joinedload(DoubtSession.user), joinedload(DoubtSession.course))
        .order_by(DoubtSession.created_at.desc())
        .limit(30)
        .all()
    )
    return [_to_out(r) for r in rows]


@router.post("", response_model=DoubtSessionOut, status_code=status.HTTP_201_CREATED)
def create_doubt(
    payload: DoubtSessionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if payload.course_id is not None:
        course = db.query(Course).filter(Course.id == payload.course_id).first()
        if not course:
            raise HTTPException(status_code=404, detail="Selected course not found.")

    doubt = DoubtSession(
        user_id=current_user.id,
        course_id=payload.course_id,
        topic=payload.topic.strip(),
        question=payload.question.strip(),
        mode=payload.mode,
        preferred_slot=payload.preferred_slot.strip(),
        status="scheduled",
        meeting_link="https://meet.astralens.edu/doubt-observatory" if payload.mode == "live_session" else "",
    )
    db.add(doubt)
    create_notification(
        db,
        user_id=current_user.id,
        title="Doubt session booked",
        message=f"Mentor room scheduled for '{payload.topic.strip()}' ({payload.preferred_slot}).",
        notif_type="info",
        link="/portal/doubts",
    )
    db.commit()
    doubt = (
        db.query(DoubtSession)
        .options(joinedload(DoubtSession.user), joinedload(DoubtSession.course))
        .filter(DoubtSession.id == doubt.id)
        .first()
    )
    return _to_out(doubt)


@router.patch("/{doubt_id}/reply", response_model=DoubtSessionOut)
def reply_doubt(
    doubt_id: int,
    payload: DoubtSessionReply,
    db: Session = Depends(get_db),
    mentor: User = Depends(require_roles("instructor", "admin")),
):
    doubt = (
        db.query(DoubtSession)
        .options(joinedload(DoubtSession.user), joinedload(DoubtSession.course))
        .filter(DoubtSession.id == doubt_id)
        .first()
    )
    if not doubt:
        raise HTTPException(status_code=404, detail="Doubt session not found.")

    doubt.mentor_reply = payload.mentor_reply.strip()
    doubt.status = payload.status
    if payload.meeting_link is not None:
        doubt.meeting_link = payload.meeting_link.strip()
    doubt.replied_by_name = mentor.name

    create_notification(
        db,
        user_id=doubt.user_id,
        title="Mentor answered your doubt!",
        message=f"{mentor.name} responded to '{doubt.topic}'.",
        notif_type="success",
        link="/portal/doubts",
    )
    db.commit()
    db.refresh(doubt)
    return _to_out(doubt)
