import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TimeToCompletionData } from '../../types';
import { Download } from 'lucide-react';
import { exportChartAsPNG } from '../../utils/exportUtils';

interface TimeToCompletionChartProps {
  data: TimeToCompletionData[];
}

export const TimeToCompletionChart: React.FC<TimeToCompletionChartProps> = ({ data }) => {
  const handleExport = () => {
    exportChartAsPNG('time-completion-chart', 'average-time-to-completion');
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-semibold">{label}</p>
          <p className="text-blue-600">Average: {payload[0].value.toFixed(1)} days</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div id="time-completion-chart" className="rounded-lg shadow-md p-6" style={{ backgroundColor: '#0E2432' }}>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-white">
          Average Time to Completion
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
          <XAxis dataKey="type" />
          <YAxis label={{ value: 'Days', angle: -90, position: 'insideLeft' }} />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="avgDays" fill="#e85454" />
        </BarChart>
      </ResponsiveContainer>
      
      {data.length === 2 && (
        <div className="mt-4 p-3 bg-gray-800 rounded-md">
          <p className="text-sm text-white">
            <span className="font-semibold">Delta:</span> {' '}
            {Math.abs(data[0].avgDays - data[1].avgDays).toFixed(1)} days difference
          </p>
        </div>
      )}
    </div>
  );
};