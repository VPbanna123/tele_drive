"""
Helper script to get all your Telegram channels with their correct IDs
"""
from telethon import TelegramClient
from telethon.tl.types import Channel
import os
from dotenv import load_dotenv
import asyncio

load_dotenv()

async def list_channels():
    api_id = int(os.getenv('TELEGRAM_API_ID'))
    api_hash = os.getenv('TELEGRAM_API_HASH')
    phone = os.getenv('TELEGRAM_PHONE')
    session_name = os.getenv('TELEGRAM_SESSION_NAME', 'telegram_drive_session')
    
    client = TelegramClient(session_name, api_id, api_hash)
    await client.start(phone=phone)
    
    print("\n" + "="*80)
    print("YOUR TELEGRAM CHANNELS:")
    print("="*80 + "\n")
    
    # Get all dialogs (chats, groups, channels)
    async for dialog in client.iter_dialogs():
        entity = dialog.entity
        
        # Check if it's a channel or megagroup
        if isinstance(entity, Channel):
            channel_type = "Channel" if entity.broadcast else "Megagroup"
            print(f"Title: {dialog.name}")
            print(f"Type: {channel_type}")
            print(f"ID: {entity.id}")
            print(f"Access Hash: {entity.access_hash}")
            print(f"Username: {entity.username if entity.username else 'N/A'}")
            
            # This is the correct way to reference it
            if entity.username:
                print(f"Use in code: '{entity.username}' or {entity.id}")
            else:
                print(f"Use in code: {entity.id}")
            
            print("-" * 80)
    
    await client.disconnect()
    print("\nNote: Copy the ID number you want to use and put it in your .env file")
    print("Example: TELEGRAM_CHANNELS=-1001234567890")

if __name__ == "__main__":
    asyncio.run(list_channels())
