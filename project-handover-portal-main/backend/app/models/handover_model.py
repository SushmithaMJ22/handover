from sqlalchemy import Column, Integer, String, Text, DateTime
from datetime import datetime
from app.database import Base

class Handover(Base):
    __tablename__ = "handovers"

    id = Column(Integer, primary_key=True, index=True)
    custom_id = Column(String, unique=True, index=True, nullable=False) # e.g. HO-1234
    
    # Customer Info
    customer_name = Column(String, index=True, nullable=False)
    contact_name = Column(String, nullable=True)
    contact_number = Column(String, nullable=True)
    email = Column(String, nullable=True)
    region = Column(String, index=True, nullable=True)
    
    # Team Info
    ps_engineer = Column(String, nullable=True)
    sales_person = Column(String, nullable=True)
    ps_reviewer = Column(String, nullable=True)
    support_ticket = Column(String, nullable=True)
    support_reviewer = Column(String, nullable=True)
    
    # Product Details
    product = Column(String, index=True, nullable=True)
    sub_product = Column(String, nullable=True)
    platform = Column(String, nullable=True)
    solution = Column(String, nullable=True)
    
    # Remarks
    remarks = Column(Text, nullable=True)
    
    # Document counts
    ho_report_count = Column(Integer, default=0)
    signoff_doc_count = Column(Integer, default=0)
    log_files_count = Column(Integer, default=0)
    
    # Metadata
    submitted_at = Column(DateTime, default=datetime.utcnow)
