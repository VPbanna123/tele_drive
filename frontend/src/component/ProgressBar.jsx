
import React from 'react';
import { FiCheck } from 'react-icons/fi';

const ProgressBar = ({ progress, filename }) => {
  return (
    <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-lg">
      <div className="flex justify-between items-center mb-3">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <span className="font-medium text-white text-sm truncate">{filename}</span>
        </div>
        <div className="flex items-center gap-2">
          {progress === 100 && (
            <div className="p-1 bg-green-500/20 rounded-full">
              <FiCheck size={14} className="text-green-400" />
            </div>
          )}
          <span className="text-sm font-semibold text-blue-400">{progress}%</span>
        </div>
      </div>
      <div className="h-2 rounded-full bg-zinc-800 overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 transition-all duration-300 ease-out relative overflow-hidden"
          style={{ width: `${progress}%` }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
        </div>
      </div>
    </div>
  );
};

export default ProgressBar;
