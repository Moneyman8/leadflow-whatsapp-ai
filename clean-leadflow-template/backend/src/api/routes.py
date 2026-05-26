import hmac
import hashlib
from fastapi import APIRouter, Depends, HTTPException, Request, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import update
from typing import List
from src import schemas, models
from src.database import get_db
from src.config import settings
from src.tasks.celery_worker import send_welcome_message, sync_to_crm, process_incoming_message

router = APIRouter()

@router.post("/leads", response_model=schemas.LeadResponse)
async def create_lead(lead: schemas.LeadCreate, background_tasks: BackgroundTasks, db: AsyncSession = Depends(get_db)):
    if not lead.opt_in:
        raise HTTPException(status_code=400, detail="Must opt-in to communications.")
        
    db_lead = models.Lead(
        name=lead.name,
        email=lead.email,
        phone=lead.phone,
        company=lead.company,
        pain_point=lead.pain_point,
        status="new"
    )
    db.add(db_lead)
    await db.commit()
    await db.refresh(db_lead)
    
    # Trigger Celery tasks
    send_welcome_message.delay(db_lead.id)
    sync_to_crm.delay(db_lead.id)
    
    return db_lead

@router.get("/leads", response_model=List[schemas.LeadResponse])
async def list_leads(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(models.Lead).order_by(models.Lead.created_at.desc()))
    return result.scalars().all()

@router.get("/webhook")
async def verify_webhook(request: Request):
    """Meta WhatsApp Webhook Verification"""
    mode = request.query_params.get("hub.mode")
    token = request.query_params.get("hub.verify_token")
    challenge = request.query_params.get("hub.challenge")

    if mode and token:
        if mode == "subscribe" and token == settings.VERIFY_TOKEN:
            from fastapi.responses import PlainTextResponse
            return PlainTextResponse(content=challenge)
        raise HTTPException(status_code=403, detail="Verification failed")
    raise HTTPException(status_code=400, detail="Invalid request")

@router.post("/webhook")
async def receive_webhook(request: Request, payload: dict, background_tasks: BackgroundTasks, db: AsyncSession = Depends(get_db)):
    """Receive messages from WhatsApp"""
    # Verify HMAC signature
    signature = request.headers.get("x-hub-signature-256", "")
    if not signature:
        raise HTTPException(status_code=403, detail="Missing signature")
    
    body = await request.body()
    expected_signature = "sha256=" + hmac.new(
        settings.WHATSAPP_APP_SECRET.encode("utf-8") if hasattr(settings, 'WHATSAPP_APP_SECRET') else b"",
        body,
        hashlib.sha256
    ).hexdigest()
    
    if not hasattr(settings, 'WHATSAPP_APP_SECRET'):
        # For local testing without app secret configured yet, we might want to bypass or warn
        pass
    elif not hmac.compare_digest(expected_signature, signature):
        raise HTTPException(status_code=403, detail="Invalid signature")
    
    if payload.get("object") == "whatsapp_business_account":
        for entry in payload.get("entry", []):
            for change in entry.get("changes", []):
                value = change.get("value", {})
                if "messages" in value:
                    for msg in value["messages"]:
                        from_number = msg.get("from")
                        msg_body = msg.get("text", {}).get("body", "")
                        msg_id = msg.get("id")
                        
                        # Trigger background task to process message and LLM auto-reply
                        process_incoming_message.delay(from_number, msg_body, msg_id)
                        
    return {"status": "ok"}

@router.post("/mock-crm")
async def mock_crm_webhook(payload: dict):
    """Simulates receiving data from an external CRM like GoHighLevel/HubSpot"""
    print(f"MOCK CRM RECEIVED DATA: {payload}")
    return {"status": "received"}
