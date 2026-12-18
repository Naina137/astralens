# ASTRALENS — *See clearly. Learn deeply. Rise with proof.*

An original 3D interactive learning, live mentor doubt-session, rank analytics, internship, and verifiable credential observatory.

- **ASTRA** (*Stars of Skill*): Every course is charted as a constellation of deep theory modules + mid-lesson checkpoints.
- **LENS** (*Clarity on Weak Spots*): Instant post-exam rank, peer leaderboard, Topic Mastery Radar spider chart, and live mentor doubt rooms show exactly where you shine and where you are weak.
- **Public-Ready + Admin-Verified**: Anyone can register with a valid full name, valid email, college, and College ID, and Admins approve access cleanly from the Admin Console.

---

## Folder Structure

```text
astralens/
├── backend/
│   ├── app/
│   │   ├── routers/         # auth, courses, exams, doubts, certificates, internships, portal, admin
│   │   ├── services/        # certificate_pdf (ReportLab + QR), progress_service
│   │   ├── config.py
│   │   ├── database.py      # SQLite dev / PostgreSQL-ready SQLAlchemy
│   │   ├── main.py          # FastAPI entrypoint
│   │   ├── models.py        # 14 SQLAlchemy ORM models
│   │   ├── schemas.py       # Pydantic v2 validation (Name, Email, College ID, Checkpoints)
│   │   └── security.py      # Bcrypt hashing, 7-day PyJWT tokens, sliding-window rate limiter
│   ├── tests/test_api.py
│   ├── .env.example
│   ├── requirements.txt
│   └── seed.py              # 8 theory-rich courses, 16 exams, 5 internships, peer ranks & doubts
├── frontend/
│   ├── src/
│   │   ├── components/      # AstralensLogo, HeroOrbital3D, StarfieldCanvas, TiltCard,
│   │   │                    # ConstellationProgress, ProgressRing, StarConfetti, CommandPalette
│   │   ├── context/         # AuthContext (7-day persistent session), ThemeContext
│   │   ├── pages/           # Landing, CoursesCatalog, CourseDetail, VerifyCertificate, Auth, Legal
│   │   │   └── portal/      # Dashboard, MyCourses, LessonPlayer (+ Checkpoints & Focus Mode),
│   │   │                    # Exams, ExamRunner, ExamResult (Rank + Weak Topics),
│   │   │                    # MarksAnalytics (Radar + Score vs Class Avg), Doubts, Internships, Certificates
│   │   └── App.tsx
│   ├── .env.example
│   ├── package.json
│   └── vercel.json
├── render.yaml
└── README.md
```

---

## Demo Credentials

- **Student**: `naina@astralens.edu` / `Student@123` (`HIT-2026-CS042`)
- **Instructor / Mentor**: `instructor@astralens.edu` / `Instructor@123`
- **Admin**: `admin@astralens.edu` / `Admin@123`
- **Demo Certificate Verification**: `/verify/AST-2026-STAR01`

---

## Local Setup & Run

### Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python seed.py
uvicorn app.main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```
