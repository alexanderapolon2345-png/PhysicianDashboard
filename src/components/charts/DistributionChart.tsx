import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Download } from 'lucide-react';
import { exportChartAsPNG } from '../../utils/exportUtils';

interface DistributionChartProps {
  data: { name: string; value: number; percentage: number }[];
}

const COLORS = ['#56C8CA', '#51A157'];

export const DistributionChart: React.FC<DistributionChartProps> = ({ data }) => {
  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, name, percentage }: any) => {
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    // Determine what connection types to show based on the category
    const connectionTypes = name === 'Automated (Welcome)' 
      ? 'Welcome' 
      : 'Check In, Moonset, Supermoonlighter';
    return (
      <g>
        <text 
          x={x} 
          y={y - 8} 
          fill="white" 
          textAnchor="middle" 
          dominantBaseline="central"
          fontSize="14"
          fontWeight="bold"
        >
          {percentage.toFixed(1)}%
        </text>
        <text 
          x={x} 
          y={y + 8} 
          fill="white" 
          textAnchor="middle" 
          dominantBaseline="central"
          fontSize="10"
          fontWeight="normal"
        >
          {connectionTypes}
        </text>
      </g>
    );
  };

  const handleExport = () => {
    exportChartAsPNG('distribution-chart', 'automated-vs-manual-distribution');
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      
      // Determine what connection types to show based on the category
      const connectionTypes = data.name === 'Automated (Welcome)' 
        ? 'Welcome' 
        : 'Check In, Moonset, Supermoonligher';
      
      // Simplify the category name for display
      const simplifiedName = data.name === 'Automated (Welcome)' ? 'Automated' : 'Manual';
      
      return (
        <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-lg min-w-[200px]">
          <p className="font-semibold">{simplifiedName}</p>
          <p className="text-sm text-gray-600 mb-2">Connection Types: {connectionTypes}</p>
          <div className="mt-2 space-y-1">
            <p className="text-blue-600 flex justify-between">
              <span>Count:</span>
              <span className="font-medium">{data.value.toLocaleString()}</span>
            </p>
            <p className="text-gray-600 flex justify-between">
              <span>Percentage:</span>
              <span className="font-medium">{data.percentage.toFixed(1)}%</span>
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div id="distribution-chart" className="rounded-lg shadow-md p-6" style={{ backgroundColor: '#0E2432' }}>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-white">
          Automated vs Manual Distribution
        </h3>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 px-3 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          <Download size={16} />
          Export
        </button>
      </div>
      
      <ResponsiveContainer width="100%" height={400}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            label={renderCustomizedLabel}
            labelLine={false}
            outerRadius={100}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend 
            verticalAlign="bottom" 
            height={36}
            formatter={(value, entry) => {
              const simpleName = value === 'Automated (Welcome)' ? 'Automated' : 'Manual';
              return `${simpleName}: ${entry.payload.percentage.toFixed(1)}%`;
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};