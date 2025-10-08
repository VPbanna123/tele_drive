import React, { useEffect } from 'react';
import { FiTrash2, FiMove } from 'react-icons/fi';

const ContextMenu = ({ x, y, isFolder, onClose, onDelete, onMove }) => {
  useEffect(() => {
    const handleClickOutside = () => onClose();
    const handleScroll = () => onClose();
    
    document.addEventListener('click', handleClickOutside);
    document.addEventListener('contextmenu', handleClickOutside);
    window.addEventListener('scroll', handleScroll, true);
    
    return () => {
      document.removeEventListener('click', handleClickOutside);
      document.removeEventListener('contextmenu', handleClickOutside);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [onClose]);

  const handleOptionClick = (callback) => {
    callback();
    onClose();
  };

  return (
    <div style={{ ...styles.menu, top: y, left: x }}>
      <button
        onClick={() => handleOptionClick(onMove)}
        style={styles.menuItem}
        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#2a2a2a'}
        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
      >
        <FiMove size={16} />
        <span>Move {isFolder ? 'Folder' : 'File'}</span>
      </button>
      <button
        onClick={() => handleOptionClick(onDelete)}
        style={{ ...styles.menuItem, ...styles.deleteItem }}
        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 82, 82, 0.1)'}
        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
      >
        <FiTrash2 size={16} />
        <span>Delete {isFolder ? 'Folder' : 'File'}</span>
      </button>
    </div>
  );
};

const styles = {
  menu: {
    position: 'fixed',
    backgroundColor: '#1a1a1a',
    border: '1px solid #2a2a2a',
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.5)',
    padding: '4px',
    zIndex: 1000,
    minWidth: '180px',
  },
  menuItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    width: '100%',
    padding: '10px 16px',
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: '4px',
    color: '#e8e8e8',
    fontSize: '14px',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
    textAlign: 'left',
  },
  deleteItem: {
    color: '#ff5252',
  },
};

export default ContextMenu;
