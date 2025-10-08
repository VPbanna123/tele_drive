import React, { useState, useEffect } from 'react';
import { FiFolder, FiHome, FiX } from 'react-icons/fi';
import { listFiles } from '../services/api';

const MoveModal = ({ isOpen, onClose, onMove, itemName, currentFolderId }) => {
  const [folders, setFolders] = useState([]);
  const [selectedFolder, setSelectedFolder] = useState('root');
  const [loading, setLoading] = useState(false);
  const [folderPath, setFolderPath] = useState([{ id: 'root', name: 'Home' }]);

  useEffect(() => {
    if (isOpen) {
      loadFolders('root');
      setSelectedFolder('root');
      setFolderPath([{ id: 'root', name: 'Home' }]);
    }
  }, [isOpen]);

  const loadFolders = async (folderId) => {
    setLoading(true);
    try {
      const data = await listFiles(folderId);
      const folderItems = (data.files || []).filter(item => item.is_folder);
      setFolders(folderItems);
    } catch (error) {
      console.error('Failed to load folders:', error);
      setFolders([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFolderClick = (folder) => {
    setSelectedFolder(folder.$id);
    setFolderPath([...folderPath, { id: folder.$id, name: folder.name }]);
    loadFolders(folder.$id);
  };

  const handlePathClick = (index) => {
    const newPath = folderPath.slice(0, index + 1);
    setFolderPath(newPath);
    const folderId = newPath[newPath.length - 1].id;
    setSelectedFolder(folderId);
    loadFolders(folderId);
  };

  const handleMove = () => {
    if (selectedFolder === currentFolderId) {
      alert('Item is already in this folder!');
      return;
    }
    onMove(selectedFolder);
  };

  if (!isOpen) return null;

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div style={styles.header}>
          <h2 style={styles.title}>Move "{itemName}"</h2>
          <button onClick={onClose} style={styles.closeButton}>
            <FiX size={24} />
          </button>
        </div>

        <div style={styles.content}>
          {/* Breadcrumb */}
          <div style={styles.breadcrumb}>
            {folderPath.map((item, index) => (
              <React.Fragment key={item.id}>
                {index > 0 && <span style={styles.separator}>/</span>}
                <span
                  onClick={() => handlePathClick(index)}
                  style={{
                    ...styles.breadcrumbItem,
                    ...(index === folderPath.length - 1 ? styles.breadcrumbActive : {})
                  }}
                >
                  {index === 0 ? <FiHome size={16} /> : item.name}
                </span>
              </React.Fragment>
            ))}
          </div>

          {/* Folder List */}
          <div style={styles.folderList}>
            {loading ? (
              <div style={styles.loading}>Loading folders...</div>
            ) : folders.length === 0 ? (
              <div style={styles.empty}>No subfolders</div>
            ) : (
              folders.map((folder) => (
                <div
                  key={folder.$id}
                  onClick={() => handleFolderClick(folder)}
                  style={styles.folderItem}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#2a2a2a'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <FiFolder size={20} color="#ffa726" />
                  <span style={styles.folderName}>{folder.name}</span>
                </div>
              ))
            )}
          </div>

          {/* Current Selection */}
          <div style={styles.selection}>
            <strong>Move to: </strong>
            {folderPath.map((item, index) => (
              <React.Fragment key={item.id}>
                {index > 0 && ' / '}
                {index === 0 ? 'Home' : item.name}
              </React.Fragment>
            ))}
          </div>
        </div>

        <div style={styles.footer}>
          <button onClick={onClose} style={styles.cancelButton}>
            Cancel
          </button>
          <button onClick={handleMove} style={styles.moveButton}>
            Move Here
          </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  modal: {
    backgroundColor: '#1a1a1a',
    borderRadius: '12px',
    width: '90%',
    maxWidth: '600px',
    maxHeight: '80vh',
    display: 'flex',
    flexDirection: 'column',
    border: '1px solid #2a2a2a',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '20px 24px',
    borderBottom: '1px solid #2a2a2a',
  },
  title: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#e8e8e8',
    margin: 0,
  },
  closeButton: {
    background: 'none',
    border: 'none',
    color: '#999',
    cursor: 'pointer',
    padding: '4px',
    display: 'flex',
    alignItems: 'center',
    transition: 'color 0.2s',
  },
  content: {
    flex: 1,
    overflow: 'auto',
    padding: '24px',
  },
  breadcrumb: {
    display: 'flex',
    alignItems: 'center',
    marginBottom: '16px',
    fontSize: '14px',
    color: '#999',
  },
  separator: {
    margin: '0 8px',
    color: '#666',
  },
  breadcrumbItem: {
    display: 'flex',
    alignItems: 'center',
    color: '#4285f4',
    cursor: 'pointer',
    transition: 'color 0.2s',
  },
  breadcrumbActive: {
    color: '#e8e8e8',
    cursor: 'default',
  },
  folderList: {
    backgroundColor: '#0f0f0f',
    borderRadius: '8px',
    border: '1px solid #2a2a2a',
    minHeight: '200px',
    maxHeight: '300px',
    overflow: 'auto',
    padding: '8px',
  },
  folderItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px',
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
    '&:hover': {
      backgroundColor: '#2a2a2a',
    },
  },
  folderName: {
    color: '#e8e8e8',
    fontSize: '14px',
  },
  loading: {
    textAlign: 'center',
    padding: '40px',
    color: '#999',
  },
  empty: {
    textAlign: 'center',
    padding: '40px',
    color: '#666',
    fontSize: '14px',
  },
  selection: {
    marginTop: '16px',
    padding: '12px',
    backgroundColor: '#0f0f0f',
    borderRadius: '6px',
    border: '1px solid #2a2a2a',
    fontSize: '14px',
    color: '#e8e8e8',
  },
  footer: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    padding: '20px 24px',
    borderTop: '1px solid #2a2a2a',
  },
  cancelButton: {
    padding: '10px 24px',
    backgroundColor: '#2a2a2a',
    border: '1px solid #3a3a3a',
    borderRadius: '6px',
    color: '#e8e8e8',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500',
    transition: 'background-color 0.2s',
  },
  moveButton: {
    padding: '10px 24px',
    backgroundColor: '#4285f4',
    border: 'none',
    borderRadius: '6px',
    color: '#fff',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500',
    transition: 'background-color 0.2s',
  },
};

export default MoveModal;
