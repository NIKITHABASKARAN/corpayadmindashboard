from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    # Database
    database_url: str = "postgresql://user:password@localhost:5432/dashboard_db"
    
    # JWT
    jwt_secret_key: str = "your-secret-key-here-change-in-production"
    jwt_algorithm: str = "HS256"
    jwt_expiration_hours: int = 24
    
    # OAuth
    google_client_id: str = ""
    google_client_secret: str = ""
    microsoft_client_id: str = ""
    microsoft_client_secret: str = ""
    oauth_redirect_uri: str = "http://localhost:8000/api/admin/auth/callback"
    
    # CORS
    cors_origins: List[str] = ["http://localhost:3000", "http://localhost:5173"]
    
    # File Storage
    upload_dir: str = "./uploads"
    max_file_size_mb: int = 50
    
    # External APIs
    share_price_api_url: str = ""
    share_price_api_key: str = ""
    linkedin_api_url: str = ""
    linkedin_api_key: str = ""
    powerbi_client_id: str = ""
    powerbi_client_secret: str = ""
    powerbi_tenant_id: str = ""
    powerbi_workspace_id: str = ""
    
    # Environment
    environment: str = "development"
    
    class Config:
        env_file = ".env"
        case_sensitive = False


settings = Settings()

