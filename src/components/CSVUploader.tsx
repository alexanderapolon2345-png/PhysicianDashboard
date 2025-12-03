import React, { useRef } from 'react';
import { Upload, FileText } from 'lucide-react';

interface CSVUploaderProps {
  onFileUpload: (file: File) => void;
  lastUpload?: Date;
}

export const CSVUploader: React.FC<CSVUploaderProps> = ({ onFileUpload, lastUpload }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === 'text/csv') {
      onFileUpload(file);
    } else {
      alert('Please select a valid CSV file.');
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="rounded-lg shadow-md p-6" style={{ backgroundColor: '#0E2432' }}>
      <h3 className="text-lg font-semibold text-white mb-4">
        Update Data
      </h3>
      
      <div className="border-2 border-dashed border-gray-500 rounded-lg p-6 text-center">
        <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <p className="text-white mb-4">
          Upload a new CSV file to update the dashboard data
        </p>
        
        <button
          onClick={handleClick}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          <Upload size={16} />
          Choose CSV File
        </button>
        
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>
      
      {lastUpload && (
        <p className="text-sm text-white opacity-80 mt-3">
          Last updated: {lastUpload.toLocaleString()}
        </p>
      )}
    </div>
  );
};