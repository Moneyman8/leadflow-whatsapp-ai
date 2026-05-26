import datetime
from sqlalchemy import Column, Integer, String, DateTime, JSON, ForeignKey, Boolean
from src.database import Base

class Lead(Base):
    __tablename__ = "leads"
    
    id = Column(Integer, primary_key=True, index=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    name = Column(String, index=True)
    email = Column(String, index=True)
    phone = Column(String, index=True)
    company = Column(String)
    pain_point = Column(String)
    status = Column(String, default="new")  # new, contacted, qualified
    source = Column(String, default="website")
    metadata_json = Column(JSON, default={})

class Conversation(Base):
    __tablename__ = "conversations"
    
    id = Column(Integer, primary_key=True, index=True)
    lead_id = Column(Integer, ForeignKey("leads.id"))
    direction = Column(String)  # inbound, outbound
    message = Column(String)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    wa_message_id = Column(String, index=True, nullable=True)

class FollowupTask(Base):
    __tablename__ = "followup_tasks"
    
    id = Column(Integer, primary_key=True, index=True)
    lead_id = Column(Integer, ForeignKey("leads.id"))
    scheduled_at = Column(DateTime)
    template_name = Column(String)
    status = Column(String, default="pending")  # pending, completed, cancelled

class AppSettings(Base):
    __tablename__ = "app_settings"
    
    id = Column(Integer, primary_key=True, index=True)
    key = Column(String, unique=True, index=True)
    value = Column(String)  # e.g., 'true' or 'false' for llm_enabled
