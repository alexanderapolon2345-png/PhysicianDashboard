import React from 'react';
import { Download, FileDown, Image } from 'lucide-react';
import { exportDashboardAsPDF, exportChartAsPNG } from '../utils/exportUtils';

interface ExportButtonsProps {
  // No longer need rawData for PNG export
}

export const ExportButtons: React.FC<ExportButtonsProps> = () => {
  const handleExportDashboard = () => {
    exportDashboardAsPDF();
  };

  const handleExportPNG = () => {
    exportChartAsPNG('physician-dashboard', 'physician-engagement-dashboard');
  };

  return (
    <div className="rounded-lg shadow-md p-6" style={{ backgroundColor: '#0E2432' }}>
      <h3 className="text-lg font-semibold text-white mb-4">
        Export Options
      </h3>
      
      <div className="flex flex-wrap gap-3 mb-4">
        <button
          onClick={handleExportDashboard}
          className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
        >
          <FileDown size={16} />
          Export Dashboard (PDF)
        </button>
        
        <button
          onClick={handleExportPNG}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          <Image size={16} />
          Export PNG
        </button>
      </div>
      
      <div className="text-sm text-white opacity-80 space-y-1">
        <p>• Dashboard PDF includes all charts and metrics</p>
        <p>• Individual charts can be exported using the download buttons on each chart</p>
        <p>• PNG export captures the entire dashboard as an image</p>
      </div>
    </div>
  );
};