import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { ChartData } from '../../types';
import { Download } from 'lucide-react';
import { exportChartAsPNG } from '../../utils/exportUtils';

interface VolumeConversionChartProps {
  data: ChartData[];
}

const COLORS = {
  Welcome: '#56C8C4',
  'Check In': '#51A157',
  Moonset: '#DEA763',
  'Super Moonlighter': '#9333EA'
};

export const VolumeConversionChart: React.FC<VolumeConversionChartProps> = ({ data }) => {
  const CustomLabel = (props: any) => {
    const { x, y, width, index } = props;
    
    // Check if index is valid and data exists
    if (typeof index !== 'number' || index < 0 || index >= data.length) {
      return null;
    }
    console.log('Conversion Rate', data[index].conversionRate);
    
    const conversionRate = data[index]?.conversionRate;
    
    // Check if conversionRate is a valid number
    if (typeof conversionRate !== 'number' || isNaN(conversionRate)) {
      return null;
    }
    
    return (
      <text
        x={x + width / 2}
        y={y - 5}
        fill="#FFFFFF"
        textAnchor="middle"
        fontSize="12"
        fontWeight="bold"
      >
        {`${conversionRate.toFixed(1)}%`}
      </text>
    );
  };

  const handleExport = () => {
    exportChartAsPNG('volume-conversion-chart', 'volume-conversion-by-type');
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-semibold">{label}</p>
          <p className="text-blue-600">Total: {data.total}</p>
          <p className="text-green-600">Completed: {data.completed}</p>
          <p className="text-gray-600">Conversion: {data.conversionRate.toFixed(1)}%</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div id="volume-conversion-chart" className="rounded-lg shadow-md p-6" style={{ backgroundColor: '#0E2432' }}>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-white">
          Volume & Conversion by Connection Type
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
        <BarChart data={data.map(item => ({
          ...item,
          name: item.name === 'Super Moonlighter' ? 'Supermoonlighter' : item.name
        }))} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="total" fill="#FFFFFF" name="Total">
            {data.map((entry, index) => (
              <Cell key={`total-${index}`} fill="#A1A1A1" />
            ))}
          </Bar>
          <Bar dataKey="completed" name="Completed" label={<CustomLabel />}>
            {data.map((entry, index) => (
              <Cell key={`completed-${index}`} fill={COLORS[entry.name as keyof typeof COLORS]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};