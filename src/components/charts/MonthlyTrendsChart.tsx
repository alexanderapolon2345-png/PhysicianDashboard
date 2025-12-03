import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { MonthlyData } from '../../types';
import { Download } from 'lucide-react';
import { exportChartAsPNG } from '../../utils/exportUtils';

interface MonthlyTrendsChartProps {
  data: MonthlyData[];
}

export const MonthlyTrendsChart: React.FC<MonthlyTrendsChartProps> = ({ data }) => {
  const handleExport = () => {
    exportChartAsPNG('monthly-trends-chart', 'monthly-engagement-trends');
  };

  return (
    <div id="monthly-trends-chart" className="rounded-lg shadow-md p-6" style={{ backgroundColor: '#0E2432' }}>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-white">
          Monthly Engagement Trends
        </h3>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 px-3 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          <Download size={16} />
          Export
        </button>
      </div>
      
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis 
            dataKey="month" 
            angle={-45}
            textAnchor="end"
            height={100}
            interval={0}
            tick={{ fontSize: 12 }}
            stroke="#9CA3AF"
          />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="Welcome" fill="#56C8CA" name="Welcome (Automated)" />
          <Bar dataKey="Check In" fill="#5aA157" name="Check In" />
          <Bar dataKey="Moonset" fill="#DEA736" name="Moonset" />
          <Bar dataKey="Super Moonlighter" fill="#9333EA" name="Supermoonligher" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};