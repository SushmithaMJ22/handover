from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class CustomerInfo(BaseModel):
    customerName: str
    contactName: Optional[str] = None
    contactNumber: Optional[str] = None
    email: Optional[str] = None
    region: Optional[str] = None

class TeamInfo(BaseModel):
    psEngineer: Optional[str] = None
    salesPerson: Optional[str] = None
    psReviewer: Optional[str] = None
    supportTicket: Optional[str] = None
    supportReviewer: Optional[str] = None

class ProductDetails(BaseModel):
    product: Optional[str] = None
    subProduct: Optional[str] = None
    platform: Optional[str] = None
    solution: Optional[str] = None

class Documents(BaseModel):
    hoReportCount: int = 0
    signoffDocCount: int = 0
    logFilesCount: int = 0

class HandoverBase(BaseModel):
    id: str # corresponds to custom_id "HO-XXXX"
    customerInfo: CustomerInfo
    teamInfo: TeamInfo
    productDetails: ProductDetails
    remarks: Optional[str] = None
    documents: Documents

class HandoverCreate(HandoverBase):
    submittedAt: Optional[str] = None

class HandoverOut(HandoverBase):
    db_id: int # actual DB primary key
    submittedAt: str
    
    class Config:
        from_attributes = True

# Helper to easily convert back and forth between flat format and nested format
def flat_to_nested(db_obj) -> HandoverOut:
    return HandoverOut(
        db_id=db_obj.id,
        id=db_obj.custom_id,
        customerInfo=CustomerInfo(
            customerName=db_obj.customer_name,
            contactName=db_obj.contact_name,
            contactNumber=db_obj.contact_number,
            email=db_obj.email,
            region=db_obj.region
        ),
        teamInfo=TeamInfo(
            psEngineer=db_obj.ps_engineer,
            salesPerson=db_obj.sales_person,
            psReviewer=db_obj.ps_reviewer,
            supportTicket=db_obj.support_ticket,
            supportReviewer=db_obj.support_reviewer
        ),
        productDetails=ProductDetails(
            product=db_obj.product,
            subProduct=db_obj.sub_product,
            platform=db_obj.platform,
            solution=db_obj.solution
        ),
        remarks=db_obj.remarks,
        documents=Documents(
            hoReportCount=db_obj.ho_report_count,
            signoffDocCount=db_obj.signoff_doc_count,
            logFilesCount=db_obj.log_files_count
        ),
        submittedAt=db_obj.submitted_at.isoformat() if db_obj.submitted_at else ""
    )
