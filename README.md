<div align="center">

# ✦ ASTRALENS

### *See clearly. Learn deeply. Rise with proof.*

A 3D interactive learning, live mentor doubt-session, rank analytics, internship, and verifiable credential observatory.

[![Live Website](https://img.shields.io/badge/Live%20App-Render-8B5CF6?style=for-the-badge&logo=render&logoColor=white)](https://astralens-web.onrender.com)
[![API Docs](https://img.shields.io/badge/API%20Docs-FastAPI-14B8A6?style=for-the-badge&logo=fastapi&logoColor=white)](https://astralens-api.onrender.com/docs)
[![Frontend](https://img.shields.io/badge/Frontend-React%20%2B%20TypeScript%20%2B%20Vite-38BDF8?style=for-the-badge&logo=react&logoColor=white)](#tech-stack)
[![Backend](https://img.shields.io/badge/Backend-FastAPI%20%2B%20SQLAlchemy-F59E0B?style=for-the-badge&logo=python&logoColor=white)](#tech-stack)

</div>

---

## 🌐 Live Deployment

| Resource | URL |
| :--- | :--- |
| **Live Web Platform** | https://astralens-web.onrender.com |
| **Public Certificate Verification** | https://astralens-web.onrender.com/verify/AST-2026-STAR01 |
| **Backend API & Swagger Docs** | https://astralens-api.onrender.com/docs |
| **GitHub Repository** | https://github.com/Naina137/astralens |

---

## 🔭 What Is ASTRALENS?

**ASTRALENS** combines **ASTRA** (*Stars of Skill*) and **LENS** (*Clarity on Weak Spots*):

- Instead of passive video checklists, every course is charted as an interactive **star constellation** paired with structured **theory**, **mid-lesson checkpoint questions**, **timed mastery exams**, **instant rank & peer leaderboards**, **Topic Mastery Radar graphs**, and **live mentor doubt rooms**.
- Public learners can register using a **validated full name, valid email, college name, and College ID**, get verified by an **Administrator**, enroll across multiple courses in 1 click without re-logging in, apply for internships with resume upload, and earn **QR-verified PDF certificates**.

---

## ✨ Key Features

### 1. 3D Kinetic & Accessible Interface
- **3D Orbital Hero Observatory**: Rotating 3D orbital rings, floating telemetry badges (`Exam Rank`, `Doubt Session LIVE`, `QR Verified`), and a cursor-tracking eye-star lens (`AstralensLogo`).
- **Interactive Constellation Starfield**: Drifting stars that connect near your cursor plus shooting stars, 3D tilt cards, magnetic buttons, `Ctrl + K` Command Palette, dark/light themes, and `prefers-reduced-motion` support.
- **Focus Mode**: Distraction-free lesson reader inside the Lesson Player.

### 2. 8 Theory-Rich Courses & Mid-Lesson Checkpoints
- **8 Full Tracks**:
  1. *Python Data Structures & Algorithms* (`Orion`)
  2. *Data Analytics with Python* (`Lyra`)
  3. *Full-Stack Engineering: React & FastAPI* (`Cassiopeia`)
  4. *Applied AI & Machine Learning Systems* (`Cygnus`)
  5. *Cloud Architecture, Docker & DevOps* (`Andromeda`)
  6. *Database Systems, SQL & Query Tuning* (`Draco`)
  7. *Cybersecurity, Cryptography & Ethical Defense* (`Perseus`)
  8. *System Design & Distributed Scalability* (`Pegasus`)
- **Inline Checkpoints & Weakness Radar**: Every lesson embeds mid-lesson MCQs that immediately flag weak concepts and link straight to mentor doubt sessions.
- **Seamless 1-Click Multi-Course Enrollment**: 7-day persistent JWT sessions and cached auth let learners enroll in and switch between courses with zero re-logins.

### 3. Timed Exams, Instant Rank & Comparative Graphs
- **Unlock Progression**: 16 timed MCQ assessments (2 per course) that unlock at course completion thresholds, with glowing countdown rings and answer explanations.
- **Post-Exam Rank & Leaderboard**: Displays exact rank (e.g., `#1 of 4`), percentile, completion time, and a live peer leaderboard with College IDs.
- **Visual Performance Graphs (`Recharts`)**:
  - **Topic Mastery Radar (Spider Chart)**: Plots accuracy across Lesson + Exam topics against an 80% Mastery Target.
  - **Your Score vs Peer Class Average & Completion (`ComposedChart`)**: Compares your score, class average, and course progress side-by-side.

### 4. Live Doubt Sessions & Mentor Room
- Book **Live 1:1 / Mentor Room** time slots or post **Async Q&A** threads directly from any lesson or weak exam topic, with real-time status updates (`scheduled` -> `live` -> `resolved`).

### 5. Verifiable PDF Certificates & Internships
- **Official PDF Certificates (`ReportLab` + `qrcode`)**: Includes student name, College & College ID, curriculum modules verified, mastery citation, dual signatures, and a QR code linking to the public verification page.
- **Internships & Placements**: Filterable opportunities, validated PDF/DOC/DOCX resume uploads, and live application status tracking (`applied` -> `shortlisted` -> `selected` / `rejected`).

### 6. Public Signup Validation, Instructor Studio & Admin Console
- **Validated Public Signups**: Enforces real alphabetic full names, valid non-disposable email domains, college names, and College IDs, queued for **Admin Approval** (`/admin` -> **Approvals**).
- **Instructor Studio (`/instructor`)**: Create courses, lessons, timed MCQ exams, answer live student doubts, and inspect student scores.
- **Admin Console (`/admin`)**: Approve/reject public signups, manage users/internships/applications/certificates, view platform analytics, and export CSV reports.

---

## 🛠️ Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Recharts, Lucide Icons
- **Backend**: FastAPI, SQLAlchemy 2, SQLite (PostgreSQL-ready), Pydantic v2, PyJWT, Bcrypt, ReportLab, QRCode, Pillow
- **Deployment**: Render (`render.yaml` Blueprint: `astralens-api` + `astralens-web`) and Vercel-ready (`frontend/vercel.json`)

---

## 📁 Project Structure

```text
astralens/
├── backend/
│   ├── app/
│   │   ├── routers/           # auth, courses, exams, doubts, certificates, internships, portal, admin
│   │   ├── services/          # certificate_pdf (ReportLab + QR), progress_service
│   │   ├── config.py          # App settings, 7-day JWT expiry, PUBLIC_APP_URL
│   │   ├── database.py        # SQLite / PostgreSQL SQLAlchemy engine
│   │   ├── main.py            # FastAPI app, CORS, startup seed
│   │   ├── models.py          # 14 SQLAlchemy ORM tables
│   │   ├── schemas.py         # Pydantic v2 validation schemas
│   │   └── security.py        # Bcrypt hashing, PyJWT auth, sliding-window rate limiter
│   ├── tests/test_api.py      # Pytest integration suite
│   ├── .env.example
│   ├── requirements.txt
│   └── seed.py                # Seeds 8 courses, 16 exams, 5 internships, ranks, doubts & demo users
├── frontend/
│   ├── src/
│   │   ├── components/        # AstralensLogo, HeroOrbital3D, StarfieldCanvas, TiltCard,
│   │   │                      # ConstellationProgress, ProgressRing, StarConfetti, CommandPalette
│   │   ├── context/           # AuthContext, ThemeContext
│   │   ├── lib/api.ts         # Typed API client
│   │   ├── pages/             # Landing, CoursesCatalog, CourseDetail, VerifyCertificate, Auth, Legal
│   │   │   └── portal/        # Dashboard, MyCourses, LessonPlayer, Exams, ExamRunner, ExamResult,
│   │   │                      # MarksAnalytics, Doubts, Internships, Certificates, Notifications, Profile, Help
│   │   └── App.tsx
│   ├── .env.example
│   ├── package.json
│   └── vercel.json
├── render.yaml                # Render Blueprint (astralens-api + astralens-web)
└── README.md
```

---

## 🗄️ Database Schema (14 Tables)

`users` · `courses` · `lessons` · `enrollments` · `lesson_progress` · `exams` · `questions` · `attempts` · `certificates` · `internships` · `applications` · `doubt_sessions` · `notifications` · `support_tickets`

---

## 🔑 Demo Credentials

| Role | Email | Password | Notes |
| :--- | :--- | :--- | :--- |
| **Student** | `naina@astralens.edu` | `Student@123` | College ID: `HIT-2026-CS042` |
| **Instructor / Mentor** | `instructor@astralens.edu` | `Instructor@123` | Access `/instructor` studio & Doubt Room |
| **Admin** | `admin@astralens.edu` | `Admin@123` | Access `/admin` Approvals, Analytics & CSV Export |
| **Demo Certificate ID** | `AST-2026-STAR01` | — | Verify at `/verify/AST-2026-STAR01` |

---

## 🚀 Local Setup

### 1. Backend (FastAPI)
```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
# source venv/bin/activate

pip install -r requirements.txt
python seed.py
uvicorn app.main:app --reload --port 8000
```

Run backend tests:
```bash
pytest -v
```

### 2. Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```

Open `http://127.0.0.1:5173`.

---

## 👩‍💻 Author

**Naina Kumari**
- GitHub: [@Naina137](https://github.com/Naina137)
- Email: `nainaguptaias407@gmail.com`

---

<div align="center">
  <sub>Built with clarity, curiosity, and craft — <b>ASTRALENS</b></sub>
</div>
