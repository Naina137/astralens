from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User
from app.schemas import TokenResponse, UserLogin, UserOut, UserProfileUpdate, UserRegister
from app.security import (
    create_access_token,
    get_current_user,
    hash_password,
    rate_limit_auth,
    verify_password,
)
from app.services.progress_service import create_notification

router = APIRouter(prefix="/api/auth", tags=["Auth"])


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(
    payload: UserRegister,
    db: Session = Depends(get_db),
    _: None = Depends(rate_limit_auth),
):
    email = payload.email.lower().strip()
    existing = db.query(User).filter(User.email == email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    user = User(
        name=payload.name.strip(),
        email=email,
        password_hash=hash_password(payload.password),
        role="student",
        approval_status="pending",
        college=payload.college.strip(),
        college_id=payload.college_id.strip().upper(),
        branch=(payload.branch or "").strip(),
        skills=[],
    )
    db.add(user)
    db.flush()

    create_notification(
        db,
        user_id=user.id,
        title="Welcome to ASTRALENS — Pending Approval",
        message="Your account & College ID are queued for quick Admin verification.",
        notif_type="info",
        link="/portal/dashboard",
    )
    for adm in db.query(User).filter(User.role == "admin").all():
        create_notification(
            db,
            user_id=adm.id,
            title="New Public Registration Request",
            message=f"{user.name} ({user.email} · {user.college_id}) requested portal approval.",
            notif_type="info",
            link="/admin",
        )
    db.commit()
    db.refresh(user)

    token = create_access_token(user.id, user.role)
    return TokenResponse(access_token=token, user=UserOut.model_validate(user))


@router.get("/approval-status")
def check_approval_status(email: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == email.lower().strip()).first()
    if not user:
        return {"found": False, "approval_status": "not_found"}
    return {
        "found": True,
        "name": user.name,
        "college_id": user.college_id,
        "approval_status": user.approval_status,
    }


@router.post("/login", response_model=TokenResponse)
def login(
    payload: UserLogin,
    db: Session = Depends(get_db),
    _: None = Depends(rate_limit_auth),
):
    email = payload.email.lower().strip()
    user = db.query(User).filter(User.email == email).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account has been deactivated. Contact support.",
        )

    token = create_access_token(user.id, user.role)
    return TokenResponse(access_token=token, user=UserOut.model_validate(user))


@router.get("/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)):
    return UserOut.model_validate(current_user)


@router.put("/profile", response_model=UserOut)
def update_profile(
    payload: UserProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    data = payload.model_dump(exclude_unset=True)
    for field, value in data.items():
        if field == "skills" and value is not None:
            cleaned = [s.strip() for s in value if s.strip()][:20]
            setattr(current_user, field, cleaned)
        elif isinstance(value, str):
            setattr(current_user, field, value.strip())
        else:
            setattr(current_user, field, value)

    db.commit()
    db.refresh(current_user)
    return UserOut.model_validate(current_user)
