import React from 'react';

const ExportButton = ({ onExport, format = 'CSV', disabled = false }) => {
  return (
    <button
      onClick={onExport}
      disabled={disabled}
      className={`px-4 py-2 rounded-lg font-medium transition-colors ${
        format === 'CSV'
          ? 'bg-green-600 text-white hover:bg-green-700'
          : 'bg-red-600 text-white hover:bg-red-700'
      } disabled:opacity-50 disabled:cursor-not-allowed`}
      aria-label={`Export ${format}`}
    >
      Export {format}
    </button>
  );
};

export default ExportButton;

