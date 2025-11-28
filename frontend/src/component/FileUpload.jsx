
import React, { useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { FiUploadCloud } from 'react-icons/fi';
import { uploadFile } from '../services/api';
import ProgressBar from './ProgressBar';

const FileUpload = ({ channels, currentFolder, onUploadComplete }) => {
  const [selectedChannel, setSelectedChannel] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [currentFile, setCurrentFile] = useState(null);

  const onDrop = async (acceptedFiles) => {
    if (!selectedChannel) {
      alert('Please select a channel before uploading.');
      return;
    }

    const file = acceptedFiles[0];
    if (!file) return;

    setCurrentFile(file.name);
    setUploading(true);
    setUploadProgress(0);

    try {
      await uploadFile(file, selectedChannel, currentFolder, (progress) => {
        setUploadProgress(progress);
      });

      onUploadComplete && onUploadComplete();
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Upload failed: ' + error.message);
    } finally {
      setUploading(false);
      setUploadProgress(0);
      setCurrentFile(null);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    disabled: uploading || !selectedChannel,
  });

  return (
    <div className="space-y-6">
      {/* Channel Selection */}
      <div>
        <label htmlFor="channel-select" className="block text-sm font-medium text-gray-400 mb-2">
          Select Channel
        </label>
        <div className="relative">
          <select
            id="channel-select"
            value={selectedChannel}
            onChange={(e) => setSelectedChannel(e.target.value)}
            disabled={uploading}
            className="w-full px-4 py-3 bg-black border border-zinc-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none cursor-pointer disabled:bg-zinc-900 disabled:cursor-not-allowed transition-all"
          >
            <option value="">Choose a channel...</option>
            {channels.map((channel) => (
              <option key={channel} value={channel}>
                {channel}
              </option>
            ))}
          </select>
          <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none">
            <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </div>

      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={`relative border-2 border-dashed rounded-xl p-12 transition-all cursor-pointer ${
          isDragActive
            ? 'border-blue-500 bg-blue-500/10 scale-[1.02]'
            : uploading || !selectedChannel
            ? 'border-zinc-800 bg-zinc-950 opacity-50 cursor-not-allowed'
            : 'border-zinc-700 hover:border-blue-500 hover:bg-zinc-950'
        }`}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center justify-center text-center">
          <div className={`p-5 rounded-full mb-4 transition-all ${
            isDragActive ? 'bg-blue-500/20 scale-110' : 'bg-zinc-800'
          }`}>
            <FiUploadCloud size={56} className={isDragActive ? 'text-blue-400' : 'text-gray-500'} />
          </div>
          <p className="text-lg font-medium text-white mb-2">
            {isDragActive ? 'Drop your file here' : 'Drag & drop a file'}
          </p>
          <p className="text-sm text-gray-500">
            or click to browse from your device
          </p>
          <p className="text-xs text-gray-600 mt-3">
            Supports all file types • Max 2GB
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      {uploading && <ProgressBar progress={uploadProgress} filename={currentFile} />}
    </div>
  );
};

export default FileUpload;
