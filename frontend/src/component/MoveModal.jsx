import React, { useEffect, useState } from 'react';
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

  async function loadFolders(folderId) {
    setLoading(true);
    try {
      const data = await listFiles(folderId);
      const folderItems = (data.files || []).filter(item => item.is_folder);
      setFolders(folderItems);
    } catch (error) {
      setFolders([]);
      console.error('Failed to load folders:', error);
    } finally {
      setLoading(false);
    }
  }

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
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h3 className="text-xl font-semibold text-gray-900">Move Item</h3>
            <p className="text-sm text-gray-500 mt-1">Moving: <span className="font-medium">{itemName}</span></p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <FiX size={24} />
          </button>
        </div>

        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 px-6 py-3 bg-gray-50 border-b border-gray-200 overflow-x-auto">
          {folderPath.map((item, index) => (
            <React.Fragment key={item.id}>
              {index > 0 && <span className="text-gray-400">/</span>}
              <button
                onClick={() => handlePathClick(index)}
                disabled={index === folderPath.length - 1}
                className={`whitespace-nowrap px-2 py-1 rounded-md text-sm transition-colors ${
                  index === folderPath.length - 1
                    ? 'text-gray-900 font-medium cursor-default'
                    : 'text-blue-600 hover:bg-blue-50'
                }`}
              >
                {index === 0 ? <FiHome className="inline" size={16} /> : item.name}
              </button>
            </React.Fragment>
          ))}
        </nav>

        {/* Folder List */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="border border-gray-200 rounded-lg bg-gray-50 min-h-[300px]">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-3"></div>
                <p className="text-sm text-gray-500">Loading folders...</p>
              </div>
            ) : folders.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="p-3 bg-gray-200 rounded-full mb-3">
                  <FiFolder size={32} className="text-gray-400" />
                </div>
                <p className="text-sm text-gray-500">No subfolders available</p>
              </div>
            ) : (
              <div className="p-2 space-y-1">
                {folders.map((folder) => (
                  <button
                    key={folder.$id}
                    onClick={() => handleFolderClick(folder)}
                    className={`flex items-center gap-3 w-full px-4 py-3 rounded-lg transition-all ${
                      selectedFolder === folder.$id
                        ? 'bg-blue-100 border border-blue-300'
                        : 'hover:bg-white border border-transparent'
                    }`}
                  >
                    <div className={`p-2 rounded-lg ${selectedFolder === folder.$id ? 'bg-blue-200' : 'bg-yellow-100'}`}>
                      <FiFolder className={selectedFolder === folder.$id ? 'text-blue-600' : 'text-yellow-600'} size={20} />
                    </div>
                    <span className="font-medium text-gray-900">{folder.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Selected Path Display */}
          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-gray-700">
              <span className="font-medium">Destination:</span>{' '}
              {folderPath.map((item, index) => (
                <React.Fragment key={item.id}>
                  {index > 0 && ' / '}
                  {index === 0 ? 'Home' : item.name}
                </React.Fragment>
              ))}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors font-medium"
          >
            Cancel
          </button>
          <button
            onClick={handleMove}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Move Here
          </button>
        </div>
      </div>
    </div>
  );
};

export default MoveModal;
