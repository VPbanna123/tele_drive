

import React, { useEffect } from 'react';
import { FiTrash2, FiMove } from 'react-icons/fi';

const ContextMenu = ({ x, y, isFolder, onClose, onDelete, onMove }) => {
  useEffect(() => {
    const handleClose = () => onClose();

    document.addEventListener('click', handleClose);
    document.addEventListener('contextmenu', handleClose);
    window.addEventListener('scroll', handleClose, true);

    return () => {
      document.removeEventListener('click', handleClose);
      document.removeEventListener('contextmenu', handleClose);
      window.removeEventListener('scroll', handleClose, true);
    };
  }, [onClose]);

  return (
    <div
      style={{ top: y, left: x }}
      className="fixed bg-zinc-900 border border-zinc-800 rounded-lg shadow-2xl z-[1000] min-w-[180px] py-1 animate-in fade-in duration-100"
    >
      <button
        onClick={() => {
          onMove();
          onClose();
        }}
        className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-gray-300 hover:bg-zinc-800 hover:text-white transition-colors"
      >
        <FiMove size={16} />
        <span>Move {isFolder ? 'Folder' : 'File'}</span>
      </button>
      <div className="border-t border-zinc-800 my-1"></div>
      <button
        onClick={() => {
          onDelete();
          onClose();
        }}
        className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/20 hover:text-red-300 transition-colors"
      >
        <FiTrash2 size={16} />
        <span>Delete {isFolder ? 'Folder' : 'File'}</span>
      </button>
    </div>
  );
};

export default ContextMenu;
