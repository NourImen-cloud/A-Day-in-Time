from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "A Day in Time API"
    app_version: str = "0.1.0"
    database_url: str = "sqlite:///./a_day_in_time.db"
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"
    user_agent: str = "ADayInTime/0.1 (https://github.com/a-day-in-time; archival-time-capsule)"
    http_timeout_seconds: float = 15.0

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


settings = Settings()
