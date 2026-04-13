from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.user_schema import UserLogin, Token, StandardResponse
from app.services.auth_service import authenticate_user
from app.utils.security import create_access_token

router = APIRouter(tags=["Auth"])

# Keeping /login simple JSON format to match frontend code in previous runs, 
# although OAuth2PasswordRequestForm is standard for FastAPI docs.
@router.post("/login", response_model=Token)
def login(user_login: UserLogin, db: Session = Depends(get_db)):
    user = authenticate_user(db, user_login)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
        )
        
    access_token = create_access_token(data={"sub": user.username, "role": user.role})
    
    # We return the exact dictionary expected by script.js
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user_id": user.id,
        "role": user.role
    }
