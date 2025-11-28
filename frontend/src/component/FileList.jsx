
import React, { useState } from 'react';
import { FiFile, FiDownload, FiTrash2, FiFolder, FiMoreVertical } from 'react-icons/fi';
import ContextMenu from './ContextMenu';
import MoveModal from './MoveModal';
import { downloadFile, deleteFile, deleteFolder, moveFile, moveFolder } from '../services/api';

const FileList = ({ files, folders, onFolderClick, onFileDeleted }) => {
  const [contextMenu, setContextMenu] = useState(null);
  const [moveModal, setMoveModal] = useState(null);

  const handleDownload = async (file) => {
    try {
      await downloadFile(file.$id, file.name);
    } catch (error) {
      alert('Download failed: ' + error.message);
    }
  };

  const handleDelete = async (file) => {
    if (!confirm(`Delete ${file.name}?`)) return;
    try {
      await deleteFile(file.$id);
      onFileDeleted && onFileDeleted();
    } catch (error) {
      alert('Delete failed: ' + error.message);
    }
  };

  const handleDeleteFolder = async (folder) => {
    if (!confirm(`Delete folder "${folder.name}"? This will delete all contents.`)) return;
    try {
      await deleteFolder(folder.$id);
      onFileDeleted && onFileDeleted();
    } catch (error) {
      alert('Delete failed: ' + error.message);
    }
  };

  const handleContextMenu = (e, item, isFolder) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenu({ x: e.clientX, y: e.clientY, item, isFolder });
  };

  const handleMove = async (targetFolderId) => {
    try {
      if (moveModal.isFolder) {
        await moveFolder(moveModal.item.$id, targetFolderId);
      } else {
        await moveFile(moveModal.item.$id, targetFolderId);
      }
      setMoveModal(null);
      onFileDeleted && onFileDeleted();
    } catch (error) {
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

  if ((!folders || folders.length === 0) && (!files || files.length === 0)) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center bg-zinc-900 rounded-xl border-2 border-dashed border-zinc-800">
        <div className="p-5 bg-zinc-800 rounded-full mb-4">
          <FiFolder size={56} className="text-gray-600" />
        </div>
        <p className="text-gray-400 text-lg font-medium">No files or folders found</p>
        <p className="text-gray-600 text-sm mt-1">Upload files to get started!</p>
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      {/* Folders */}
      {folders.map((folder) => (
        <div
          key={folder.$id}
          onClick={() => onFolderClick && onFolderClick(folder)}
          onContextMenu={(e) => handleContextMenu(e, folder, true)}
          className="group relative flex items-center justify-between p-4 bg-zinc-900 rounded-lg border border-zinc-800 cursor-pointer hover:border-yellow-500/50 hover:shadow-lg hover:shadow-yellow-500/10 transition-all overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/0 via-yellow-500/5 to-yellow-500/0 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="flex items-center gap-4 relative z-10">
            <div className="p-3 bg-gradient-to-br from-yellow-500/20 to-amber-500/20 rounded-lg group-hover:from-yellow-500/30 group-hover:to-amber-500/30 transition-all">
              <FiFolder size={24} className="text-yellow-500" />
            </div>
            <div>
              <p className="font-semibold text-white">{folder.name}</p>
              <p className="text-xs text-gray-500">Folder</p>
            </div>
          </div>
          <FiMoreVertical className="text-gray-600 group-hover:text-gray-400 transition-colors relative z-10" size={18} />
        </div>
      ))}

      {/* Files */}
      {files.map((file) => (
        <div
          key={file.$id}
          onContextMenu={(e) => handleContextMenu(e, file, false)}
          className="group relative flex items-center justify-between p-4 bg-zinc-900 rounded-lg border border-zinc-800 hover:border-zinc-700 hover:shadow-md transition-all overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 via-blue-500/5 to-blue-500/0 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="flex items-center gap-4 flex-1 min-w-0 relative z-10">
            <div className="p-3 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-lg flex-shrink-0">
              <FiFile size={24} className="text-blue-400" />
            </div>
            <div className="flex flex-col min-w-0 flex-1">
              <p className="font-medium text-white truncate">{file.name}</p>
              <p className="text-xs text-gray-500">
                {formatFileSize(file.size)} • {formatDate(file.created_at)}
              </p>
            </div>
          </div>
          <div className="flex gap-2 ml-4 relative z-10">
            <button
              onClick={() => handleDownload(file)}
              className="p-2 text-gray-500 hover:bg-blue-500/20 hover:text-blue-400 rounded-lg transition-colors"
              title="Download"
            >
              <FiDownload size={18} />
            </button>
            <button
              onClick={() => handleDelete(file)}
              className="p-2 text-gray-500 hover:bg-red-500/20 hover:text-red-400 rounded-lg transition-colors"
              title="Delete"
            >
              <FiTrash2 size={18} />
            </button>
          </div>
        </div>
      ))}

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
          onMove={() =>
            setMoveModal({
              item: contextMenu.item,
              isFolder: contextMenu.isFolder,
            })
          }
        />
      )}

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

export default FileList;
