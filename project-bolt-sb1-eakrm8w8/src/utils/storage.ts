import { Trade } from '../types/trade';

const STORAGE_KEY = 'trade_logger_data';

export const loadTrades = (): Trade[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error loading trades:', error);
    return [];
  }
};

export const saveTrades = (trades: Trade[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trades));
  } catch (error) {
    console.error('Error saving trades:', error);
  }
};

export const exportTrades = (trades: Trade[], format: 'json' | 'csv'): void => {
  if (format === 'json') {
    const dataStr = JSON.stringify(trades, null, 2);
    downloadFile(dataStr, 'trades.json', 'application/json');
  } else {
    const csvContent = convertToCSV(trades);
    downloadFile(csvContent, 'trades.csv', 'text/csv');
  }
};

const convertToCSV = (trades: Trade[]): string => {
  if (trades.length === 0) return '';
  
  const headers = Object.keys(trades[0]).join(',');
  const rows = trades.map(trade => 
    Object.values(trade).map(value => 
      Array.isArray(value) ? `"${value.join(';')}"` : 
      typeof value === 'string' ? `"${value}"` : value
    ).join(',')
  );
  
  return [headers, ...rows].join('\n');
};

const downloadFile = (content: string, filename: string, contentType: string): void => {
  const blob = new Blob([content], { type: contentType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};