from pydantic import BaseModel, EmailStr
from typing import Optional, Dict, Any

class LeadCreate(BaseModel):
    name: str
    email: EmailStr
    phone: str
    company: str
    pain_point: str
    opt_in: bool

class LeadResponse(BaseModel):
    id: int
    name: str
    email: EmailStr
    phone: str
    company: str
    status: str
    source: str
    
    class Config:
        from_attributes = True

class WebhookPayload(BaseModel):
    object: str
    entry: list[Dict[str, Any]]
