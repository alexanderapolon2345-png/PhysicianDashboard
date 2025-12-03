import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { ConversionRateData } from '../../types';
import { Download, Calendar } from 'lucide-react';
import { exportChartAsPNG } from '../../utils/exportUtils';

interface ConversionRatesChartProps {
  data: ConversionRateData[];
}

export const ConversionRatesChart: React.FC<ConversionRatesChartProps> = ({ data }) => {
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [filteredData, setFilteredData] = useState<ConversionRateData[]>(data);

  React.useEffect(() => {
    setFilteredData(data);
  }, [data]);

  const handleDateFilter = () => {
    if (!startDate || !endDate) {
      setFilteredData(data);
      return;
    }

    const filtered = data.filter(item => {
      // Parse the month string back to a date for comparison
      const monthParts = item.month.split(' ');
      if (monthParts.length !== 2) return true; // Include if we can't parse
      
      const [monthStr, yearStr] = monthParts;
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const monthIndex = monthNames.indexOf(monthStr);
      
      if (monthIndex === -1) return true; // Include if month not found
      
      // Convert 2-digit year to 4-digit year
      const fullYear = parseInt(yearStr) < 50 ? 2000 + parseInt(yearStr) : 1900 + parseInt(yearStr);
      const itemDate = `${fullYear}-${String(monthIndex + 1).padStart(2, '0')}-01`;
      
      return itemDate >= startDate && itemDate <= endDate;
    });
    
    setFilteredData(filtered);
  };

  const handleExport = () => {
    // Hide the date range selector during export
    const dateRangeSelector = document.querySelector('#conversion-rates-chart .bg-gray-800');
    const originalDisplay = dateRangeSelector ? (dateRangeSelector as HTMLElement).style.display : '';
    
    if (dateRangeSelector) {
      (dateRangeSelector as HTMLElement).style.display = 'none';
    }
    
    // Export the chart
    exportChartAsPNG('conversion-rates-chart', 'conversion-rates-over-time').finally(() => {
      // Restore the date range selector after export
      if (dateRangeSelector) {
        (dateRangeSelector as HTMLElement).style.display = originalDisplay;
      }
    });
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-lg min-w-[250px]">
          <p className="font-semibold text-gray-900 mb-3">{label}</p>
          
          <div className="space-y-2">
            <div className="border-b pb-2">
              <p className="text-blue-600 font-medium">Automated</p>
              <p className="text-sm">Rate: {data.automatedRate.toFixed(1)}%</p>
              <p className="text-sm">Completed: {data.automatedCompleted} / {data.automatedTotal}</p>
            </div>
            
            <div>
              <p className="text-green-600 font-medium">Manual</p>
              <p className="text-sm">Rate: {data.manualRate.toFixed(1)}%</p>
              <p className="text-sm">Completed: {data.manualCompleted} / {data.manualTotal}</p>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div id="conversion-rates-chart" className="rounded-lg shadow-md p-6" style={{ backgroundColor: '#0E2432' }}>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-white">
          Conversion Rates Over Time
        </h3>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 px-3 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          <Download size={16} />
          Export
        </button>
      </div>

      {/* Date Range Selector */}
      <div className="mb-6 p-4 bg-gray-800 rounded-lg">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Calendar size={16} className="text-white" />
            <span className="text-white text-sm font-medium">Filter by Date Range:</span>
          </div>
          
          <div className="flex items-center gap-2">
            <label className="text-white text-sm">From:</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-2 py-1 text-sm rounded border border-gray-600 bg-gray-700 text-white"
            />
          </div>
          
          <div className="flex items-center gap-2">
            <label className="text-white text-sm">To:</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-2 py-1 text-sm rounded border border-gray-600 bg-gray-700 text-white"
            />
          </div>
          
          <button
            onClick={handleDateFilter}
            className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
          >
            Apply Filter
          </button>
          
          <button
            onClick={() => {
              setStartDate('');
              setEndDate('');
              setFilteredData(data);
            }}
            className="px-3 py-1 text-sm bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors"
          >
            Clear
          </button>
        </div>
      </div>
      
      <ResponsiveContainer width="100%" height={350}>
        <LineChart data={filteredData} margin={{ top: 20, right: 30, left: 60, bottom: 5 }}>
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
            label={{ value: 'Conversion Rate (%)', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fill: '#9CA3AF' } }}
            domain={[0, 100]}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <Line 
            type="monotone" 
            dataKey="automatedRate" 
            stroke="#56C8CA" 
            strokeWidth={3}
            name="Automated"
            dot={{ fill: '#56C8CA', strokeWidth: 2, r: 4 }}
            activeDot={{ r: 6, stroke: '#56C8CA', strokeWidth: 2 }}
          />
          <Line 
            type="monotone" 
            dataKey="manualRate" 
            stroke="#51A157" 
            strokeWidth={3}
            name="Manual"
            dot={{ fill: '#51A157', strokeWidth: 2, r: 4 }}
            activeDot={{ r: 6, stroke: '#51A157', strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};