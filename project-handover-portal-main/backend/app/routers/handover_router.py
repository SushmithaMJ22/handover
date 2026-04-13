from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from app.database import get_db
from app.schemas.handover_schema import HandoverCreate, HandoverOut, flat_to_nested
from app.schemas.user_schema import StandardResponse
from app.services.handover_service import get_handovers, get_handover_by_custom_id, create_handover, update_handover, delete_handover, get_handover_by_id
from app.routers.dependencies import get_current_user, require_admin
from app.models.user_model import User
from app.utils.logger import logger

router = APIRouter(prefix="/handover", tags=["Handover"])

@router.get("", response_model=StandardResponse)
def get_all_handovers(
    customer: Optional[str] = Query(None),
    product: Optional[str] = Query(None),
    region: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    logger.info(f"User {current_user.username} fetching handovers with filters: customer={customer}, product={product}, region={region}")
    db_handovers = get_handovers(db, customer=customer, product=product, region=region)
    data = [flat_to_nested(ho).model_dump() for ho in db_handovers]
    return StandardResponse(success=True, message="Data fetched successfully", data=data)

@router.post("", response_model=StandardResponse)
def create_new_handover(
    handover_in: HandoverCreate, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(require_admin)
):
    # Only admins and superadmins can create (using require_admin dependency)
    db_test = get_handover_by_custom_id(db, handover_in.id)
    if db_test:
        raise HTTPException(status_code=400, detail="Handover ID already exists")
        
    logger.info(f"Admin {current_user.username} creating handover {handover_in.id}")
    new_ho = create_handover(db, handover_in)
    
    return StandardResponse(success=True, message="Handover created successfully", data=flat_to_nested(new_ho).model_dump())

@router.get("/{id}", response_model=StandardResponse)
def get_single_handover(
    id: str, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    # Treating 'id' from frontend as custom_id
    ho = get_handover_by_custom_id(db, id)
    if not ho:
        raise HTTPException(status_code=404, detail="Handover not found")
    return StandardResponse(success=True, message="Handover found", data=flat_to_nested(ho).model_dump())

@router.put("/{db_id}", response_model=StandardResponse)
def update_existing_handover(
    db_id: int, 
    handover_in: HandoverCreate, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(require_admin)
):
    logger.info(f"Admin {current_user.username} updating handover DB ID {db_id}")
    ho = update_handover(db, db_id, handover_in)
    if not ho:
        raise HTTPException(status_code=404, detail="Handover not found")
    return StandardResponse(success=True, message="Handover updated successfully", data=flat_to_nested(ho).model_dump())

@router.delete("/{db_id}", response_model=StandardResponse)
def delete_existing_handover(
    db_id: int, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(require_admin)
):
    logger.info(f"Admin {current_user.username} deleting handover DB ID {db_id}")
    success = delete_handover(db, db_id)
    if not success:
        raise HTTPException(status_code=404, detail="Handover not found")
    return StandardResponse(success=True, message="Handover deleted successfully", data=None)

# The frontend code /projects route mapping to keep frontend backwards compatible initially
@router.post("/projects", deprecated=True)
def create_project_legacy(
    handover_in: HandoverCreate, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(require_admin)
):
    # Map the generic POST from script.js to the new format or just use the nested payload if it matches.
    # The new frontend scripts can hit the /handover direct endpoints.
    # Keeping this available if needed, but the actual implementation of POST /projects in old script 
    # was passing `{title: '', description: '{}'}`. 
    # Providing a proxy would require separate payload. We'll skip proxy, assuming standard backend.
    pass
