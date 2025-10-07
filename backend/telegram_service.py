from telethon import TelegramClient
from telethon.tl.types import DocumentAttributeFilename
import os
from dotenv import load_dotenv
import asyncio

load_dotenv()

class TelegramService:
    def __init__(self):
        self.api_id = int(os.getenv('TELEGRAM_API_ID'))
        self.api_hash = os.getenv('TELEGRAM_API_HASH')
        self.phone = os.getenv('TELEGRAM_PHONE')
        self.session_name = os.getenv('TELEGRAM_SESSION_NAME', 'session')
        self.client = None
        
    async def initialize(self):
        """Initialize and connect to Telegram"""
        self.client = TelegramClient(self.session_name, self.api_id, self.api_hash)
        await self.client.start(phone=self.phone)
        print("Telegram client connected")
        return self.client
    
    async def upload_file(self, file_path: str, channel_id: int, filename: str, progress_callback=None):
        """Upload file to Telegram channel"""
        try:
            if not self.client:
                await self.initialize()
            
            # Get the channel entity properly
            # This resolves the channel ID to the correct entity
            try:
                entity = await self.client.get_entity(channel_id)
                print(f"DEBUG: Resolved entity: {entity}")
            except Exception as e:
                print(f"Error getting entity for channel_id {channel_id}: {e}")
                raise Exception(f"Could not find channel with ID {channel_id}. Make sure you're using the correct channel ID.")
            
            # Upload with progress tracking
            message = await self.client.send_file(
                entity=entity,
                file=file_path,
                caption=filename,
                force_document=True,  # Force upload as document (not photo)
                attributes=[DocumentAttributeFilename(file_name=filename)],
                progress_callback=progress_callback
            )
            
            # Get file info
            file_id = message.media.document.id
            file_size = message.media.document.size
            
            return {
                'file_id': str(file_id),
                'message_id': message.id,
                'file_size': file_size,
                'channel_id': channel_id
            }
        except Exception as e:
            print(f"Upload error: {e}")
            raise e
    
    async def download_file(self, channel_id: int, message_id: int, output_path: str, progress_callback=None):
        """Download file from Telegram channel"""
        try:
            if not self.client:
                await self.initialize()
            
            # Get message
            message = await self.client.get_messages(entity=channel_id, ids=message_id)
            
            if not message or not message.media:
                raise Exception("File not found")
            
            # Download file
            path = await self.client.download_media(
                message=message,
                file=output_path,
                progress_callback=progress_callback
            )
            
            return path
        except Exception as e:
            print(f"Download error: {e}")
            raise e
    
    async def delete_file(self, channel_id: int, message_id: int):
        """Delete file from Telegram channel"""
        try:
            if not self.client:
                await self.initialize()
            
            await self.client.delete_messages(entity=channel_id, message_ids=[message_id])
            return True
        except Exception as e:
            print(f"Delete error: {e}")
            raise e
    
    async def disconnect(self):
        """Disconnect from Telegram"""
        if self.client:
            await self.client.disconnect()

telegram_service = TelegramService()
