from pydantic import BaseModel
from typing import Optional, List, Any

# Generic Response Wrapper
class StandardResponse(BaseModel):
    success: bool
    message: str
    data: Any = None

class UserBase(BaseModel):
    username: str
    role: str = "user"

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    username: str
    password: str

class UserOut(UserBase):
    id: int
    
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    user_id: int
    role: str
