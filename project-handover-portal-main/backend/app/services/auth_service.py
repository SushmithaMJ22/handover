from sqlalchemy.orm import Session
from app.models.user_model import User
from app.schemas.user_schema import UserLogin
from app.utils.security import verify_password
from app.services.user_service import get_user_by_username

def authenticate_user(db: Session, user_login: UserLogin) -> User | None:
    user = get_user_by_username(db, user_login.username)
    if not user:
        return None
    if not verify_password(user_login.password, user.password):
        return None
    return user
