export interface Trade {
  id: string;
  timestamp: string;
  symbol: string;
  direction: 'long' | 'short';
  entry: number;
  exit: number | null;
  stopLoss: number;
  takeProfit: number;
  lotSize: number;
  pnl: number | null;
  signalType: string;
  session: 'london' | 'new-york' | 'asian' | 'sydney';
  result: 'win' | 'loss' | 'breakeven' | 'open';
  signalConfidence: 1 | 2 | 3 | 4 | 5;
  drawdown: number | null;
  tags: string[];
  notes?: string;
}

export interface TradeStats {
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  winRate: number;
  profitFactor: number;
  avgRiskReward: number;
  totalPnL: number;
  avgWin: number;
  avgLoss: number;
  largestWin: number;
  largestLoss: number;
  maxDrawdown: number;
}

export interface TradeFilters {
  symbol: string;
  dateFrom: string;
  dateTo: string;
  result: string;
  session: string;
  signalType: string;
  tags: string[];
}