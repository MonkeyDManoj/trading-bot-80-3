export interface MarketData {
  symbol: string;
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  spread: number;
  bid: number;
  ask: number;
}

export interface ConnectionStatus {
  isConnected: boolean;
  lastUpdate: number;
  reconnectAttempts: number;
  dataSource: 'MT5' | 'TradeLocker' | 'Free' | 'Mock';
}

export interface Symbol {
  code: string;
  name: string;
  category: 'forex' | 'indices' | 'commodities';
  digits: number;
  tickSize: number;
  minSpread: number;
  maxSpread: number;
}

export type Timeframe = '1m' | '5m' | '15m' | '30m' | '1h' | '4h' | '1d';

export interface HistoricalData {
  symbol: string;
  timeframe: Timeframe;
  data: MarketData[];
  lastUpdate: number;
}