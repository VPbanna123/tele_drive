import React from 'react';

const ProgressBar = ({ progress, filename }) => {
  return (
    <div style={styles.container}>
      <div style={styles.info}>
        <span style={styles.filename}>{filename}</span>
        <span style={styles.percentage}>{progress}%</span>
      </div>
      <div style={styles.progressBar}>
        <div style={{ ...styles.progressFill, width: `${progress}%` }} />
      </div>
    </div>
  );
};

const styles = {
  container: {
    padding: '12px',
    backgroundColor: '#1a1a1a',
    borderRadius: '8px',
    marginBottom: '10px',
    border: '1px solid #2a2a2a',
  },
  info: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '8px',
    fontSize: '14px',
  },
  filename: {
    fontWeight: '500',
    color: '#e8e8e8',
  },
  percentage: {
    color: '#999',
  },
  progressBar: {
    height: '6px',
    backgroundColor: '#2a2a2a',
    borderRadius: '3px',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4285f4',
    transition: 'width 0.3s ease',
  },
};

export default ProgressBar;
