from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_NAME: str = "ASTRALENS"
    ENVIRONMENT: str = "development"
    SECRET_KEY: str = "astralens-dev-secret-change-in-production-9f8a7b6c5d4e3f2a"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 10080  # 7 days seamless session
    DATABASE_URL: str = "sqlite:///./astralens.db"
    FRONTEND_URL: str = "http://127.0.0.1:5173"
    PUBLIC_APP_URL: str = "https://astralens.vercel.app"
    BACKEND_URL: str = "https://astralens-api.onrender.com"
    UPLOAD_DIR: str = "uploads/resumes"
    MAX_UPLOAD_MB: int = 5

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def upload_path(self) -> Path:
        p = Path(self.UPLOAD_DIR)
        p.mkdir(parents=True, exist_ok=True)
        return p


settings = Settings()
