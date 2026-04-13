from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta

from app.database import get_db
from app.routers.dependencies import get_current_user
from app.models.user_model import User
from app.models.handover_model import Handover
from app.schemas.user_schema import StandardResponse
from app.schemas.report_schema import ReportData

router = APIRouter(prefix="/reports", tags=["Reports"])

def get_report_data(db: Session, start_date: datetime):
    # Base query for timeframe
    query = db.query(Handover).filter(Handover.submitted_at >= start_date)
    
    # Total handovers
    total = query.count()
    
    # By product
    products = db.query(Handover.product, func.count(Handover.id)).filter(Handover.submitted_at >= start_date).group_by(Handover.product).all()
    by_product = {p[0] or "Unknown": p[1] for p in products}
    
    # By region
    regions = db.query(Handover.region, func.count(Handover.id)).filter(Handover.submitted_at >= start_date).group_by(Handover.region).all()
    by_region = {r[0] or "Unknown": r[1] for r in regions}
    
    data = ReportData(
        total_handovers=total,
        by_product=by_product,
        by_region=by_region
    )
    
    return StandardResponse(success=True, message="Report generated successfully", data=data.model_dump())


@router.get("/last7days", response_model=StandardResponse)
def report_last_7_days(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    start_date = datetime.utcnow() - timedelta(days=7)
    return get_report_data(db, start_date)

@router.get("/last30days", response_model=StandardResponse)
def report_last_30_days(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    start_date = datetime.utcnow() - timedelta(days=30)
    return get_report_data(db, start_date)

@router.get("/qtd", response_model=StandardResponse)
def report_qtd(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # Quarter to Date logic
    now = datetime.utcnow()
    quarter = (now.month - 1) // 3 + 1
    start_month = 3 * quarter - 2
    start_date = datetime(now.year, start_month, 1)
    return get_report_data(db, start_date)

@router.get("/ytd", response_model=StandardResponse)
def report_ytd(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # Year to Date logic
    start_date = datetime(datetime.utcnow().year, 1, 1)
    return get_report_data(db, start_date)
