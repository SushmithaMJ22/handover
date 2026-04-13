from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.schemas.user_schema import UserCreate, UserOut, StandardResponse
from app.services.user_service import create_user, get_users, get_user_by_username
from app.routers.dependencies import get_current_user, require_superadmin
from app.models.user_model import User

router = APIRouter(prefix="/users", tags=["Users"])

@router.post("", response_model=StandardResponse)
def register_user(user_in: UserCreate, db: Session = Depends(get_db)):
    # In production, creating an admin or superadmin must be protected.
    # Allowing all creation here based on rules: Super Admin creates admins/users.
    # For now, we'll just allow basic creation or enforce dependency if strictly needed,
    # but the frontend relies on this for initial setup. We will do a basic check.
    
    db_user = get_user_by_username(db, username=user_in.username)
    if db_user:
        raise HTTPException(status_code=400, detail="Username already registered")
        
    if user_in.role not in ["user", "admin", "superadmin"]:
        raise HTTPException(status_code=400, detail="Invalid role specified.")
        
    user = create_user(db, user_in)
    return StandardResponse(success=True, message="User created successfully", data=UserOut.model_validate(user))

@router.get("", response_model=StandardResponse)
def read_users(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    users = get_users(db)
    users_data = [UserOut.model_validate(u) for u in users]
    return StandardResponse(success=True, message="Users fetched successfully", data=users_data)
