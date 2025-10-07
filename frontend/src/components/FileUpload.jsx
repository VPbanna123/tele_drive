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

  // Debug log
  console.log('FileUpload received channels:', channels);
  console.log('FileUpload current folder:', currentFolder);

  const onDrop = async (acceptedFiles) => {
    if (!selectedChannel) {
      alert('Please select a channel first');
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
      
      alert('File uploaded successfully!');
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
    <div style={styles.container}>
      <div style={styles.channelSelector}>
        <label style={styles.label}>Select Channel:</label>
        <select
          value={selectedChannel}
          onChange={(e) => setSelectedChannel(e.target.value)}
          style={styles.select}
          disabled={uploading}
        >
          <option value="">Choose a channel...</option>
          {channels.map((channel) => (
            <option key={channel} value={channel}>
              {channel}
            </option>
          ))}
        </select>
      </div>

      <div
        {...getRootProps()}
        style={{
          ...styles.dropzone,
          ...(isDragActive ? styles.dropzoneActive : {}),
          ...(uploading || !selectedChannel ? styles.dropzoneDisabled : {}),
        }}
      >
        <input {...getInputProps()} />
        <FiUploadCloud size={48} color="#4285f4" />
        <p style={styles.dropzoneText}>
          {isDragActive
            ? 'Drop the file here...'
            : 'Drag & drop a file here, or click to select'}
        </p>
      </div>

      {uploading && (
        <ProgressBar progress={uploadProgress} filename={currentFile} />
      )}
    </div>
  );
};

const styles = {
  container: {
    marginBottom: '24px',
  },
  channelSelector: {
    marginBottom: '16px',
  },
  label: {
    display: 'block',
    marginBottom: '8px',
    fontWeight: '500',
    color: '#e8e8e8',
  },
  select: {
    width: '100%',
    padding: '10px',
    border: '1px solid #2a2a2a',
    borderRadius: '4px',
    fontSize: '14px',
    backgroundColor: '#1a1a1a',
    color: '#e8e8e8',
  },
  dropzone: {
    border: '2px dashed #4285f4',
    borderRadius: '8px',
    padding: '40px',
    textAlign: 'center',
    cursor: 'pointer',
    backgroundColor: '#1a1a1a',
    transition: 'all 0.3s ease',
  },
  dropzoneActive: {
    backgroundColor: '#1e2a3a',
    borderColor: '#5ea3f4',
  },
  dropzoneDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
  },
  dropzoneText: {
    marginTop: '16px',
    color: '#999',
    fontSize: '14px',
  },
};

export default FileUpload;
