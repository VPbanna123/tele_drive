import React, { useState, useEffect } from 'react';
import { FiSearch, FiHome, FiChevronRight, FiFolderPlus } from 'react-icons/fi';
import FileUpload from './FileUpload';
import FileList from './FileList';
import { getChannels, listFiles, searchFiles, createFolder } from '../services/api';

const FileManager = () => {
  const [channels, setChannels] = useState([]);
  const [files, setFiles] = useState([]);
  const [folders, setFolders] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentFolder, setCurrentFolder] = useState('root');
  const [breadcrumbs, setBreadcrumbs] = useState([{ id: 'root', name: 'Home' }]);
  const [showCreateFolder, setShowCreateFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  useEffect(() => {
    loadChannels();
    loadFiles(currentFolder);
  }, [currentFolder]);

  const loadChannels = async () => {
    try {
      const data = await getChannels();
      console.log('Channels loaded:', data);
      console.log('Channels array:', data.channels);
      setChannels(data.channels);
    } catch (error) {
      console.error('Failed to load channels:', error);
    }
  };

  const loadFiles = async (folderId = 'root') => {
    setLoading(true);
    try {
      const data = await listFiles(folderId);
      console.log('Files loaded:', data);
      
      // Separate folders and files
      const allItems = data.files || [];
      const folderItems = allItems.filter(item => item.is_folder);
      const fileItems = allItems.filter(item => !item.is_folder);
      
      setFolders(folderItems);
      setFiles(fileItems);
    } catch (error) {
      console.error('Failed to load files:', error);
      setFiles([]);
      setFolders([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFolderClick = (folder) => {
    setCurrentFolder(folder.$id);
    setBreadcrumbs([...breadcrumbs, { id: folder.$id, name: folder.name }]);
  };

  const handleBreadcrumbClick = (index) => {
    const newBreadcrumbs = breadcrumbs.slice(0, index + 1);
    setBreadcrumbs(newBreadcrumbs);
    setCurrentFolder(newBreadcrumbs[newBreadcrumbs.length - 1].id);
    setSearchQuery(''); // Clear search when navigating
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      loadFiles(currentFolder);
      return;
    }

    setLoading(true);
    try {
      const data = await searchFiles(searchQuery);
      const allItems = data.files || [];
      const folderItems = allItems.filter(item => item.is_folder);
      const fileItems = allItems.filter(item => !item.is_folder);
      setFolders(folderItems);
      setFiles(fileItems);
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateFolder = async (e) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;

    try {
      await createFolder(newFolderName, currentFolder);
      setNewFolderName('');
      setShowCreateFolder(false);
      loadFiles(currentFolder);
    } catch (error) {
      console.error('Failed to create folder:', error);
      alert('Failed to create folder');
    }
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>Telegram Drive</h1>
        <form onSubmit={handleSearch} style={styles.searchForm}>
          <div style={styles.searchBox}>
            <FiSearch size={20} color="#999" />
            <input
              type="text"
              placeholder="Search files..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={styles.searchInput}
            />
          </div>
        </form>
      </header>

      <main style={styles.main}>
        {/* Breadcrumb Navigation */}
        <div style={styles.breadcrumb}>
          {breadcrumbs.map((crumb, index) => (
            <React.Fragment key={crumb.id}>
              {index > 0 && <FiChevronRight size={16} color="#666" style={{ margin: '0 8px' }} />}
              <span
                onClick={() => handleBreadcrumbClick(index)}
                style={{
                  ...styles.breadcrumbItem,
                  ...(index === breadcrumbs.length - 1 ? styles.breadcrumbActive : {}),
                }}
              >
                {index === 0 ? <FiHome size={16} /> : crumb.name}
              </span>
            </React.Fragment>
          ))}
          
          {/* New Folder Button */}
          <button
            onClick={() => setShowCreateFolder(!showCreateFolder)}
            style={styles.newFolderButton}
          >
            <FiFolderPlus size={18} />
            <span style={{ marginLeft: '8px' }}>New Folder</span>
          </button>
        </div>

        {/* Create Folder Form */}
        {showCreateFolder && (
          <div style={styles.createFolderForm}>
            <form onSubmit={handleCreateFolder} style={styles.folderForm}>
              <input
                type="text"
                placeholder="Folder name..."
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                style={styles.folderInput}
                autoFocus
              />
              <div style={styles.folderFormButtons}>
                <button type="submit" style={styles.folderSubmitBtn}>
                  Create
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateFolder(false);
                    setNewFolderName('');
                  }}
                  style={styles.folderCancelBtn}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Upload Section */}
        <FileUpload
          channels={channels}
          currentFolder={currentFolder}
          onUploadComplete={() => loadFiles(currentFolder)}
        />

        {/* Files and Folders Section */}
        <div style={styles.filesSection}>
          <h2 style={styles.sectionTitle}>
            {currentFolder === 'root' ? 'My Drive' : breadcrumbs[breadcrumbs.length - 1].name}
          </h2>
          {loading ? (
            <div style={styles.loading}>Loading...</div>
          ) : (
            <FileList
              files={files}
              folders={folders}
              onFolderClick={handleFolderClick}
              onFileDeleted={() => loadFiles(currentFolder)}
            />
          )}
        </div>
      </main>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#0f0f0f',
  },
  header: {
    backgroundColor: '#1a1a1a',
    padding: '20px 40px',
    borderBottom: '1px solid #2a2a2a',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: '24px',
    fontWeight: '600',
    color: '#e8e8e8',
    margin: 0,
  },
  searchForm: {
    flex: '0 0 400px',
  },
  searchBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '10px 16px',
    backgroundColor: '#2a2a2a',
    borderRadius: '24px',
  },
  searchInput: {
    flex: 1,
    border: 'none',
    backgroundColor: 'transparent',
    outline: 'none',
    fontSize: '14px',
    color: '#e8e8e8',
  },
  main: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '40px',
  },
  filesSection: {
    marginTop: '32px',
  },
  sectionTitle: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#e8e8e8',
    marginBottom: '16px',
  },
  loading: {
    textAlign: 'center',
    padding: '40px',
    color: '#999',
  },
  breadcrumb: {
    display: 'flex',
    alignItems: 'center',
    padding: '16px 0',
    marginBottom: '16px',
    fontSize: '14px',
    justifyContent: 'space-between',
  },
  breadcrumbItem: {
    display: 'flex',
    alignItems: 'center',
    color: '#4285f4',
    cursor: 'pointer',
    transition: 'color 0.2s ease',
  },
  breadcrumbActive: {
    color: '#e8e8e8',
    cursor: 'default',
  },
  newFolderButton: {
    display: 'flex',
    alignItems: 'center',
    padding: '8px 16px',
    backgroundColor: '#2a2a2a',
    border: '1px solid #3a3a3a',
    borderRadius: '6px',
    color: '#e8e8e8',
    cursor: 'pointer',
    fontSize: '14px',
    transition: 'all 0.2s ease',
    marginLeft: 'auto',
  },
  createFolderForm: {
    backgroundColor: '#1a1a1a',
    padding: '20px',
    borderRadius: '8px',
    marginBottom: '20px',
    border: '1px solid #2a2a2a',
  },
  folderForm: {
    display: 'flex',
    gap: '12px',
    alignItems: 'center',
  },
  folderInput: {
    flex: 1,
    padding: '10px 16px',
    backgroundColor: '#2a2a2a',
    border: '1px solid #3a3a3a',
    borderRadius: '6px',
    color: '#e8e8e8',
    fontSize: '14px',
    outline: 'none',
  },
  folderFormButtons: {
    display: 'flex',
    gap: '8px',
  },
  folderSubmitBtn: {
    padding: '10px 20px',
    backgroundColor: '#4285f4',
    border: 'none',
    borderRadius: '6px',
    color: '#fff',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500',
  },
  folderCancelBtn: {
    padding: '10px 20px',
    backgroundColor: '#2a2a2a',
    border: '1px solid #3a3a3a',
    borderRadius: '6px',
    color: '#e8e8e8',
    cursor: 'pointer',
    fontSize: '14px',
  },
};

export default FileManager;
