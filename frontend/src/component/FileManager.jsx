
import React, { useState, useEffect } from 'react';
import { FiSearch, FiHome, FiChevronRight, FiFolderPlus, FiUpload, FiX } from 'react-icons/fi';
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
  const [showUpload, setShowUpload] = useState(false);

  useEffect(() => {
    loadChannels();
    loadFiles(currentFolder);
  }, [currentFolder]);

  async function loadChannels() {
    try {
      const data = await getChannels();
      setChannels(data.channels);
    } catch (error) {
      console.error('Failed to load channels:', error);
    }
  }

  async function loadFiles(folderId = 'root') {
    setLoading(true);
    try {
      const data = await listFiles(folderId);
      const allItems = data.files || [];
      setFolders(allItems.filter(item => item.is_folder));
      setFiles(allItems.filter(item => !item.is_folder));
    } catch (error) {
      setFiles([]);
      setFolders([]);
      console.error('Failed to load files:', error);
    } finally {
      setLoading(false);
    }
  }

  const handleFolderClick = (folder) => {
    setCurrentFolder(folder.$id);
    setBreadcrumbs([...breadcrumbs, { id: folder.$id, name: folder.name }]);
    setSearchQuery('');
  };

  const handleBreadcrumbClick = (index) => {
    const newBreadcrumbs = breadcrumbs.slice(0, index + 1);
    setBreadcrumbs(newBreadcrumbs);
    setCurrentFolder(newBreadcrumbs[newBreadcrumbs.length - 1].id);
    setSearchQuery('');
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
      setFolders(allItems.filter(item => item.is_folder));
      setFiles(allItems.filter(item => !item.is_folder));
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
    <div className="h-screen bg-black overflow-hidden flex flex-col">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col h-full w-full">
        {/* Header */}
        <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 flex-shrink-0">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent tracking-tight">
              Telegram Drive
            </h1>
            <p className="text-gray-500 text-sm mt-1">Your cloud storage solution</p>
          </div>
          
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <form onSubmit={handleSearch} className="flex-1 sm:w-80">
              <div className="relative">
                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                <input
                  type="text"
                  placeholder="Search files and folders..."
                  className="w-full pl-11 pr-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </form>

            <button
              onClick={() => setShowUpload(!showUpload)}
              className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all font-medium shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40"
            >
              <FiUpload size={18} />
              <span className="hidden sm:inline">Upload</span>
            </button>
          </div>
        </header>

        {/* Breadcrumb Navigation */}
        <nav className="flex items-center justify-between gap-3 mb-6 bg-zinc-900 rounded-lg px-4 py-3 shadow-lg border border-zinc-800 flex-shrink-0">
          <div className="flex items-center gap-2 overflow-x-auto flex-1 scrollbar-thin scrollbar-thumb-zinc-700">
            {breadcrumbs.map((crumb, index) => (
              <React.Fragment key={crumb.id}>
                {index > 0 && <FiChevronRight className="text-gray-600 flex-shrink-0" size={16} />}
                <button
                  onClick={() => handleBreadcrumbClick(index)}
                  disabled={index === breadcrumbs.length - 1}
                  className={`flex items-center gap-1.5 px-2 py-1 rounded-md transition-colors whitespace-nowrap ${
                    index === breadcrumbs.length - 1
                      ? 'text-white font-medium cursor-default'
                      : 'text-blue-400 hover:bg-zinc-800 hover:text-blue-300'
                  }`}
                >
                  {index === 0 ? <FiHome size={18} /> : crumb.name}
                </button>
              </React.Fragment>
            ))}
          </div>

          <button
            onClick={() => setShowCreateFolder(true)}
            className="flex items-center gap-2 px-4 py-2 bg-zinc-800 text-white rounded-lg hover:bg-zinc-700 transition-colors font-medium shadow-sm flex-shrink-0 border border-zinc-700"
          >
            <FiFolderPlus size={18} />
            <span className="hidden sm:inline">New Folder</span>
          </button>
        </nav>

        {/* Create Folder Modal */}
        {showCreateFolder && (
          <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
            <div className="bg-zinc-900 rounded-xl shadow-2xl max-w-md w-full p-6 transform transition-all border border-zinc-800">
              <h3 className="text-xl font-semibold text-white mb-4">Create New Folder</h3>
              <form onSubmit={handleCreateFolder} className="space-y-4">
                <input
                  autoFocus
                  type="text"
                  placeholder="Folder name"
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-black border border-zinc-800 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowCreateFolder(false)}
                    className="px-4 py-2 text-gray-400 hover:bg-zinc-800 rounded-lg transition-colors font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!newFolderName.trim()}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-zinc-800 disabled:cursor-not-allowed transition-colors font-medium"
                  >
                    Create
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Main Content Area - Scrollable */}
        <div className="flex-1 overflow-hidden">
          {/* Files and Folders List */}
          <section className="h-full flex flex-col">
            <div className="flex items-center justify-between mb-4 flex-shrink-0">
              <h2 className="text-xl font-semibold text-white">
                {currentFolder === 'root' ? 'My Drive' : breadcrumbs[breadcrumbs.length - 1].name}
              </h2>
              <span className="text-sm text-gray-500 bg-zinc-900 px-3 py-1 rounded-full border border-zinc-800">
                {folders.length + files.length} items
              </span>
            </div>
            
            {/* Scrollable File List */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden pr-2 scrollbar-thin scrollbar-thumb-zinc-800 scrollbar-track-transparent">
              {loading ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-500">
                  <div className="relative">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
                    <div className="absolute inset-0 rounded-full h-12 w-12 border-t-2 border-purple-500 animate-ping opacity-20"></div>
                  </div>
                  <p>Loading...</p>
                </div>
              ) : (
                <FileList
                  files={files}
                  folders={folders}
                  onFolderClick={handleFolderClick}
                  onFileDeleted={() => loadFiles(currentFolder)}
                />
              )}
            </div>
          </section>
        </div>

        {/* Upload Sidebar - Slide in from right */}
        <aside
          className={`fixed top-0 right-0 h-full bg-zinc-900 border-l border-zinc-800 shadow-2xl transform transition-all duration-300 ease-in-out z-40 ${
            showUpload ? 'translate-x-0' : 'translate-x-full'
          } w-full sm:w-[450px]`}
        >
          <div className="h-full flex flex-col">
            {/* Sidebar Header */}
            <div className="flex items-center justify-between p-6 border-b border-zinc-800 flex-shrink-0">
              <div>
                <h3 className="text-xl font-semibold text-white">Upload Files</h3>
                <p className="text-sm text-gray-500 mt-1">Add files to your drive</p>
              </div>
              <button
                onClick={() => setShowUpload(false)}
                className="p-2 text-gray-400 hover:bg-zinc-800 rounded-lg transition-colors"
              >
                <FiX size={24} />
              </button>
            </div>

            {/* Upload Content */}
            <div className="flex-1 overflow-y-auto p-6">
              <FileUpload
                channels={channels}
                currentFolder={currentFolder}
                onUploadComplete={() => {
                  loadFiles(currentFolder);
                  setShowUpload(false);
                }}
              />
            </div>
          </div>
        </aside>

        {/* Overlay */}
        {showUpload && (
          <div
            onClick={() => setShowUpload(false)}
            className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm z-30 transition-opacity duration-300"
          ></div>
        )}
      </div>
    </div>
  );
};

export default FileManager;
