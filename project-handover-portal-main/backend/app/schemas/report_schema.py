from pydantic import BaseModel
from typing import Dict

class ReportData(BaseModel):
    total_handovers: int
    by_product: Dict[str, int]
    by_region: Dict[str, int]
