import React, { useState, useEffect } from 'react';
import { Gift, Package, Calendar, Users, Download, Upload, FileText } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Cell } from 'recharts';
import { MetricCard } from './MetricCard';
import { parseGiftsCSV, processGiftsData, ProcessedGiftData, GiftData } from '../utils/giftsProcessor';
import { exportChartAsPNG } from '../utils/exportUtils';

export const GiftsDashboard: React.FC = () => {
  const [data, setData] = useState<GiftData[]>([]);
  const [processedData, setProcessedData] = useState<ProcessedGiftData[]>([]);
  const [lastUpload, setLastUpload] = useState<Date>();
  const [metrics, setMetrics] = useState<any>(null);
  const [monthlyChartData, setMonthlyChartData] = useState<any[]>([]);
  const [uniqueMoonlighters, setUniqueMoonlighters] = useState<number>(0);

  // Load initial data from the CSV file
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const response = await fetch('/Completed Gifts 4 categories.csv');
        const csvText = await response.text();
        const parsedData = parseGiftsCSV(csvText);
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
      const processed = processGiftsData(data);
      setProcessedData(processed.processedData);
      setMetrics(processed.metrics);
      
      // Calculate unique moonlighters
      const uniqueNames = new Set(
        data
          .filter(row => row['First Name'] && row['Last Name'])
          .map(row => `${row['First Name'].trim()} ${row['Last Name'].trim()}`)
      );
      setUniqueMoonlighters(uniqueNames.size);
      
      // Process monthly chart data
      const monthlyData = processMonthlyChartData(data);
      setMonthlyChartData(monthlyData);
    }
  }, [data]);

  const processMonthlyChartData = (data: GiftData[]) => {
    const monthlyMap = new Map<string, { [key: string]: number }>();
    
    data.forEach(row => {
      const createdTime = row['Created Time (Gifts and Awards)'];
      const giftType = row['Gift or Award Type'];
      
      if (createdTime && giftType) {
        try {
          const date = new Date(createdTime);
          const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
          
          if (!monthlyMap.has(monthKey)) {
            monthlyMap.set(monthKey, {});
          }
          
          const monthData = monthlyMap.get(monthKey)!;
          monthData[giftType] = (monthData[giftType] || 0) + 1;
        } catch (error) {
          console.warn('Could not parse date:', createdTime);
        }
      }
    });
    
    // Convert to chart format
    return Array.from(monthlyMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, giftTypes]) => {
        const monthLabel = new Date(month + '-01').toLocaleDateString('en-US', { 
          month: 'short', 
          year: '2-digit',
          timeZone: 'UTC'
        });
        
        return {
          month: monthLabel,
          ...giftTypes
        };
      })
      .filter(item => {
        // Only include months that have at least one gift
        const giftCounts = Object.keys(item).filter(key => key !== 'month');
        return giftCounts.some(key => item[key] > 0);
      });
  };
  const handleFileUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const csvText = e.target?.result as string;
      const parsedData = parseGiftsCSV(csvText);
      setData(parsedData);
      setLastUpload(new Date());
    };
    reader.readAsText(file);
  };

  const handleExportChart = () => {
    exportChartAsPNG('monthly-gifts-chart', 'monthly-gifts-breakdown');
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-lg min-w-[200px]">
          <p className="font-semibold text-gray-900 mb-2">{label}</p>
          <div className="space-y-1">
            {payload.map((entry: any, index: number) => (
              <p key={index} style={{ color: entry.color }} className="flex justify-between">
                <span>{entry.dataKey}:</span>
                <span className="font-medium">{entry.value}</span>
              </p>
            ))}
          </div>
        </div>
      );
    }
    return null;
  };

  // Custom label component to show total on top of each bar
  const CustomLabel = (props: any) => {
    const { x, y, width, index } = props;
    
    // Debug logging
    console.log('CustomLabel props:', { x, y, width, index });
    
    // Access total from the monthlyChartData array using the index
    const monthData = monthlyChartData[index];
    
    console.log('index:', index, 'monthData:', monthData);
    if (!monthData) {
      console.log('No monthData found for index:', index);
      return null;
    }
    
    // Calculate total for this month
    const total = Object.keys(monthData).reduce((sum, key) => {
      if (key !== 'month') {
        return sum + (monthData[key] || 0);
      }
      return sum;
    }, 0);
    
    console.log('Calculated total:', total);
    if (total === 0) return null;
    
    return (
      <text
        x={x + width / 2}
        y={y - 5}
        fill="#FFFFFF"
        textAnchor="middle"
        fontSize="12"
        fontWeight="500"
      >
        {total}
      </text>
    );
  };

  // Define colors for different gift types
  const giftTypeColors: { [key: string]: string } = {
    'Moonlighter - First Shift (Socks)': '#3B82F6',
    'Moonlighter - In Person / Conference': '#10B981',
    'SuperMoonlighter': '#8B5CF6',
    'Moonlighter - First Shift': '#F59E0B'
  };

  if (!metrics) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading gifts data...</p>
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
                Gifts & Awards Dashboard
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <MetricCard
            title="Total Gifts"
            value={metrics.totalGifts}
            icon={<Gift />}
          />
          <MetricCard
            title="Completed Gifts"
            value={metrics.completedGifts}
            icon={<Package />}
          />
          <MetricCard
            title="Completion Rate"
            value={`${((metrics.completedGifts / metrics.totalGifts) * 100).toFixed(1)}%`}
            icon={<Users />}
          />
          <MetricCard
            title="Gift Types"
            value={Object.keys(metrics.giftTypeBreakdown).length}
            icon={<Calendar />}
          />
          <MetricCard
            title="Unique Moonlighters"
            value={uniqueMoonlighters}
            subtitle="With gifts"
            icon={<Users />}
          />
        </div>

        {/* Gift Type Breakdown */}
        <div className="rounded-lg shadow-md p-6 mb-8" style={{ backgroundColor: '#0E2432' }}>
          <h3 className="text-lg font-semibold text-white mb-4">Gift Type Breakdown</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {Object.entries(metrics.giftTypeBreakdown).map(([type, count]) => (
              <div key={type} className="bg-gray-800 rounded-lg p-4">
                <h4 className="text-white font-medium text-sm mb-2">{type}</h4>
                <p className="text-2xl font-bold text-white">{count}</p>
                <p className="text-sm text-white opacity-80">
                  {((count / metrics.totalGifts) * 100).toFixed(1)}% of total
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Monthly Gifts Chart */}
        <div id="monthly-gifts-chart" className="rounded-lg shadow-md p-6 mb-8" style={{ backgroundColor: '#0E2432' }}>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-white">
              Monthly Gifts Breakdown
            </h3>
            <button
              onClick={handleExportChart}
              className="flex items-center gap-2 px-3 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              <Download size={16} />
              Export
            </button>
          </div>
          
          {monthlyChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={monthlyChartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }} stackOffset="none">
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                  dataKey="month" 
                  stroke="#9CA3AF"
                  angle={-45}
                  textAnchor="end"
                  height={100}
                  interval={0}
                  tick={{ fontSize: 12 }}
                />
                <YAxis 
                  stroke="#9CA3AF"
                  label={{ value: 'Number of Gifts', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fill: '#9CA3AF' } }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                {Object.keys(metrics.giftTypeBreakdown).map((giftType, index) => (
                  <Bar 
                    key={giftType}
                    dataKey={giftType} 
                    fill={giftTypeColors[giftType] || `hsl(${index * 60}, 70%, 50%)`}
                    name={giftType}
                    stackId="gifts"
                    label={index === Object.keys(metrics.giftTypeBreakdown).length - 1 ? <CustomLabel /> : undefined}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-64 text-white">
              <p>No monthly data available. Please upload a CSV file.</p>
            </div>
          )}
        </div>

        {/* File Upload Section */}
        <div className="rounded-lg shadow-md p-6 mt-8" style={{ backgroundColor: '#0E2432' }}>
          <h3 className="text-lg font-semibold text-white mb-4">
            Update Data
          </h3>
          
          <div className="border-2 border-dashed border-gray-500 rounded-lg p-6 text-center">
            <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <p className="text-white mb-4">
              Upload a new CSV file to update the gifts data
            </p>
            
            <input
              type="file"
              accept=".csv"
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