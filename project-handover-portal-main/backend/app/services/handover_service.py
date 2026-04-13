from sqlalchemy.orm import Session
from sqlalchemy import or_
from app.models.handover_model import Handover
from app.schemas.handover_schema import HandoverCreate
from datetime import datetime

def get_handovers(db: Session, customer: str = None, product: str = None, region: str = None):
    query = db.query(Handover)
    
    if customer:
        query = query.filter(Handover.customer_name.ilike(f"%{customer}%"))
    if product:
        query = query.filter(Handover.product.ilike(f"%{product}%"))
    if region:
        query = query.filter(Handover.region.ilike(f"%{region}%"))
        
    return query.order_by(Handover.submitted_at.desc()).all()

def get_handover_by_id(db: Session, db_id: int):
    return db.query(Handover).filter(Handover.id == db_id).first()

def get_handover_by_custom_id(db: Session, custom_id: str):
    return db.query(Handover).filter(Handover.custom_id == custom_id).first()

def create_handover(db: Session, handover_in: HandoverCreate):
    submitted_at_date = datetime.utcnow()
    if handover_in.submittedAt:
        try:
            submitted_at_date = datetime.fromisoformat(handover_in.submittedAt.replace('Z', '+00:00'))
        except ValueError:
            pass # fallback to utcnow
            
    db_handover = Handover(
        custom_id=handover_in.id,
        customer_name=handover_in.customerInfo.customerName,
        contact_name=handover_in.customerInfo.contactName,
        contact_number=handover_in.customerInfo.contactNumber,
        email=handover_in.customerInfo.email,
        region=handover_in.customerInfo.region,
        
        ps_engineer=handover_in.teamInfo.psEngineer,
        sales_person=handover_in.teamInfo.salesPerson,
        ps_reviewer=handover_in.teamInfo.psReviewer,
        support_ticket=handover_in.teamInfo.supportTicket,
        support_reviewer=handover_in.teamInfo.supportReviewer,
        
        product=handover_in.productDetails.product,
        sub_product=handover_in.productDetails.subProduct,
        platform=handover_in.productDetails.platform,
        solution=handover_in.productDetails.solution,
        
        remarks=handover_in.remarks,
        
        ho_report_count=handover_in.documents.hoReportCount,
        signoff_doc_count=handover_in.documents.signoffDocCount,
        log_files_count=handover_in.documents.logFilesCount,
        
        submitted_at=submitted_at_date
    )
    db.add(db_handover)
    db.commit()
    db.refresh(db_handover)
    return db_handover

def update_handover(db: Session, db_id: int, handover_in: HandoverCreate):
    db_handover = get_handover_by_id(db, db_id)
    if not db_handover:
        return None
        
    db_handover.customer_name = handover_in.customerInfo.customerName
    db_handover.contact_name = handover_in.customerInfo.contactName
    db_handover.contact_number = handover_in.customerInfo.contactNumber
    db_handover.email = handover_in.customerInfo.email
    db_handover.region = handover_in.customerInfo.region
    
    db_handover.ps_engineer = handover_in.teamInfo.psEngineer
    db_handover.sales_person = handover_in.teamInfo.salesPerson
    db_handover.ps_reviewer = handover_in.teamInfo.psReviewer
    db_handover.support_ticket = handover_in.teamInfo.supportTicket
    db_handover.support_reviewer = handover_in.teamInfo.supportReviewer
    
    db_handover.product = handover_in.productDetails.product
    db_handover.sub_product = handover_in.productDetails.subProduct
    db_handover.platform = handover_in.productDetails.platform
    db_handover.solution = handover_in.productDetails.solution
    
    db_handover.remarks = handover_in.remarks
    
    db_handover.ho_report_count = handover_in.documents.hoReportCount
    db_handover.signoff_doc_count = handover_in.documents.signoffDocCount
    db_handover.log_files_count = handover_in.documents.logFilesCount

    db.commit()
    db.refresh(db_handover)
    return db_handover

def delete_handover(db: Session, db_id: int):
    db_handover = get_handover_by_id(db, db_id)
    if not db_handover:
        return False
    db.delete(db_handover)
    db.commit()
    return True
