import React, { useState, useEffect } from 'react';
import { Percent, Users, CheckCircle, Zap, UserCheck, Clock, Timer, User } from 'lucide-react';
import { MetricCard } from './MetricCard';
import { VolumeConversionChart } from './charts/VolumeConversionChart';
import { MonthlyTrendsChart } from './charts/MonthlyTrendsChart';
import { DistributionChart } from './charts/DistributionChart';
import { TimeToCompletionChart } from './charts/TimeToCompletionChart';
import { ConversionRatesChart } from './charts/ConversionRatesChart';
import { CSVUploader } from './CSVUploader';
import { ExportButtons } from './ExportButtons';
import { parseCSV, processConnectionData } from '../utils/dataProcessor';
import { ConnectionData } from '../types';

export const PhysicianDashboard: React.FC = () => {
  const [data, setData] = useState<ConnectionData[]>([]);
  const [lastUpload, setLastUpload] = useState<Date>();
  const [processedData, setProcessedData] = useState<any>(null);

  // Load initial data from public CSV
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const response = await fetch('/Connections.csv');
        const csvText = await response.text();
        const parsedData = parseCSV(csvText);
        setData(parsedData);
        setLastUpload(new Date());
      } catch (error) {
        console.error('Error loading initial data:', error);
      }
    };

    loadInitialData();
  }, []);

  // Process data whenever raw data changes
  useEffect(() => {
    if (data.length > 0) {
      const processed = processConnectionData(data);
      setProcessedData(processed);
    }
  }, [data]);

  const handleFileUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const csvText = e.target?.result as string;
      const parsedData = parseCSV(csvText);
      setData(parsedData);
      setLastUpload(new Date());
    };
    reader.readAsText(file);
  };

  if (!processedData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  const { volumeConversionData, monthlyTrends, distributionData, timeToCompletion, metrics } = processedData;
  const { conversionRatesOverTime } = processedData;

  return (
    <div id="physician-dashboard" className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <img 
                src="/(v04)MLS Logo Version_FullColor.png" 
                alt="MLS Logo" 
                className="h-10 w-auto"
              />
              <h1 className="text-xl font-bold text-gray-900">
                Physician Engagement Dashboard
              </h1>
            </div>
            <div className="text-sm text-gray-500">
              {lastUpload && `Last updated: ${lastUpload.toLocaleDateString()}`}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Key Metrics */}
        <div id="metrics-section" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8 gap-6 mb-8">
          <MetricCard
            title="Overall Conversion Rate"
            value={`${metrics.overallConversionRate.toFixed(1)}%`}
          />
          <MetricCard
            title="Total Connections"
            value={metrics.totalConnections}
          />
          <MetricCard
            title="Completed Connections"
            value={metrics.completedConnections}
          />
          <MetricCard
            title="Unique Users"
            value={metrics.uniqueUsers}
            subtitle="Distinct moonlighters"
          />
          <MetricCard
            title="Automated Connections"
            value={processedData.volumeConversionData.find(item => item.name === 'Welcome')?.total || 0}
            subtitle="Welcome series"
          />
          <MetricCard
            title="Manual Connections"
            value={processedData.volumeConversionData.filter(item => ['Check In', 'Moonset', 'Super Moonlighter'].includes(item.name)).reduce((sum, item) => sum + item.total, 0)}
            subtitle="Check In + Moonset + Supermoonligher"
          />
          <MetricCard
            title="Manual Avg Time"
            value={`${metrics.manualAvgTime.toFixed(1)} days`}
          />
          <MetricCard
            title="Automated Avg Time"
            value={`${metrics.automatedAvgTime.toFixed(1)} days`}
          />
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <VolumeConversionChart
            data={volumeConversionData}
          />
          <DistributionChart
            data={distributionData}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <MonthlyTrendsChart
            data={monthlyTrends}
          />
          <TimeToCompletionChart
            data={timeToCompletion}
          />
        </div>

        {/* Conversion Rates Over Time Chart */}
        <div className="mb-8">
          <ConversionRatesChart
            data={conversionRatesOverTime}
          />
        </div>

        {/* Bottom Section - Upload and Export */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <CSVUploader
            onFileUpload={handleFileUpload}
            lastUpload={lastUpload}
          />
          <ExportButtons
          />
        </div>
      </div>
    </div>
  );
};