from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from jose import jwt, JWTError

import models, schemas, crud
from database import engine, SessionLocal

# Create all database tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Project Handover Portal API")

# Enable CORS for frontend requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow all origins, adjust in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Dependency to get DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# OAuth2 scheme for Swagger UI and Token parsing
# We use standard OAuth2PasswordBearer which natively expects form-data
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, crud.SECRET_KEY, algorithms=[crud.ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    
    user = crud.get_user_by_username(db, username=username)
    if user is None:
        raise credentials_exception
    return user

@app.post("/register", response_model=schemas.UserOut)
def register(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = crud.get_user_by_username(db, username=user.username)
    if db_user:
        raise HTTPException(status_code=400, detail="Username already registered")
    
    # Simple role validation
    if user.role not in ["user", "admin", "superadmin"]:
        raise HTTPException(status_code=400, detail="Invalid role specified. Must be user, admin, or superadmin")
        
    return crud.create_user(db=db, user=user)

# To support standard JSON payload from HTML/JS, we can just consume JSON body
# The standard Swagger UI However expects form-data. 
# Here we'll configure Login to accept JSON Payload since the user explicitly requested it for HTML/JS
@app.post("/login", response_model=schemas.Token)
def login(user: schemas.UserLogin, db: Session = Depends(get_db)):
    db_user = crud.get_user_by_username(db, username=user.username)
    if not db_user or not crud.verify_password(user.password, db_user.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
        )
    
    access_token = crud.create_access_token(data={"sub": db_user.username})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user_id": db_user.id,
        "role": db_user.role
    }

@app.get("/users", response_model=list[schemas.UserOut])
def read_users(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    # Any role can list users, or you can restrict it here
    return crud.get_users(db)

@app.post("/projects", response_model=schemas.ProjectOut)
def create_project(project: schemas.ProjectCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    # Role-based access control based on requirements
    if current_user.role == "user":
         raise HTTPException(status_code=403, detail="Only admins or superadmins can create projects")
         
    return crud.create_project(db=db, project=project, created_by=current_user.id)

@app.get("/projects", response_model=list[schemas.ProjectOut])
def read_projects(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    return crud.get_projects(db)

@app.get("/projects/{user_id}", response_model=list[schemas.ProjectOut])
def read_user_projects(user_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    return crud.get_projects_by_user(db, user_id=user_id)
