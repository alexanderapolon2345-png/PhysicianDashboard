export interface ConnectionData {
  'Connection Name': string;
  'Connect Type': 'Welcome' | 'Check In' | 'Moonset' | 'Super Moonlighter';
  'Check In Type': string;
  'First send': string;
  'Call Completed on': string;
  'Call Status': string;
  'Moonlighter': string;
}

export interface ProcessedData {
  totalConnections: number;
  completedConnections: number;
  conversionRate: number;
  avgCompletionTime: number;
}

export interface ChartData {
  name: string;
  total: number;
  completed: number;
  conversionRate: number;
}

export interface MonthlyData {
  month: string;
  Welcome: number;
  'Check In': number;
  Moonset: number;
  'Super Moonlighter': number;
}

export interface TimeToCompletionData {
  type: string;
  avgDays: number;
}

export interface ConversionRateData {
  month: string;
  automatedRate: number;
  manualRate: number;
  automatedTotal: number;
  automatedCompleted: number;
  manualTotal: number;
  manualCompleted: number;
}