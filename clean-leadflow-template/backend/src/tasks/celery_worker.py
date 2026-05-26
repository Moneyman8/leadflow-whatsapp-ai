import asyncio
from celery import Celery
import httpx
from sqlalchemy.future import select
from src.config import settings
from src.services.whatsapp import send_whatsapp_message
from src.services.llm import generate_reply, generate_welcome
from src.database import AsyncSessionLocal
from src import models

celery_app = Celery(
    "tasks",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    task_always_eager=False,
)

def async_to_sync(awaitable):
    return asyncio.run(awaitable)

@celery_app.task
def send_welcome_message(lead_id: int):
    async def _send():
        async with AsyncSessionLocal() as session:
            lead = await session.get(models.Lead, lead_id)
            if lead:
                # Dynamically generate a warm, conversational welcome message
                message = await generate_welcome(lead.name, lead.pain_point)
                success = await send_whatsapp_message(lead.phone, message)
                
                # Log conversation
                conv = models.Conversation(
                    lead_id=lead_id,
                    direction="outbound",
                    message=message
                )
                session.add(conv)
                await session.commit()
    async_to_sync(_send())

@celery_app.task
def sync_to_crm(lead_id: int):
    async def _sync():
        async with AsyncSessionLocal() as session:
            lead = await session.get(models.Lead, lead_id)
            if lead:
                # POST to mock CRM
                payload = {
                    "id": lead.id,
                    "name": lead.name,
                    "email": lead.email,
                    "phone": lead.phone,
                    "company": lead.company,
                    "pain_point": lead.pain_point
                }
                async with httpx.AsyncClient() as client:
                    try:
                        # For local dev, this points to our own FastAPI mock endpoint
                        await client.post("http://localhost:8000/mock-crm", json=payload)
                    except Exception as e:
                        print(f"CRM Sync Error: {e}")
    async_to_sync(_sync())

@celery_app.task
def process_incoming_message(from_number: str, msg_body: str, msg_id: str):
    async def _process():
        async with AsyncSessionLocal() as session:
            # 1. Try to find lead
            stmt = select(models.Lead).where(models.Lead.phone == from_number)
            result = await session.execute(stmt)
            lead = result.scalars().first()
            
            lead_id = lead.id if lead else None
            
            # 2. Log inbound conversation
            conv = models.Conversation(
                lead_id=lead_id,
                direction="inbound",
                message=msg_body,
                wa_message_id=msg_id
            )
            session.add(conv)
            await session.commit()
            
            # 3. Check if LLM is enabled
            stmt_setting = select(models.AppSettings).where(models.AppSettings.key == "llm_auto_reply")
            res_setting = await session.execute(stmt_setting)
            setting = res_setting.scalars().first()
            
            if setting and setting.value == "true":
                # 4. Generate LLM reply
                context = {
                    "name": lead.name if lead else "Unknown",
                    "company": lead.company if lead else "Unknown",
                    "pain_point": lead.pain_point if lead else "Unknown"
                }
                reply_text = await generate_reply(context, msg_body)
                
                # 5. Send reply
                success = await send_whatsapp_message(from_number, reply_text)
                
                # 6. Log outbound
                out_conv = models.Conversation(
                    lead_id=lead_id,
                    direction="outbound",
                    message=reply_text
                )
                session.add(out_conv)
                await session.commit()
                
    async_to_sync(_process())
