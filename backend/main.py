from fastapi import FastAPI, File, UploadFile, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from telegram_service import telegram_service
from appwrite_service import appwrite_service
import aiofiles
import os
from datetime import datetime
from typing import Optional
import shutil
from dotenv import load_dotenv
from pydantic import BaseModel

# Load environment variables
load_dotenv()

app = FastAPI()

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173", 
        "http://localhost:3000",
        "http://127.0.0.1:5173",  # Add this for 127.0.0.1
        "http://127.0.0.1:3000"   # Add this too
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Temp directory for uploads/downloads
TEMP_DIR = "temp_files"
os.makedirs(TEMP_DIR, exist_ok=True)

# Get available channels from env

CHANNELS = os.getenv('TELEGRAM_CHANNELS', '').split(',')

# Pydantic models for request bodies
class MoveRequest(BaseModel):
    folder_id: str

@app.on_event("startup")
async def startup_event():
    """Initialize Telegram client on startup"""
    await telegram_service.initialize()

@app.on_event("shutdown")
async def shutdown_event():
    """Disconnect Telegram client on shutdown"""
    await telegram_service.disconnect()

@app.get("/")
async def root():
    return {"message": "Telegram Drive API"}

@app.get("/api/channels")
async def get_channels():
    """Get list of available channels"""
    print(f"DEBUG: CHANNELS = {CHANNELS}")  # Debug output
    return {"channels": CHANNELS}

@app.post("/api/upload")
async def upload_file(
    file: UploadFile = File(...),
    channel_id: str = Form(...),
    folder_id: Optional[str] = Form(None)
):
    """Upload file to Telegram and store metadata"""
    try:
        # Save file temporarily
        temp_path = os.path.join(TEMP_DIR, file.filename)
        async with aiofiles.open(temp_path, 'wb') as f:
            content = await file.read()
            await f.write(content)
        
        # Upload to Telegram
        telegram_data = await telegram_service.upload_file(
            file_path=temp_path,
            channel_id=int(channel_id),
            filename=file.filename
        )
        
        # Store metadata in Appwrite
        file_metadata = {
            'name': file.filename,
            'file_id': telegram_data['file_id'],
            'message_id': str(telegram_data['message_id']),
            'channel_id': str(channel_id),
            'size': telegram_data['file_size'],
            'mime_type': file.content_type or 'application/octet-stream',
            'folder_id': folder_id or 'root',
            'is_folder': False,  # Files are not folders
            'created_at': datetime.now().isoformat()
        }
        
        metadata = appwrite_service.create_file_metadata(file_metadata)
        
        # Clean up temp file
        os.remove(temp_path)
        
        return {
            'success': True,
            'metadata': metadata
        }
    
    except Exception as e:
        # Clean up on error
        if os.path.exists(temp_path):
            os.remove(temp_path)
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/folders")
async def create_folder(
    name: str = Form(...),
    parent_folder_id: Optional[str] = Form(None)
):
    """Create a new folder"""
    try:
        folder_metadata = {
            'name': name,
            'file_id': '',  # Folders don't have Telegram file_id
            'message_id': '',  # Folders don't have message_id
            'channel_id': '',  # Folders don't need channel_id
            'size': 0,  # Folders have no size
            'mime_type': 'folder',
            'folder_id': parent_folder_id or 'root',
            'is_folder': True,
            'created_at': datetime.now().isoformat()
        }
        
        metadata = appwrite_service.create_file_metadata(folder_metadata)
        
        return {
            'success': True,
            'folder': metadata
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/files")
async def list_files(folder_id: Optional[str] = None):
    """List all files"""
    try:
        print(f"DEBUG: Fetching files, folder_id={folder_id}")
        files = appwrite_service.list_files(folder_id)
        print(f"DEBUG: Found {len(files)} files")
        for file in files:
            print(f"  - {file.get('name', 'unknown')} (ID: {file.get('$id', 'unknown')})")
        return {'files': files}
    except Exception as e:
        print(f"ERROR listing files: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/search")
async def search_files(q: str):
    """Search files by name"""
    try:
        files = appwrite_service.search_files(q)
        return {'files': files}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/download/{document_id}")
async def download_file(document_id: str):
    """Download file from Telegram"""
    try:
        # Get metadata
        metadata = appwrite_service.get_file_metadata(document_id)
        
        # Download from Telegram
        output_path = os.path.join(TEMP_DIR, metadata['name'])
        
        await telegram_service.download_file(
            channel_id=int(metadata['channel_id']),
            message_id=int(metadata['message_id']),
            output_path=output_path
        )
        
        return FileResponse(
            path=output_path,
            filename=metadata['name'],
            media_type=metadata['mime_type']
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.delete("/api/files/{document_id}")
async def delete_file(document_id: str):
    """Delete file from Telegram and metadata"""
    try:
        # Get metadata
        metadata = appwrite_service.get_file_metadata(document_id)
        
        # Delete from Telegram
        await telegram_service.delete_file(
            channel_id=int(metadata['channel_id']),
            message_id=int(metadata['message_id'])
        )
        
        # Delete metadata
        appwrite_service.delete_file_metadata(document_id)
        
        return {'success': True}
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.delete("/api/folders/{document_id}")
async def delete_folder(document_id: str):
    """Delete folder and its contents"""
    try:
        # Delete metadata (for now, simple delete without recursive deletion)
        appwrite_service.delete_file_metadata(document_id)
        
        return {'success': True}
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.patch("/api/files/{document_id}/move")
async def move_file(document_id: str, request: MoveRequest):
    """Move file to a different folder"""
    try:
        # Update folder_id in metadata
        appwrite_service.update_file_metadata(document_id, {'folder_id': request.folder_id})
        
        return {'success': True}
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.patch("/api/folders/{document_id}/move")
async def move_folder(document_id: str, request: MoveRequest):
    """Move folder to a different parent folder"""
    try:
        # Update folder_id (parent folder) in metadata
        appwrite_service.update_file_metadata(document_id, {'folder_id': request.folder_id})
        
        return {'success': True}
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv('PORT', 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
