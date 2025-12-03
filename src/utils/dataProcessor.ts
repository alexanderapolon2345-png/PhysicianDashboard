import { ConnectionData, ProcessedData, ChartData, MonthlyData, TimeToCompletionData, ConversionRateData } from '../types';

export const parseCSV = (csvText: string): ConnectionData[] => {
  const lines = csvText.trim().split('\n');
  const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
  
  return lines.slice(1).map(line => {
    // Handle CSV parsing with proper quote handling
    const values = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        values.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    values.push(current.trim()); // Add the last value
    
    const row: any = {};
    headers.forEach((header, index) => {
      row[header] = values[index] || '';
    });
    return row as ConnectionData;
  });
};

export const processConnectionData = (data: ConnectionData[]): {
  volumeConversionData: ChartData[];
  monthlyTrends: MonthlyData[];
  distributionData: { name: string; value: number; percentage: number }[];
  timeToCompletion: TimeToCompletionData[];
  conversionRatesOverTime: ConversionRateData[];
  metrics: {
    totalConnections: number;
    completedConnections: number;
    overallConversionRate: number;
    lowestPerformingSeries: string;
    manualAvgTime: number;
    automatedAvgTime: number;
  };
} => {
  // Filter valid data
  const validData = data.filter(row => row['Connect Type'] && row['First send']);
  const completedData = validData.filter(row => row['Call Status'] === 'Complete');
  
  // Debug: Log database structure and sample data
  console.log('=== DATABASE ANALYSIS ===');
  console.log('Total rows in database:', data.length);
  console.log('Valid rows (with Connect Type and First send):', validData.length);
  console.log('Completed rows:', completedData.length);
  
  if (data.length > 0) {
    console.log('Database headers:', Object.keys(data[0]));
    console.log('Sample row:', data[0]);
  }
  
  console.log('Sample First send dates:');
  validData.slice(0, 5).forEach((row, index) => {
    console.log(`${index + 1}. First send: "${row['First send']}" | Connect Type: "${row['Connect Type']}" | Status: "${row['Call Status']}"`);
  });

  // Volume & Conversion Data
  const connectionTypes = ['Welcome', 'Check In', 'Moonset', 'Super Moonlighter'];
  const volumeConversionData: ChartData[] = connectionTypes.map(type => {
    const total = validData.filter(row => row['Connect Type'] === type).length;
    const completed = completedData.filter(row => row['Connect Type'] === type).length;
    return {
      name: type,
      total,
      completed,
      conversionRate: total > 0 ? (completed / total) * 100 : 0
    };
  });

  // Monthly Trends
  const monthlyMap = new Map<string, { Welcome: number; 'Check In': number; Moonset: number; 'Super Moonlighter': number }>();
  
  validData.forEach(row => {
    const dateStr = row['First send'];
    if (!dateStr || dateStr.trim() === '') return;
    
    // Try different date parsing approaches
    let date: Date;
    const cleanDateStr = dateStr.trim();
    
    // Try parsing as-is first
    date = new Date(cleanDateStr);
    
    // If that fails, try parsing with different formats
    if (isNaN(date.getTime())) {
      // Try MM/DD/YYYY format
      const parts = cleanDateStr.split('/');
      if (parts.length === 3) {
        date = new Date(parseInt(parts[2]), parseInt(parts[0]) - 1, parseInt(parts[1]));
      }
    }
    
    if (!isNaN(date.getTime())) {
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      if (!monthlyMap.has(monthKey)) {
        monthlyMap.set(monthKey, { Welcome: 0, 'Check In': 0, Moonset: 0, 'Super Moonlighter': 0 });
      }
      const monthData = monthlyMap.get(monthKey)!;
      const connectType = row['Connect Type'];
      
      if (connectType === 'Welcome') {
        monthData.Welcome++;
      } else if (connectType === 'Check In') {
        monthData['Check In']++;
      } else if (connectType === 'Moonset') {
        monthData.Moonset++;
      } else if (connectType === 'Super Moonlighter') {
        monthData['Super Moonlighter']++;
      }
    } else {
      console.warn(`Could not parse date: "${cleanDateStr}"`);
    }
  });

  console.log('=== MONTHLY TRENDS ANALYSIS ===');
  console.log('Monthly aggregation results:');
  Array.from(monthlyMap.entries()).forEach(([month, data]) => {
    console.log(`${month}: Welcome=${data.Welcome}, Check In=${data['Check In']}, Moonset=${data.Moonset}`);
  });
  
  const monthlyTrends: MonthlyData[] = Array.from(monthlyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, data]) => ({
      month: new Date(month + '-01').toLocaleDateString('en-US', { 
        month: 'short', 
        year: '2-digit',
        timeZone: 'UTC'
      }),
      Welcome: data.Welcome,
      'Check In': data['Check In'],
      Moonset: data.Moonset,
      'Super Moonlighter': data['Super Moonlighter']
    }))
    .filter(item => item.Welcome > 0 || item['Check In'] > 0 || item.Moonset > 0 || item['Super Moonlighter'] > 0); // Only include months with data

  console.log('Final monthly trends for chart:', monthlyTrends);

  // Distribution Data
  const automatedCount = validData.filter(row => row['Connect Type'] === 'Welcome').length;
  const manualCount = validData.filter(row => ['Check In', 'Moonset', 'Super Moonlighter'].includes(row['Connect Type'])).length;
  const total = automatedCount + manualCount;
  
  const distributionData = [
    {
      name: 'Automated (Welcome)',
      value: automatedCount,
      percentage: total > 0 ? (automatedCount / total) * 100 : 0
    },
    {
      name: 'Manual (Check-In + Moonset + Supermoonlighter)',
      value: manualCount,
      percentage: total > 0 ? (manualCount / total) * 100 : 0
    }
  ];

  // Time to Completion
  const calculateAvgTime = (filterFn: (row: ConnectionData) => boolean): number => {
    const filteredData = completedData.filter(filterFn).filter(row => {
      const firstSend = row['First send']?.trim();
      const callCompleted = row['Call Completed on']?.trim();
      return firstSend && callCompleted && firstSend !== '' && callCompleted !== '';
    });
    
    if (filteredData.length === 0) return 0;
    
    const totalDays = filteredData.reduce((sum, row) => {
      const firstSend = new Date(row['First send'].trim());
      const completed = new Date(row['Call Completed on'].trim());
      
      if (!isNaN(firstSend.getTime()) && !isNaN(completed.getTime()) && completed >= firstSend) {
        const daysDiff = Math.ceil((completed.getTime() - firstSend.getTime()) / (1000 * 60 * 60 * 24));
        return sum + daysDiff;
      }
      return sum;
    }, 0);
    
    return totalDays / filteredData.length;
  };

  const manualAvgTime = calculateAvgTime(row => ['Check In', 'Moonset', 'Super Moonlighter'].includes(row['Connect Type']));
  const automatedAvgTime = calculateAvgTime(row => row['Connect Type'] === 'Welcome');

  const timeToCompletion: TimeToCompletionData[] = [
    { type: 'Manual Connections', avgDays: manualAvgTime },
    { type: 'Automated Connections', avgDays: automatedAvgTime }
  ];

  // Conversion Rates Over Time
  const conversionRateMap = new Map<string, {
    automatedTotal: number;
    automatedCompleted: number;
    manualTotal: number;
    manualCompleted: number;
  }>();

  validData.forEach(row => {
    const dateStr = row['First send'];
    if (!dateStr || dateStr.trim() === '') return;
    
    let date: Date;
    const cleanDateStr = dateStr.trim();
    
    date = new Date(cleanDateStr);
    if (isNaN(date.getTime())) {
      const parts = cleanDateStr.split('/');
      if (parts.length === 3) {
        date = new Date(parseInt(parts[2]), parseInt(parts[0]) - 1, parseInt(parts[1]));
      }
    }
    
    if (!isNaN(date.getTime())) {
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      if (!conversionRateMap.has(monthKey)) {
        conversionRateMap.set(monthKey, {
          automatedTotal: 0,
          automatedCompleted: 0,
          manualTotal: 0,
          manualCompleted: 0
        });
      }
      
      const monthData = conversionRateMap.get(monthKey)!;
      const isCompleted = row['Call Status'] === 'Complete';
      
      if (row['Connect Type'] === 'Welcome') {
        monthData.automatedTotal++;
        if (isCompleted) monthData.automatedCompleted++;
      } else if (['Check In', 'Moonset', 'Super Moonlighter'].includes(row['Connect Type'])) {
        monthData.manualTotal++;
        if (isCompleted) monthData.manualCompleted++;
      }
    }
  });

  const conversionRatesOverTime: ConversionRateData[] = Array.from(conversionRateMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .filter(([month]) => {
      // Only include data from February 2025 onwards
      return month >= '2025-02';
    })
    .map(([month, data]) => ({
      month: new Date(month + '-01').toLocaleDateString('en-US', { 
        month: 'short', 
        year: '2-digit',
        timeZone: 'UTC'
      }),
      automatedRate: data.automatedTotal > 0 ? (data.automatedCompleted / data.automatedTotal) * 100 : 0,
      manualRate: data.manualTotal > 0 ? (data.manualCompleted / data.manualTotal) * 100 : 0,
      automatedTotal: data.automatedTotal,
      automatedCompleted: data.automatedCompleted,
      manualTotal: data.manualTotal,
      manualCompleted: data.manualCompleted
    }))
    .filter(item => item.automatedTotal > 0 || item.manualTotal > 0);

  // Metrics
  const lowestPerformingSeries = volumeConversionData.reduce((lowest, current) => 
    current.conversionRate < lowest.conversionRate ? current : lowest
  ).name;

  // Calculate unique users based on Moonlighter field
  const uniqueUsers = new Set(
    completedData
      .map(row => row['Moonlighter'])
      .filter(moonlighter => moonlighter && moonlighter.trim() !== '')
  ).size;

  return {
    volumeConversionData,
    monthlyTrends,
    distributionData,
    timeToCompletion,
    conversionRatesOverTime,
    metrics: {
      totalConnections: validData.length,
      completedConnections: completedData.length,
      overallConversionRate: validData.length > 0 ? (completedData.length / validData.length) * 100 : 0,
      lowestPerformingSeries,
      manualAvgTime,
      automatedAvgTime,
      uniqueUsers
    }
  };
};