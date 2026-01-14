from pydantic import BaseModel
from typing import Optional


class Token(BaseModel):
    access_token: str
    token_type: str
    user: Optional["UserResponse"] = None


class UserResponse(BaseModel):
    id: int
    email: str
    name: Optional[str]
    is_admin: bool
    
    class Config:
        from_attributes = True

