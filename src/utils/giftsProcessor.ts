export interface GiftData {
  'First Shift date': string;
  'Account Name': string;
  'First Name': string;
  'Last Name': string;
  'Created Time (Gifts and Awards)': string;
  'Gift or Award Type': string;
  'Status': string;
}

export interface ProcessedGiftData {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  firstShiftDate: string;
  createdTime: string;
  giftType: string;
  status: string;
  accountName: string;
}

export const parseGiftsCSV = (csvText: string): GiftData[] => {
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
        values.push(current.trim().replace(/^"|"$/g, ''));
        current = '';
      } else {
        current += char;
      }
    }
    values.push(current.trim().replace(/^"|"$/g, '')); // Add the last value
    
    const row: any = {};
    headers.forEach((header, index) => {
      row[header] = values[index] || '';
    });
    return row as GiftData;
  });
};

export const processGiftsData = (data: GiftData[]): {
  processedData: ProcessedGiftData[];
  metrics: {
    totalGifts: number;
    completedGifts: number;
    giftTypeBreakdown: { [key: string]: number };
    monthlyBreakdown: { [key: string]: number };
  };
} => {
  // Process the data
  const processedData: ProcessedGiftData[] = data.map((row, index) => ({
    id: `gift-${index}`,
    firstName: row['First Name'],
    lastName: row['Last Name'],
    fullName: `${row['First Name']} ${row['Last Name']}`,
    firstShiftDate: row['First Shift date'],
    createdTime: row['Created Time (Gifts and Awards)'],
    giftType: row['Gift or Award Type'],
    status: row['Status'],
    accountName: row['Account Name']
  }));

  // Calculate metrics
  const totalGifts = data.length;
  const completedGifts = data.filter(row => row['Status'] === 'Complete').length;

  // Gift type breakdown
  const giftTypeBreakdown: { [key: string]: number } = {};
  data.forEach(row => {
    const giftType = row['Gift or Award Type'];
    giftTypeBreakdown[giftType] = (giftTypeBreakdown[giftType] || 0) + 1;
  });

  // Monthly breakdown based on created time
  const monthlyBreakdown: { [key: string]: number } = {};
  data.forEach(row => {
    const createdTime = row['Created Time (Gifts and Awards)'];
    if (createdTime) {
      try {
        const date = new Date(createdTime);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        monthlyBreakdown[monthKey] = (monthlyBreakdown[monthKey] || 0) + 1;
      } catch (error) {
        console.warn('Could not parse date:', createdTime);
      }
    }
  });

  return {
    processedData,
    metrics: {
      totalGifts,
      completedGifts,
      giftTypeBreakdown,
      monthlyBreakdown
    }
  };
};