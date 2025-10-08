import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getChannels = async () => {
  const response = await api.get('/api/channels');
  return response.data;
};

export const uploadFile = async (file, channelId, folderId, onProgress) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('channel_id', channelId);
  if (folderId) formData.append('folder_id', folderId);

  const response = await api.post('/api/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (progressEvent) => {
      const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
      onProgress && onProgress(progress);
    },
  });
  return response.data;
};

export const listFiles = async (folderId = null) => {
  const url = folderId ? `/api/files?folder_id=${folderId}` : '/api/files';
  const response = await api.get(url);
  return response.data;
};

export const createFolder = async (name, parentFolderId = null) => {
  const formData = new FormData();
  formData.append('name', name);
  if (parentFolderId) formData.append('parent_folder_id', parentFolderId);

  const response = await api.post('/api/folders', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const searchFiles = async (query) => {
  const response = await api.get(`/api/search?q=${query}`);
  return response.data;
};

export const downloadFile = async (documentId, filename) => {
  const response = await api.get(`/api/download/${documentId}`, {
    responseType: 'blob',
  });
  
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
};

export const deleteFile = async (documentId) => {
  const response = await api.delete(`/api/files/${documentId}`);
  return response.data;
};

export const deleteFolder = async (documentId) => {
  const response = await api.delete(`/api/folders/${documentId}`);
  return response.data;
};

export const moveFile = async (documentId, newFolderId) => {
  const response = await api.patch(`/api/files/${documentId}/move`, {
    folder_id: newFolderId
  });
  return response.data;
};

export const moveFolder = async (documentId, newParentFolderId) => {
  const response = await api.patch(`/api/folders/${documentId}/move`, {
    folder_id: newParentFolderId
  });
  return response.data;
};

export default api;
