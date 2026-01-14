from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.sql import func
from app.database import Base


class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    name = Column(String(255))
    provider = Column(String(50))  # 'google' or 'microsoft'
    provider_id = Column(String(255))  # OAuth provider user ID
    is_admin = Column(Integer, default=1)  # 1 for admin, 0 for regular user
    last_login = Column(DateTime(timezone=True))
    created_at = Column(DateTime(timezone=True), server_default=func.now())

