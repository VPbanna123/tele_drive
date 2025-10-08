import React, { useState } from 'react';
import { FiFile, FiDownload, FiTrash2, FiFolder } from 'react-icons/fi';
import { downloadFile, deleteFile, deleteFolder, moveFile, moveFolder } from '../services/api';
import ContextMenu from './ContextMenu';
import MoveModal from './MoveModal';

const FileList = ({ files, folders, onFolderClick, onFileDeleted }) => {
  const [contextMenu, setContextMenu] = useState(null);
  const [moveModal, setMoveModal] = useState(null);

  const handleDownload = async (file) => {
    try {
      await downloadFile(file.$id, file.name);
    } catch (error) {
      console.error('Download failed:', error);
      alert('Download failed: ' + error.message);
    }
  };

  const handleDelete = async (file) => {
    if (!confirm(`Delete ${file.name}?`)) return;

    try {
      await deleteFile(file.$id);
      alert('File deleted successfully!');
      onFileDeleted && onFileDeleted();
    } catch (error) {
      console.error('Delete failed:', error);
      alert('Delete failed: ' + error.message);
    }
  };

  const handleDeleteFolder = async (folder) => {
    if (!confirm(`Delete folder "${folder.name}"? This will delete the folder and all its contents.`)) return;

    try {
      await deleteFolder(folder.$id);
      alert('Folder deleted successfully!');
      onFileDeleted && onFileDeleted();
    } catch (error) {
      console.error('Delete failed:', error);
      alert('Delete failed: ' + error.message);
    }
  };

  const handleContextMenu = (e, item, isFolder) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      item,
      isFolder,
    });
  };

  const handleMove = async (targetFolderId) => {
    try {
      if (moveModal.isFolder) {
        await moveFolder(moveModal.item.$id, targetFolderId);
        alert('Folder moved successfully!');
      } else {
        await moveFile(moveModal.item.$id, targetFolderId);
        alert('File moved successfully!');
      }
      setMoveModal(null);
      onFileDeleted && onFileDeleted(); // Refresh the list
    } catch (error) {
      console.error('Move failed:', error);
      alert('Move failed: ' + error.message);
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 B';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
    return (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  const hasItems = (folders && folders.length > 0) || (files && files.length > 0);

  if (!hasItems) {
    return <div style={styles.empty}>No files or folders found. Upload something to get started!</div>;
  }

  return (
    <div style={styles.container}>
      {/* Render Folders */}
      {folders && folders.map((folder) => (
        <div
          key={folder.$id}
          style={styles.fileItem}
          onClick={() => onFolderClick && onFolderClick(folder)}
          onContextMenu={(e) => handleContextMenu(e, folder, true)}
        >
          <div style={styles.fileInfo}>
            <FiFolder size={24} color="#ffa726" />
            <div style={styles.fileDetails}>
              <div style={styles.fileName}>{folder.name}</div>
              <div style={styles.fileSize}>Folder</div>
            </div>
          </div>
        </div>
      ))}

      {/* Render Files */}
      {files && files.map((file) => (
        <div 
          key={file.$id} 
          style={styles.fileItem}
          onContextMenu={(e) => handleContextMenu(e, file, false)}
        >
          <div style={styles.fileInfo}>
            <FiFile size={24} color="#4285f4" />
            <div style={styles.fileDetails}>
              <div style={styles.fileName}>{file.name}</div>
              <div style={styles.fileSize}>
                {formatFileSize(file.size)} • {formatDate(file.created_at)}
              </div>
            </div>
          </div>
          <div style={styles.actions}>
            <button
              onClick={() => handleDownload(file)}
              style={styles.actionButton}
              title="Download"
            >
              <FiDownload size={18} />
            </button>
            <button
              onClick={() => handleDelete(file)}
              style={{ ...styles.actionButton, ...styles.deleteButton }}
              title="Delete"
            >
              <FiTrash2 size={18} />
            </button>
          </div>
        </div>
      ))}

      {/* Context Menu */}
      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          isFolder={contextMenu.isFolder}
          onClose={() => setContextMenu(null)}
          onDelete={() => {
            if (contextMenu.isFolder) {
              handleDeleteFolder(contextMenu.item);
            } else {
              handleDelete(contextMenu.item);
            }
          }}
          onMove={() => {
            setMoveModal({
              item: contextMenu.item,
              isFolder: contextMenu.isFolder,
            });
          }}
        />
      )}

      {/* Move Modal */}
      {moveModal && (
        <MoveModal
          isOpen={!!moveModal}
          onClose={() => setMoveModal(null)}
          onMove={handleMove}
          itemName={moveModal.item.name}
          currentFolderId={moveModal.item.folder_id}
        />
      )}
    </div>
  );
};

const styles = {
  container: {
    display: 'grid',
    gap: '12px',
  },
  fileItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px',
    backgroundColor: '#1a1a1a',
    border: '1px solid #2a2a2a',
    borderRadius: '8px',
    transition: 'box-shadow 0.2s ease, border-color 0.2s ease',
  },
  fileInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    flex: 1,
  },
  fileDetails: {
    display: 'flex',
    flexDirection: 'column',
  },
  fileName: {
    fontWeight: '500',
    color: '#e8e8e8',
    marginBottom: '4px',
  },
  fileSize: {
    fontSize: '13px',
    color: '#999',
  },
  actions: {
    display: 'flex',
    gap: '8px',
  },
  actionButton: {
    padding: '8px',
    border: 'none',
    backgroundColor: '#2a2a2a',
    borderRadius: '4px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'background-color 0.2s ease',
    color: '#e8e8e8',
  },
  deleteButton: {
    color: '#ff5252',
  },
  empty: {
    textAlign: 'center',
    padding: '40px',
    color: '#999',
    fontSize: '16px',
  },
};

export default FileList;
