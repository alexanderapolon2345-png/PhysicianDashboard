import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Smartphone, Users, Calendar, Download, Upload, FileSpreadsheet } from 'lucide-react';
import { MetricCard } from './MetricCard';
import { exportChartAsPNG } from '../utils/exportUtils';
import { parseExcelFile, processMobileAppData, ProcessedMobileData, DailyUserData, LocationData } from '../utils/excelProcessor';

export const MobileAppDashboard: React.FC = () => {
  const [data, setData] = useState<ProcessedMobileData[]>([]);
  const [rawData, setRawData] = useState<DailyUserData[]>([]);
  const [lastUpload, setLastUpload] = useState<Date>();
  const [metrics, setMetrics] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load initial data from the Excel file
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const response = await fetch('/Moonlighting Claims Data.xlsx');
        const arrayBuffer = await response.arrayBuffer();
        const file = new File([arrayBuffer], 'Moonlighting Claims Data.xlsx', {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        });
        
        const parsedData = await parseExcelFile(file);
        setRawData(parsedData.dailyUserData);
        setLastUpload(new Date());
        setIsLoading(false);
      } catch (error) {
        console.error('Error loading initial data:', error);
        setIsLoading(false);
      }
    };

    loadInitialData();
  }, []);

  // Process data whenever raw data changes
  useEffect(() => {
    if (rawData.length > 0) {
      const processed = processMobileAppData(rawData);
      setData(processed.chartData);
      setMetrics(processed.metrics);
    }
  }, [rawData]);

  const handleFileUpload = async (file: File) => {
    try {
      setIsLoading(true);
      const parsedData = await parseExcelFile(file);
      setRawData(parsedData.dailyUserData);
      setLastUpload(new Date());
      setIsLoading(false);
    } catch (error) {
      console.error('Error parsing Excel file:', error);
      alert('Error parsing Excel file. Please make sure it has the correct format.');
      setIsLoading(false);
    }
  };

  const handleExportChart = () => {
    exportChartAsPNG('mobile-app-chart', 'shift-requests-by-date');
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-lg min-w-[200px]">
          <p className="font-semibold text-gray-900 mb-2">
            {new Date(label).toLocaleDateString('en-US', { 
              weekday: 'short', 
              month: 'short', 
              day: 'numeric',
              year: 'numeric'
            })}
          </p>
          <div className="space-y-1">
            <p className="text-blue-600 flex justify-between">
              <span>Total Requests:</span>
              <span className="font-medium">{data.totalRequests}</span>
            </p>
            <p className="text-green-600 flex justify-between">
              <span>Unique Users:</span>
              <span className="font-medium">{data.uniqueUsers}</span>
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  const CustomLabel = (props: any) => {
    const { x, y, width, height, index } = props;
    
    // Debug logging
    console.log('CustomLabel props:', { x, y, width, height, index });
    
    // Access uniqueUsers from the data array using the index
    const uniqueUsers = data[index]?.uniqueUsers;
    
    console.log('index:', index, 'uniqueUsers:', uniqueUsers);
    if (!uniqueUsers && uniqueUsers !== 0) {
      console.log('No uniqueUsers found for index:', index);
      return null;
    }
    
    return (
      <text
        x={x + width / 2}
        y={y - 5}
        fill="#FFFFFF"
        textAnchor="middle"
        fontSize="12"
        fontWeight="500"
      >
        {uniqueUsers}
      </text>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading mobile app data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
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
                Mobile App Usership Dashboard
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
        {metrics && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <MetricCard
              title="Total Shift Requests"
              value={metrics.totalRequests}
              subtitle="All time"
            />
            <MetricCard
              title="Total Unique Users"
              value={metrics.totalUniqueUsers}
              subtitle="Active users"
            />
            <MetricCard
              title="Avg Requests/Day"
              value={metrics.avgRequestsPerDay.toFixed(1)}
              subtitle="Daily average"
            />
            <MetricCard
              title="Peak Day Requests"
              value={metrics.peakDay?.totalRequests || 0}
              subtitle={metrics.peakDay ? new Date(metrics.peakDay.date).toLocaleDateString() : 'N/A'}
            />
          </div>
        )}

        {/* Shift Requests Chart */}
        <div id="mobile-app-chart" className="rounded-lg shadow-md p-6 mb-8" style={{ backgroundColor: '#0E2432' }}>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-white">
              Shift Requests by Date
            </h3>
            <button
              onClick={handleExportChart}
              className="flex items-center gap-2 px-3 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              <Download size={16} />
              Export
            </button>
          </div>
          
          {data.length > 0 ? (
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={data} margin={{ top: 40, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                  dataKey="date" 
                  tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { 
                    month: 'short', 
                    day: 'numeric' 
                  })}
                  stroke="#9CA3AF"
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis stroke="#9CA3AF" />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="totalRequests" fill="#3B82F6" name="Shift Requests" label={<CustomLabel />}>
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill="#3B82F6" />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-64 text-white">
              <p>No data available. Please upload an Excel file.</p>
            </div>
          )}
          
          <div className="mt-4 text-sm text-white opacity-80">
            <p>Each bar shows total shift requests for that date, with the number of unique users labeled above each bar</p>
          </div>
        </div>

        {/* File Upload Section */}
        <div className="rounded-lg shadow-md p-6" style={{ backgroundColor: '#0E2432' }}>
          <h3 className="text-lg font-semibold text-white mb-4">
            Update Data
          </h3>
          
          <div className="border-2 border-dashed border-gray-500 rounded-lg p-6 text-center">
            <FileSpreadsheet className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <p className="text-white mb-4">
              Upload the Moonlighting Claims Data Excel file to update the dashboard
            </p>
            
            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  handleFileUpload(file);
                }
              }}
              className="block w-full text-sm text-white
                file:mr-4 file:py-2 file:px-4
                file:rounded-md file:border-0
                file:text-sm file:font-semibold
                file:bg-blue-600 file:text-white
                hover:file:bg-blue-700
                file:cursor-pointer cursor-pointer"
            />
          </div>
          
          {lastUpload && (
            <p className="text-sm text-white opacity-80 mt-3">
              Last updated: {lastUpload.toLocaleString()}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};