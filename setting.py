import os
from dotenv import load_dotenv

ENV = os.getenv("ENV", "dev")

env_file = f".env.{ENV}"
if os.path.exists(env_file):
    load_dotenv(env_file, override=True)
elif os.path.exists(".env"):
    load_dotenv(".env", override=True)


class Settings:
    def __init__(self):
        self.ENV: str = ENV

        # Database
        self.DB_URL: str = os.getenv("DB_URL", "sqlite:///./astrologer.db")
        self.DB_ECHO: bool = os.getenv("DB_ECHO", "false").lower() in ("1", "true", "yes")

        # LLM (OpenAI-compatible)
        self.LLM_URL: str = os.getenv("LLM_URL", "")
        self.LLM_API_KEY: str = os.getenv("LLM_API_KEY", "")
        self.LLM_MODEL: str = os.getenv("LLM_MODEL", "gpt-4o-mini")

        # Server
        self.HOST: str = os.getenv("HOST", "localhost")
        self.PORT: int = int(os.getenv("PORT", "8125"))


settings = Settings()
