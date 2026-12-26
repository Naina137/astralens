<div align="center">

# ✦ ASTRALENS ✦

### *See clearly. Learn deeply. Rise with proof.*

A 3D interactive learning observatory uniting **constellation skill tracks, live mentor doubt rooms, timed mastery exams, comparative rank analytics, internships & QR-verified PDF certificates**.

<br />

[![Live Website](https://img.shields.io/badge/LIVE_APP-astralens--ap.onrender.com-8B5CF6?style=for-the-badge&logo=render&logoColor=white)](https://astralens-ap.onrender.com)
[![Verify Certificate](https://img.shields.io/badge/QR_VERIFY-AST--2026--STAR01-14B8A6?style=for-the-badge&logo=checkmarx&logoColor=white)](https://astralens-ap.onrender.com/verify/AST-2026-STAR01)
[![Frontend](https://img.shields.io/badge/React%2018-TypeScript%20%2B%20Vite-38BDF8?style=for-the-badge&logo=react&logoColor=white)](#tech-stack)
[![Backend](https://img.shields.io/badge/FastAPI-SQLAlchemy%20%2B%20JWT-F59E0B?style=for-the-badge&logo=fastapi&logoColor=white)](#tech-stack)

<br />

**[🌐 Launch ASTRALENS](https://astralens-ap.onrender.com)** &nbsp;·&nbsp; **[✨ Features](#-key-features)** &nbsp;·&nbsp; **[🔑 Demo Accounts](#-demo-credentials)** &nbsp;·&nbsp; **[🚀 Local Setup](#-local-setup)** &nbsp;·&nbsp; **[🎤 About the Author](#-behind-the-build--the-author)**

</div>

---

## 🌐 Live Deployment

| Resource | Link |
| :--- | :--- |
| **Live Web Platform** | **https://astralens-ap.onrender.com** |
| **Public Certificate Verification** | **https://astralens-ap.onrender.com/verify/AST-2026-STAR01** |
| **Backend API & Swagger Docs** | https://astralens-api.onrender.com/docs |
| **GitHub Repository** | https://github.com/Naina137/astralens |

---

## 🔭 What Is ASTRALENS?

**ASTRALENS** fuses **ASTRA** (*Stars of Skill*) and **LENS** (*Clarity on Weak Spots*).

Instead of passive video checklists where progress looks good on paper but fails under pressure, every course is charted as a living **star constellation** paired with structured **theory**, **mid-lesson checkpoint MCQs**, **timed mastery exams**, **instant rank & peer leaderboards**, **Topic Mastery Radar graphs**, and **live mentor doubt rooms**.

Public learners register with a **validated full name, valid email, college name, and College ID**, pass through **Admin Verification**, enroll across multiple tracks in **1 click** without re-logging in, apply for internships with resume upload, and earn **QR-verified PDF certificates**.

---

## ✨ Key Features

### 1. 3D Kinetic & Accessible Observatory
- **3D Orbital Hero (`HeroOrbital3D`)**: Rotating 3D orbital rings, floating telemetry badges (`Exam Rank`, `Doubt Session LIVE`, `QR Verified`), and a cursor-tracking eye-star lens (`AstralensLogo`).
- **Interactive Constellation Starfield**: Drifting stars that link near your cursor, shooting stars, 3D tilt cards, magnetic buttons, `Ctrl + K` Command Palette, dark/light themes, and `prefers-reduced-motion` support.
- **Focus Mode**: Distraction-free lesson reader inside the Lesson Player.

### 2. 8 Constellation Tracks & Mid-Lesson Checkpoints
- *Python Data Structures & Algorithms* (`Orion`)
- *Data Analytics with Python* (`Lyra`)
- *Full-Stack Engineering: React & FastAPI* (`Cassiopeia`)
- *Applied AI & Machine Learning Systems* (`Cygnus`)
- *Cloud Architecture, Docker & DevOps* (`Andromeda`)
- *Database Systems, SQL & Query Tuning* (`Draco`)
- *Cybersecurity, Cryptography & Ethical Defense* (`Perseus`)
- *System Design & Distributed Scalability* (`Pegasus`)

Inline checkpoints flag weak concepts immediately and jump straight into mentor doubt rooms, backed by 7-day persistent JWT sessions for effortless multi-course switching.

### 3. Timed Exams, Live Rank & Comparative Analytics
- **16 Timed MCQ Assessments** (2 per course) with glowing countdown rings, unlock thresholds, and detailed answer explanations.
- **Instant Rank & Leaderboard**: Displays exact rank (e.g., `#1 of 4`), percentile, completion time, and live peer rankings with College IDs.
- **Visual Performance Graphs (`Recharts`)**:
  - **Topic Mastery Radar (Spider Chart)** vs an 80% Mastery Target
  - **Your Score vs Peer Class Average & Progress (`ComposedChart`)**

### 4. Live Doubt Sessions & Mentor Room
- Schedule **Live 1:1 / Mentor Room** sessions or post **Async Q&A** threads directly from any lesson or weak exam topic (`scheduled` → `live` → `resolved`).

### 5. QR-Verified PDF Certificates & Internships
- **Official PDF Certificates (`ReportLab` + `qrcode`)**: Includes student name, College & College ID, verified modules, mastery citation, dual signatures, and a live scannable QR code pointing to `/verify/<certificate_id>`.
- **Internships & Placements**: Filterable roles, validated PDF/DOC/DOCX resume uploads, and live status tracking (`applied` → `shortlisted` → `selected` / `rejected`).

### 6. Validated Signups, Instructor Studio & Admin Console
- **Public Signup Validation**: Enforces alphabetic full names, non-disposable email domains, college names, and College IDs, queued under `/admin` → **Approvals**.
- **Instructor Studio (`/instructor`)**: Author courses, lessons, and timed MCQ exams, answer doubts, and track learner scores.
- **Admin Console (`/admin`)**: Approve/reject signups, manage users, internships, applications, and certificates, view analytics, and export CSV reports.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18 · TypeScript · Vite · Tailwind CSS · Framer Motion · Recharts · Lucide Icons |
| **Backend** | FastAPI · SQLAlchemy 2 · SQLite (PostgreSQL-ready) · Pydantic v2 · PyJWT · Bcrypt |
| **Documents & QR** | ReportLab · QRCode · Pillow |
| **Testing** | Pytest API integration suite |
| **Deployment** | Render (`render.yaml` Blueprint) & Vercel-ready (`frontend/vercel.json`) |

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

**Database Schema (14 Tables):**  
`users` · `courses` · `lessons` · `enrollments` · `lesson_progress` · `exams` · `questions` · `attempts` · `certificates` · `internships` · `applications` · `doubt_sessions` · `notifications` · `support_tickets`

---

## 🔑 Demo Credentials

| Role | Email | Password | Notes |
| :--- | :--- | :--- | :--- |
| **Student** | `naina@astralens.edu` | `Student@123` | College ID: `HIT-2026-CS042` |
| **Instructor / Mentor** | `instructor@astralens.edu` | `Instructor@123` | `/instructor` studio & Doubt Room |
| **Admin** | `admin@astralens.edu` | `Admin@123` | `/admin` Approvals, Analytics & CSV Export |
| **Certificate ID** | `AST-2026-STAR01` | — | [Verify publicly →](https://astralens-ap.onrender.com/verify/AST-2026-STAR01) |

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

Run tests:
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

## 🎤 Behind the Build — The Author

<div align="center">

### **Naina Gupta (`@Naina137`)**
**Full-Stack Developer &nbsp;·&nbsp; CTF Solver &nbsp;·&nbsp; Writer &nbsp;·&nbsp; Rapper**

</div>

Most builders pick one lane. I built mine where **logic, security, ink, and rhythm** collide.

- **💻 Full-Stack Developer** — From FastAPI schemas and SQLAlchemy relationships to 3D React motion and live Render deploys, I care deeply about engineering things that actually ship and feel alive.
- **🏴 CTF Solver** — Solving capture-the-flag challenges trains you to look beneath the surface, spot blind spots before attackers do, and design validation, auth, and proof systems with rigor.
- **✍️ Writer** — Good platforms speak like humans, not manuals. Writing shapes how I name constellations, frame feedback, and build experiences people remember.
- **🎧 Rapper** — Cadence, precision, wordplay, and presence. Every screen should move like a tight verse — zero wasted frames, strong hook, unmistakable identity.

> *"Mapping weak spots in the dark till the radar glows,*  
> *Writing bars in my notebook, shipping full-stack flows,*  
> *Capturing flags with the logic, giving pixels a voice,*  
> *From localhost dreams to live stars — built by choice."*

<div align="center">

[![GitHub Profile](https://img.shields.io/badge/GitHub-@Naina137-1B1512?style=flat-square&logo=github&logoColor=white)](https://github.com/Naina137)
[![Live App](https://img.shields.io/badge/Live-astralens--ap.onrender.com-8B5CF6?style=flat-square&logo=render&logoColor=white)](https://astralens-ap.onrender.com)
[![Email](https://img.shields.io/badge/Email-nainaguptaias407%40gmail.com-14B8A6?style=flat-square&logo=gmail&logoColor=white)](mailto:nainaguptaias407@gmail.com)

<br />

*If ASTRALENS resonated with you, drop a ⭐ on the repo — it fuels the next constellation.*

**Built with clarity, rhythm, and proof by Naina Gupta (`@Naina137`).**

</div>
