from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime

class RawPrice(BaseModel):
    amount: str
    currency: str
    billing_period: str
    promo: bool = False
    setup_fee: Optional[str] = None
    source_text: Optional[str] = None

class RawPlan(BaseModel):
    source_id: str
    name: str
    category: str = "vps"
    url: Optional[str] = None
    prices: List[RawPrice] = Field(default_factory=list)
    features: Dict[str, Any] = Field(default_factory=dict)
    
class ExtractionResult(BaseModel):
    provider_key: str
    source_key: str
    fetched_at: datetime
    adapter_version: str
    plans: List[RawPlan]
