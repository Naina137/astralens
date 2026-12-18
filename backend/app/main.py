from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import Base, SessionLocal, engine
from app.models import User
from app.routers import admin, auth, certificates, courses, doubts, exams, internships, portal


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    # Seed initial demo data if database is empty
    db = SessionLocal()
    try:
        if db.query(User).count() == 0:
            from seed import run_seed
            run_seed(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="ASTRALENS API",
    description="See clearly. Learn deeply. Rise with proof. Backend API for ASTRALENS learning, rank & career observatory.",
    version="2.0.0",
    lifespan=lifespan,
)

origins = [
    settings.FRONTEND_URL,
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(dict.fromkeys(origins)),
    allow_origin_regex=r"https://.*\.(vercel\.app|onrender\.com)",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(courses.router)
app.include_router(exams.router)
app.include_router(certificates.router)
app.include_router(internships.router)
app.include_router(portal.router)
app.include_router(doubts.router)
app.include_router(admin.router)


@app.get("/api/health")
def health_check():
    return {"status": "ok", "brand": "ASTRALENS", "tagline": "See clearly. Learn deeply. Rise with proof."}
