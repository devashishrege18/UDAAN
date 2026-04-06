"""
Application settings — loaded from environment variables / .env file.
"""
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    APP_NAME: str = "UDAAN"
    DEBUG: bool = True
    DATABASE_URL: str = "sqlite:///./udaan.db"
    SECRET_KEY: str = "change-me-in-production"

    # CORS — comma-separated allowed origins
    CORS_ORIGINS: str = "http://localhost:3000"

    # Auto-seed database on startup (useful for ephemeral hosting)
    AUTO_SEED: bool = False

    # LLM / AI keys (for explanation generator, recommendation engine)
    OPENAI_API_KEY: str = ""

    class Config:
        env_file = ".env"


settings = Settings()
