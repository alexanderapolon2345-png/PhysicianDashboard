import * as XLSX from 'xlsx';

export interface LocationData {
  'Location name': string;
  'Location ID': string;
  'Shift request count': number;
}

export interface DailyLocationData {
  'Location name': string;
  'Location ID': string;
  'Request date': string;
  'Daily request count': number;
}

export interface UserData {
  'Full name': string;
  'User ID': string;
  'Shift request count': number;
}

export interface DailyUserData {
  'Full name': string;
  'User ID': string;
  'Request date': string;
  'Daily request count': number;
}

export interface ProcessedMobileData {
  date: string;
  totalRequests: number;
  uniqueUsers: number;
  userIds: string[];
}

export const parseExcelFile = async (file: File): Promise<{
  locationData: LocationData[];
  dailyLocationData: DailyLocationData[];
  userData: UserData[];
  dailyUserData: DailyUserData[];
}> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        
        // Assuming the sheets are in order: Table1, Table2, Table3, Table4
        const sheetNames = workbook.SheetNames;
        
        const locationData = XLSX.utils.sheet_to_json(workbook.Sheets[sheetNames[0]]) as LocationData[];
        const dailyLocationData = XLSX.utils.sheet_to_json(workbook.Sheets[sheetNames[1]]) as DailyLocationData[];
        const userData = XLSX.utils.sheet_to_json(workbook.Sheets[sheetNames[2]]) as UserData[];
        const dailyUserData = XLSX.utils.sheet_to_json(workbook.Sheets[sheetNames[3]]) as DailyUserData[];
        
        resolve({
          locationData,
          dailyLocationData,
          userData,
          dailyUserData
        });
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsArrayBuffer(file);
  });
};

export const processMobileAppData = (dailyUserData: DailyUserData[]): {
  chartData: ProcessedMobileData[];
  metrics: {
    totalRequests: number;
    totalUniqueUsers: number;
    avgRequestsPerDay: number;
    avgUsersPerDay: number;
    peakDay: ProcessedMobileData;
  };
} => {
  // Group by date
  const dateMap = new Map<string, { requests: number; userIds: Set<string> }>();
  
  dailyUserData.forEach(row => {
    let date = row['Request date'];
    
    // Handle Excel date formats - convert Excel serial number to proper date
    if (typeof date === 'number') {
      // Excel stores dates as serial numbers starting from 1900-01-01
      const excelEpoch = new Date(1900, 0, 1);
      const jsDate = new Date(excelEpoch.getTime() + (date - 1) * 24 * 60 * 60 * 1000);
      date = jsDate.toISOString().split('T')[0]; // Format as YYYY-MM-DD
    } else if (date instanceof Date) {
      date = date.toISOString().split('T')[0];
    } else if (typeof date === 'string') {
      // Try to parse string dates and normalize format
      const parsedDate = new Date(date);
      if (!isNaN(parsedDate.getTime())) {
        date = parsedDate.toISOString().split('T')[0];
      }
    }
    
    // Skip rows with invalid dates
    if (!date || date === 'Invalid Date') {
      console.warn('Skipping row with invalid date:', row);
      return;
    }
    
    const userId = row['User ID'];
    const requests = row['Daily request count'] || 0;
    
    if (!dateMap.has(date)) {
      dateMap.set(date, { requests: 0, userIds: new Set() });
    }
    
    const dayData = dateMap.get(date)!;
    console.log(dayData);
    dayData.requests += requests;
    dayData.userIds.add(userId);
  });
  
  // Convert to chart data
  const chartData: ProcessedMobileData[] = Array.from(dateMap.entries())
    .map(([date, data]) => ({
      date,
      totalRequests: data.requests,
      uniqueUsers: data.userIds.size,
      userIds: Array.from(data.userIds)
    }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  
  // Calculate metrics
  const totalRequests = chartData.reduce((sum, day) => sum + day.totalRequests, 0);
  const allUserIds = new Set<string>();
  dailyUserData.forEach(row => allUserIds.add(row['User ID']));
  
  const avgRequestsPerDay = chartData.length > 0 ? totalRequests / chartData.length : 0;
  const avgUsersPerDay = chartData.length > 0 ? 
    chartData.reduce((sum, day) => sum + day.uniqueUsers, 0) / chartData.length : 0;
  
  const peakDay = chartData.reduce((max, day) => 
    day.totalRequests > max.totalRequests ? day : max, chartData[0] || { date: '', totalRequests: 0, uniqueUsers: 0, userIds: [] });
  
  return {
    chartData,
    metrics: {
      totalRequests,
      totalUniqueUsers: allUserIds.size,
      avgRequestsPerDay,
      avgUsersPerDay,
      peakDay
    }
  };
};