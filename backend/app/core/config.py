from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    ENV: str = "dev"                                   # dev | prod
    DATABASE_URL: str                                  # postgresql+psycopg://user:pass@host/db
    JWT_SECRET: str
    JWT_EXPIRE_MINUTES: int = 60 * 24 * 7

    ANTHROPIC_API_KEY: str = ""
    MODEL_NAME: str = "claude-haiku-5-5"
    MAX_TOKENS: int = 1500

    GOOGLE_CLIENT_ID: str = ""

    FRONTEND_URL: str = "http://localhost:5173"        # dùng cho CORS và link đặt lại mật khẩu
    RESEND_API_KEY: str = ""                           # trống: in link reset ra log (chỉ dùng khi dev)
    EMAIL_FROM: str = "FTaxAI <no-reply@example.com>"

    DAILY_MESSAGE_LIMIT: int = 40
    RESET_TOKEN_MINUTES: int = 15


settings = Settings()