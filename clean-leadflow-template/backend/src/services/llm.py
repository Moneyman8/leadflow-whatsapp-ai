from openai import AsyncOpenAI
from src.config import settings

client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)

import os

async def generate_reply(lead_context: dict, incoming_message: str) -> str:
    """Generate an AI reply using OpenAI and our guardrails"""
    if not settings.OPENAI_API_KEY:
        return "Sorry, I am currently unavailable to chat automatically. A representative will be with you shortly."

    base_dir = os.path.dirname(__file__)
    prompt_path = os.path.join(base_dir, "..", "ai", "system_prompt.txt")
    kb_path = os.path.join(base_dir, "..", "ai", "knowledge_base.md")
    
    with open(prompt_path, "r") as f:
        system_template = f.read()
        
    with open(kb_path, "r") as f:
        knowledge_base = f.read()

    prompt = system_template.format(
        knowledge_base=knowledge_base,
        name=lead_context.get("name", "Unknown"),
        company=lead_context.get("company", "Unknown"),
        pain_point=lead_context.get("pain_point", "Unknown"),
        user_message=incoming_message
    )
    
    try:
        response = await client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            max_tokens=150
        )
        return response.choices[0].message.content.strip()
    except Exception as e:
        print(f"LLM Error: {e}")
        return "A representative will be with you shortly."

async def generate_welcome(name: str, pain_point: str) -> str:
    """Generate a warm, conversational welcome message using OpenAI based on the lead's pain point"""
    if not settings.OPENAI_API_KEY:
        return f"Hi {name}! Thanks for reaching out. We saw you wanted help with your lead flow. How can we support you today?"
        
    prompt = f"""
    You are a professional, warm, and highly engaging B2B sales assistant for LeadFlow.
    A new lead named {name} has just filled out our form on the website.
    They stated their biggest bottleneck/pain point is: "{pain_point}"
    
    Write a brief welcome message (maximum 2 sentences) that:
    1. Welcomes them by name.
    2. Conversationalizes and summarizes their pain point in a warm, brand-aligned way (do not copy-paste their raw text, make it sound like a human read it and understood it).
    3. Ends with a friendly question to start the conversation.
    
    Example:
    If they write "getting clients to respond to my emails", you might write: "Hi Sarah! Welcome to LeadFlow. I saw you're having a tough time getting prospects to reply to your emails—that's a super common bottleneck, and we love solving it. What's the main hook you're using in your outreach right now?"
    
    Keep it natural, friendly, and extremely concise. No hashtags, no robotic text.
    """
    
    try:
        response = await client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            max_tokens=100
        )
        return response.choices[0].message.content.strip()
    except Exception as e:
        print(f"LLM Welcome Error: {e}")
        return f"Hi {name}! Thanks for reaching out. I saw your note about wanting help with {pain_point}—let's get that solved. How are you currently handling this?"
