import httpx
from src.config import settings

async def send_whatsapp_message(to_phone: str, message: str) -> bool:
    """Send a text message via Meta WhatsApp Cloud API"""
    if not settings.WHATSAPP_TOKEN or not settings.WHATSAPP_PHONE_NUMBER_ID:
        print(f"MOCK WHATSAPP: To {to_phone} -> {message}")
        return True
        
    # Strip all non-digit characters to ensure Meta API compatibility (e.g. "+1 (555) 646-9829" becomes "15556469829")
    clean_phone = "".join(c for c in to_phone if c.isdigit())
    
    # If it's a 10-digit North American number, automatically prepend '1' country code
    if len(clean_phone) == 10:
        clean_phone = "1" + clean_phone
    
    url = f"https://graph.facebook.com/v17.0/{settings.WHATSAPP_PHONE_NUMBER_ID}/messages"
    headers = {
        "Authorization": f"Bearer {settings.WHATSAPP_TOKEN}",
        "Content-Type": "application/json"
    }
    payload = {
        "messaging_product": "whatsapp",
        "to": clean_phone,
        "type": "text",
        "text": {"body": message}
    }
    
    async with httpx.AsyncClient() as client:
        response = await client.post(url, headers=headers, json=payload)
        
        if response.status_code in (200, 201):
            return True
        else:
            print(f"WhatsApp API Error: {response.text}")
            return False
