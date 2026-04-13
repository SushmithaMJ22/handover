from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.database import engine, Base, SessionLocal
from app.routers import auth_router, user_router, handover_router, report_router
from app.services.user_service import init_superadmin
from app.utils.logger import logger

# Create DB tables
Base.metadata.create_all(bind=engine)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize Superadmin
    db = SessionLocal()
    try:
        init_superadmin(db)
        logger.info("Application startup: verified superadmin exists.")
    finally:
        db.close()
    yield
    logger.info("Application shutdown.")

app = FastAPI(title="Project Handover API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth_router.router)
app.include_router(user_router.router)
app.include_router(handover_router.router)
app.include_router(report_router.router)

@app.get("/")
def root():
    return {"message": "Welcome to Project Handover API"}
