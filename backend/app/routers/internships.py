import secrets
from pathlib import Path
from typing import List, Optional
from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile, status
from sqlalchemy.orm import Session, joinedload
from app.config import settings
from app.database import get_db
from app.models import Application, Internship, User
from app.schemas import ApplicationOut, InternshipOut
from app.security import get_current_user, get_optional_user
from app.services.progress_service import create_notification

router = APIRouter(prefix="/api/internships", tags=["Internships"])

ALLOWED_EXTENSIONS = {".pdf", ".doc", ".docx"}


@router.get("", response_model=dict)
def list_internships(
    q: Optional[str] = Query(default=None),
    domain: Optional[str] = Query(default=None),
    duration: Optional[str] = Query(default=None),
    is_remote: Optional[bool] = Query(default=None),
    min_stipend: int = Query(default=0, ge=0),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=12, ge=1, le=50),
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user),
):
    query = db.query(Internship).filter(Internship.is_open.is_(True))
    if q:
        pat = f"%{q.strip()}%"
        query = query.filter(
            Internship.title.ilike(pat)
            | Internship.company.ilike(pat)
            | Internship.domain.ilike(pat)
        )
    if domain and domain.lower() != "all":
        query = query.filter(Internship.domain == domain)
    if duration and duration.lower() != "all":
        query = query.filter(Internship.duration == duration)
    if is_remote is not None:
        query = query.filter(Internship.is_remote.is_(is_remote))
    if min_stipend > 0:
        query = query.filter(Internship.stipend_amount >= min_stipend)

    internships = query.order_by(Internship.created_at.desc()).all()

    app_map: dict[int, Application] = {}
    if current_user:
        apps = db.query(Application).filter(Application.user_id == current_user.id).all()
        app_map = {a.internship_id: a for a in apps}

    total = len(internships)
    start = (page - 1) * page_size
    paged = internships[start : start + page_size]

    items = []
    for item in paged:
        app_obj = app_map.get(item.id)
        items.append(
            InternshipOut(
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
                applied=app_obj is not None,
                application_status=app_obj.status if app_obj else None,
            )
        )
    return {"items": items, "total": total, "page": page, "page_size": page_size}


@router.post("/{internship_id}/apply", response_model=ApplicationOut, status_code=status.HTTP_201_CREATED)
async def apply_internship(
    internship_id: int,
    cover_note: str = Form(default=""),
    resume: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    internship = db.query(Internship).filter(Internship.id == internship_id, Internship.is_open.is_(True)).first()
    if not internship:
        raise HTTPException(status_code=404, detail="Internship opportunity not found or closed.")

    existing = (
        db.query(Application)
        .filter(Application.user_id == current_user.id, Application.internship_id == internship_id)
        .first()
    )
    if existing:
        raise HTTPException(status_code=409, detail="You have already applied for this internship.")

    orig_name = Path(resume.filename or "resume.pdf").name
    ext = Path(orig_name).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail="Only PDF, DOC, or DOCX resumes are accepted.")

    content = await resume.read()
    max_bytes = settings.MAX_UPLOAD_MB * 1024 * 1024
    if len(content) == 0:
        raise HTTPException(status_code=400, detail="Uploaded resume file is empty.")
    if len(content) > max_bytes:
        raise HTTPException(status_code=400, detail=f"Resume exceeds {settings.MAX_UPLOAD_MB}MB limit.")

    if ext == ".pdf" and not content.startswith(b"%PDF"):
        raise HTTPException(status_code=400, detail="Invalid PDF file header.")

    safe_filename = f"u{current_user.id}_{internship_id}_{secrets.token_hex(6)}{ext}"
    dest = settings.upload_path / safe_filename
    dest.write_bytes(content)

    application = Application(
        user_id=current_user.id,
        internship_id=internship.id,
        status="applied",
        cover_note=cover_note.strip()[:2000],
        resume_filename=orig_name[:200],
        resume_path=str(dest),
    )
    db.add(application)
    create_notification(
        db,
        user_id=current_user.id,
        title="Internship application sent",
        message=f"Applied to {internship.title} at {internship.company}.",
        notif_type="internship",
        link="/portal/internships",
    )
    db.commit()
    db.refresh(application)

    return ApplicationOut(
        id=application.id,
        user_id=current_user.id,
        student_name=current_user.name,
        student_email=current_user.email,
        internship_id=internship.id,
        internship_title=internship.title,
        company=internship.company,
        domain=internship.domain,
        status=application.status,
        cover_note=application.cover_note,
        resume_filename=application.resume_filename,
        applied_at=application.applied_at,
        updated_at=application.updated_at,
    )


@router.get("/applications/my", response_model=List[ApplicationOut])
def my_applications(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    apps = (
        db.query(Application)
        .options(joinedload(Application.internship))
        .filter(Application.user_id == current_user.id)
        .order_by(Application.applied_at.desc())
        .all()
    )
    return [
        ApplicationOut(
            id=a.id,
            user_id=current_user.id,
            student_name=current_user.name,
            student_email=current_user.email,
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
