from appwrite.client import Client
from appwrite.services.databases import Databases
from appwrite.id import ID
from appwrite.query import Query
import os
import requests
from dotenv import load_dotenv

load_dotenv()

class AppwriteService:
    def __init__(self):
        self.client = Client()
        self.client.set_endpoint(os.getenv('APPWRITE_ENDPOINT'))
        self.client.set_project(os.getenv('APPWRITE_PROJECT_ID'))
        self.client.set_key(os.getenv('APPWRITE_API_KEY'))
        
        self.databases = Databases(self.client)
        self.database_id = os.getenv('APPWRITE_DATABASE_ID')
        self.collection_id = os.getenv('APPWRITE_COLLECTION_ID')
        
        # For direct REST API calls
        self.endpoint = os.getenv('APPWRITE_ENDPOINT')
        self.project_id = os.getenv('APPWRITE_PROJECT_ID')
        self.api_key = os.getenv('APPWRITE_API_KEY')
    
    def create_file_metadata(self, file_data: dict):
        """Create file metadata document - using direct REST API"""
        try:
            import uuid
            url = f"{self.endpoint}/databases/{self.database_id}/collections/{self.collection_id}/documents"
            headers = {
                'X-Appwrite-Project': self.project_id,
                'X-Appwrite-Key': self.api_key,
                'Content-Type': 'application/json'
            }
            
            # Generate unique document ID
            document_id = str(uuid.uuid4()).replace('-', '')
            
            payload = {
                'documentId': document_id,
                'data': file_data
            }
            
            print(f"DEBUG Appwrite: Creating document with data: {file_data}")
            response = requests.post(url, json=payload, headers=headers)
            
            if response.status_code in [200, 201]:
                print(f"DEBUG Appwrite: Document created successfully")
                return response.json()
            else:
                print(f"DEBUG Appwrite: Create failed - Status: {response.status_code}")
                print(f"DEBUG Appwrite: Response: {response.text}")
                raise Exception(f"Appwrite API error: {response.text}")
        except Exception as e:
            print(f"Appwrite create error: {e}")
            import traceback
            traceback.print_exc()
            raise e
    
    def list_files(self, folder_id: str = None):
        """List all files, optionally filtered by folder - using direct REST API"""
        try:
            print(f"DEBUG Appwrite: folder_id={folder_id}")
            
            # Use direct REST API call instead of SDK
            url = f"{self.endpoint}/databases/{self.database_id}/collections/{self.collection_id}/documents"
            headers = {
                'X-Appwrite-Project': self.project_id,
                'X-Appwrite-Key': self.api_key,
                'Content-Type': 'application/json'
            }
            
            response = requests.get(url, headers=headers)
            print(f"DEBUG Appwrite: HTTP Status = {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                all_docs = data.get('documents', [])
                print(f"DEBUG Appwrite: Got {len(all_docs)} total documents")
                
                # Filter in Python
                if folder_id is None:
                    folder_id = 'root'
                
                filtered_docs = [doc for doc in all_docs if doc.get('folder_id') == folder_id]
                print(f"DEBUG Appwrite: Filtered to {len(filtered_docs)} documents in folder '{folder_id}'")
                
                return filtered_docs
            else:
                print(f"DEBUG Appwrite: Error response = {response.text}")
                raise Exception(f"Appwrite API error: {response.text}")
                
        except Exception as e:
            print(f"Appwrite list error: {e}")
            import traceback
            traceback.print_exc()
            raise e
    
    def get_file_metadata(self, document_id: str):
        """Get specific file metadata - using direct REST API"""
        try:
            url = f"{self.endpoint}/databases/{self.database_id}/collections/{self.collection_id}/documents/{document_id}"
            headers = {
                'X-Appwrite-Project': self.project_id,
                'X-Appwrite-Key': self.api_key,
                'Content-Type': 'application/json'
            }
            
            response = requests.get(url, headers=headers)
            
            if response.status_code == 200:
                return response.json()
            else:
                print(f"Appwrite get error: {response.text}")
                raise Exception(f"Appwrite API error: {response.text}")
        except Exception as e:
            print(f"Appwrite get error: {e}")
            raise e
    
    def delete_file_metadata(self, document_id: str):
        """Delete file metadata - using direct REST API"""
        try:
            url = f"{self.endpoint}/databases/{self.database_id}/collections/{self.collection_id}/documents/{document_id}"
            headers = {
                'X-Appwrite-Project': self.project_id,
                'X-Appwrite-Key': self.api_key,
                'Content-Type': 'application/json'
            }
            
            response = requests.delete(url, headers=headers)
            
            if response.status_code not in [200, 204]:
                print(f"Appwrite delete error: {response.text}")
                raise Exception(f"Appwrite API error: {response.text}")
            return True
        except Exception as e:
            print(f"Appwrite delete error: {e}")
            raise e
    
    def search_files(self, query: str):
        """Search files by name - using direct REST API with client-side filtering"""
        try:
            # Get all documents
            url = f"{self.endpoint}/databases/{self.database_id}/collections/{self.collection_id}/documents"
            headers = {
                'X-Appwrite-Project': self.project_id,
                'X-Appwrite-Key': self.api_key,
                'Content-Type': 'application/json'
            }
            
            response = requests.get(url, headers=headers)
            
            if response.status_code == 200:
                data = response.json()
                all_docs = data.get('documents', [])
                
                # Filter by name containing query (case-insensitive)
                query_lower = query.lower()
                filtered_docs = [doc for doc in all_docs if query_lower in doc.get('name', '').lower()]
                
                return filtered_docs
            else:
                print(f"Appwrite search error: {response.text}")
                raise Exception(f"Appwrite API error: {response.text}")
        except Exception as e:
            print(f"Appwrite search error: {e}")
            raise e
    
    def update_file_metadata(self, document_id: str, update_data: dict):
        """Update file metadata - using direct REST API"""
        try:
            url = f"{self.endpoint}/databases/{self.database_id}/collections/{self.collection_id}/documents/{document_id}"
            headers = {
                'X-Appwrite-Project': self.project_id,
                'X-Appwrite-Key': self.api_key,
                'Content-Type': 'application/json'
            }
            
            payload = {
                'data': update_data
            }
            
            response = requests.patch(url, json=payload, headers=headers)
            
            if response.status_code == 200:
                return response.json()
            else:
                print(f"Appwrite update error: {response.text}")
                raise Exception(f"Appwrite API error: {response.text}")
        except Exception as e:
            print(f"Appwrite update error: {e}")
            raise e

appwrite_service = AppwriteService()
