import React from 'react';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  className?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({ 
  title, 
  value, 
  subtitle, 
  icon, 
  className = '' 
}) => {
  return (
    <div className={`rounded-lg shadow-md p-6 border-l-4 border-blue-600 min-h-[120px] ${className}`} style={{ backgroundColor: '#0E2432' }}>
      <div className="flex items-center justify-between h-full">
        <div className="flex-1">
          <h3 className="text-sm font-medium text-white uppercase tracking-wide">
            {title}
          </h3>
          <p className="text-2xl font-bold text-white mt-2">
            {typeof value === 'number' && value % 1 !== 0 ? value.toFixed(1) : value}
          </p>
          {subtitle && (
            <p className="text-sm text-white opacity-80 mt-1">{subtitle}</p>
          )}
        </div>
        {icon && (
          <div className="text-white opacity-80 flex items-center justify-center ml-4 flex-shrink-0 w-8 h-8">
            {icon}
          </div>
        )}
      </div>
    </div>
  );
};