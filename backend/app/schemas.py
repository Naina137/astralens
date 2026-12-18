import re
from datetime import datetime
from typing import Dict, List, Optional
from pydantic import BaseModel, EmailStr, Field, field_validator

NAME_RE = re.compile(r"^[A-Za-z][A-Za-z .'-]{1,118}$")
COLLEGE_ID_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9/_-]{3,58}$")
DISPOSABLE_DOMAINS = {"mailinator.com", "tempmail.com", "10minutemail.com", "yopmail.com"}


# ---------- Auth & Users ----------
class UserRegister(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)
    college: str = Field(min_length=2, max_length=200)
    college_id: str = Field(min_length=4, max_length=60)
    branch: Optional[str] = Field(default="", max_length=120)

    @field_validator("name")
    @classmethod
    def validate_real_name(cls, v: str) -> str:
        cleaned = " ".join(v.strip().split())
        if not NAME_RE.match(cleaned) or len(cleaned.replace(" ", "")) < 3:
            raise ValueError("Enter a valid full name using letters only (e.g. Naina Kumari).")
        return cleaned

    @field_validator("email")
    @classmethod
    def validate_email_domain(cls, v: EmailStr) -> EmailStr:
        domain = str(v).split("@")[-1].lower()
        if domain in DISPOSABLE_DOMAINS or "." not in domain:
            raise ValueError("Please provide a valid institutional or personal email address.")
        return v

    @field_validator("college_id")
    @classmethod
    def validate_college_id(cls, v: str) -> str:
        cleaned = v.strip().upper()
        if not COLLEGE_ID_RE.match(cleaned):
            raise ValueError("Enter a valid College ID (4–60 chars, letters/numbers/-/_ e.g. HIT-2026-CS042).")
        return cleaned


class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class UserProfileUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=120)
    college: Optional[str] = Field(default=None, max_length=200)
    college_id: Optional[str] = Field(default=None, min_length=4, max_length=60)
    branch: Optional[str] = Field(default=None, max_length=120)
    skills: Optional[List[str]] = None
    github_url: Optional[str] = Field(default=None, max_length=300)
    linkedin_url: Optional[str] = Field(default=None, max_length=300)
    bio: Optional[str] = Field(default=None, max_length=1000)
    public_profile: Optional[bool] = None

    @field_validator("name")
    @classmethod
    def validate_name_opt(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return v
        cleaned = " ".join(v.strip().split())
        if not NAME_RE.match(cleaned):
            raise ValueError("Enter a valid name using letters only.")
        return cleaned

    @field_validator("college_id")
    @classmethod
    def validate_college_id_opt(cls, v: Optional[str]) -> Optional[str]:
        if v is None or v.strip() == "":
            return v
        cleaned = v.strip().upper()
        if not COLLEGE_ID_RE.match(cleaned):
            raise ValueError("College ID must be 4–60 characters (letters, numbers, -, /, _).")
        return cleaned


class UserOut(BaseModel):
    id: int
    name: str
    email: EmailStr
    role: str
    approval_status: str
    is_active: bool
    college: str
    college_id: str
    branch: str
    skills: List[str]
    github_url: str
    linkedin_url: str
    bio: str
    public_profile: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# ---------- Courses & Lessons ----------
class LessonCreate(BaseModel):
    title: str = Field(min_length=2, max_length=200)
    order_index: int = Field(default=1, ge=1)
    duration_minutes: int = Field(default=15, ge=1, le=600)
    summary: str = Field(default="", max_length=400)
    content_markdown: str = Field(min_length=10)
    star_x: float = Field(default=50.0, ge=5.0, le=95.0)
    star_y: float = Field(default=50.0, ge=5.0, le=95.0)


class LessonCheckpointOut(BaseModel):
    id: str
    prompt: str
    options: List[str]
    correct_index: int
    explanation: str
    topic: str


class LessonOut(BaseModel):
    id: int
    course_id: int
    title: str
    order_index: int
    duration_minutes: int
    summary: str
    content_markdown: str
    checkpoints: List[dict] = []
    star_x: float
    star_y: float
    completed: bool = False
    notes: str = ""
    checkpoint_results: Dict[str, dict] = {}

    model_config = {"from_attributes": True}


class CourseCreate(BaseModel):
    title: str = Field(min_length=3, max_length=200)
    slug: Optional[str] = Field(default=None, max_length=160)
    subtitle: str = Field(default="", max_length=300)
    description: str = Field(min_length=10)
    category: str = Field(min_length=2, max_length=80)
    level: str = Field(default="Intermediate")
    duration: str = Field(default="4 Weeks", max_length=60)
    constellation_name: str = Field(default="Lyra", max_length=80)
    accent_color: str = Field(default="violet", max_length=30)
    is_published: bool = True


class CourseSummary(BaseModel):
    id: int
    slug: str
    title: str
    subtitle: str
    description: str
    category: str
    level: str
    duration: str
    constellation_name: str
    accent_color: str
    instructor_name: str = "ASTRALENS Faculty"
    lesson_count: int = 0
    exam_count: int = 0
    enrolled: bool = False
    progress_pct: float = 0.0
    is_published: bool = True


class CourseDetail(CourseSummary):
    lessons: List[LessonOut] = []


class LessonProgressUpdate(BaseModel):
    completed: Optional[bool] = None
    notes: Optional[str] = Field(default=None, max_length=10000)
    checkpoint_answers: Optional[Dict[str, int]] = None


# ---------- Exams & Questions ----------
class QuestionCreate(BaseModel):
    prompt: str = Field(min_length=5)
    options: List[str] = Field(min_length=2, max_length=6)
    correct_index: int = Field(ge=0)
    explanation: str = Field(default="")
    topic: str = Field(default="General", max_length=100)
    points: int = Field(default=1, ge=1, le=20)
    order_index: int = Field(default=1, ge=1)


class QuestionPublicOut(BaseModel):
    id: int
    prompt: str
    options: List[str]
    topic: str
    points: int
    order_index: int

    model_config = {"from_attributes": True}


class QuestionReviewOut(QuestionPublicOut):
    correct_index: int
    selected_index: Optional[int] = None
    is_correct: bool = False
    explanation: str = ""


class TopicDiagnosticOut(BaseModel):
    topic: str
    correct: int
    total: int
    accuracy: float
    status: str  # "Mastered" | "Needs Polish" | "Weak Area"
    advice: str
    recommended_lesson_title: Optional[str] = None


class LeaderboardEntryOut(BaseModel):
    rank: int
    student_name: str
    college_id: str
    score_pct: float
    time_taken_seconds: int
    is_current_user: bool = False


class ExamCreate(BaseModel):
    course_id: int
    title: str = Field(min_length=3, max_length=200)
    description: str = Field(default="")
    duration_minutes: int = Field(default=15, ge=1, le=180)
    unlock_percentage: int = Field(default=50, ge=0, le=100)
    passing_score: int = Field(default=60, ge=1, le=100)
    max_attempts: int = Field(default=5, ge=1, le=50)
    is_published: bool = True


class ExamSubmit(BaseModel):
    answers: Dict[str, int]
    time_taken_seconds: int = Field(default=0, ge=0)


class ExamListItem(BaseModel):
    id: int
    course_id: int
    course_title: str
    course_slug: str
    title: str
    description: str
    duration_minutes: int
    unlock_percentage: int
    passing_score: int
    max_attempts: int
    question_count: int
    course_progress_pct: float
    is_unlocked: bool
    pct_left_to_unlock: float
    attempts_used: int
    best_score: Optional[float] = None
    latest_score: Optional[float] = None
    latest_attempt_id: Optional[int] = None


class AttemptResultOut(BaseModel):
    id: int
    exam_id: int
    exam_title: str
    course_id: int
    course_slug: str
    course_title: str
    score_pct: float
    correct_count: int
    total_questions: int
    passed: bool
    passing_score: int
    time_taken_seconds: int
    submitted_at: datetime
    rank: int
    total_participants: int
    percentile: float
    topic_breakdown: List[TopicDiagnosticOut]
    leaderboard: List[LeaderboardEntryOut]
    questions: List[QuestionReviewOut]


# ---------- Doubt Sessions ----------
class DoubtSessionCreate(BaseModel):
    course_id: Optional[int] = None
    topic: str = Field(min_length=2, max_length=160)
    question: str = Field(min_length=8, max_length=4000)
    mode: str = Field(default="live_session", pattern="^(live_session|qa_thread)$")
    preferred_slot: str = Field(default="Today · 6:00 PM IST", max_length=100)


class DoubtSessionReply(BaseModel):
    mentor_reply: str = Field(min_length=2, max_length=4000)
    status: str = Field(default="resolved", pattern="^(scheduled|live|resolved)$")
    meeting_link: Optional[str] = Field(default="", max_length=300)


class DoubtSessionOut(BaseModel):
    id: int
    user_id: int
    student_name: str
    college_id: str
    course_id: Optional[int]
    course_title: str
    topic: str
    question: str
    mode: str
    preferred_slot: str
    status: str
    meeting_link: str
    mentor_reply: str
    replied_by_name: str
    created_at: datetime
    updated_at: datetime


# ---------- Certificates ----------
class CertificateOut(BaseModel):
    id: int
    certificate_code: str
    user_id: int
    student_name: str
    college: str = ""
    college_id: str = ""
    course_id: int
    course_title: str
    course_slug: str
    course_category: str = ""
    course_level: str = ""
    course_duration: str = ""
    constellation_name: str = ""
    skills_verified: List[str] = []
    mastery_summary: str = ""
    final_score: float
    issued_at: datetime
    revoked: bool
    verify_url: str


class CertificateVerifyOut(BaseModel):
    valid: bool
    status: str  # "Verified" | "Revoked" | "Not found"
    certificate_code: Optional[str] = None
    student_name: Optional[str] = None
    college: Optional[str] = None
    college_id: Optional[str] = None
    course_title: Optional[str] = None
    course_category: Optional[str] = None
    course_level: Optional[str] = None
    course_duration: Optional[str] = None
    constellation_name: Optional[str] = None
    skills_verified: List[str] = []
    mastery_summary: Optional[str] = None
    final_score: Optional[float] = None
    issued_at: Optional[datetime] = None


# ---------- Internships & Applications ----------
class InternshipCreate(BaseModel):
    title: str = Field(min_length=3, max_length=200)
    company: str = Field(min_length=2, max_length=160)
    domain: str = Field(min_length=2, max_length=80)
    location: str = Field(default="Remote", max_length=120)
    is_remote: bool = True
    duration: str = Field(default="3 Months", max_length=60)
    stipend: str = Field(default="₹18,000 / month", max_length=80)
    stipend_amount: int = Field(default=18000, ge=0)
    description: str = Field(min_length=10)
    requirements: List[str] = []
    skills: List[str] = []
    deadline: str = Field(default="2026-12-31", max_length=40)
    is_open: bool = True


class InternshipOut(BaseModel):
    id: int
    title: str
    company: str
    domain: str
    location: str
    is_remote: bool
    duration: str
    stipend: str
    stipend_amount: int
    description: str
    requirements: List[str]
    skills: List[str]
    deadline: str
    is_open: bool
    created_at: datetime
    applied: bool = False
    application_status: Optional[str] = None


class ApplicationOut(BaseModel):
    id: int
    user_id: int
    student_name: str
    student_email: str
    internship_id: int
    internship_title: str
    company: str
    domain: str
    status: str
    cover_note: str
    resume_filename: str
    applied_at: datetime
    updated_at: datetime


class ApplicationStatusUpdate(BaseModel):
    status: str = Field(pattern="^(applied|shortlisted|selected|rejected)$")


# ---------- Notifications & Support ----------
class NotificationOut(BaseModel):
    id: int
    title: str
    message: str
    type: str
    link: str
    is_read: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class SupportTicketCreate(BaseModel):
    subject: str = Field(min_length=3, max_length=200)
    category: str = Field(default="General", max_length=80)
    message: str = Field(min_length=10, max_length=4000)


class SupportTicketOut(BaseModel):
    id: int
    user_id: int
    subject: str
    category: str
    message: str
    status: str
    admin_reply: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
