import { Trade, TradeStats } from '../types/trade';

export const calculateTradeStats = (trades: Trade[]): TradeStats => {
  const completedTrades = trades.filter(trade => trade.result !== 'open' && trade.pnl !== null);
  
  if (completedTrades.length === 0) {
    return {
      totalTrades: 0,
      winningTrades: 0,
      losingTrades: 0,
      winRate: 0,
      profitFactor: 0,
      avgRiskReward: 0,
      totalPnL: 0,
      avgWin: 0,
      avgLoss: 0,
      largestWin: 0,
      largestLoss: 0,
      maxDrawdown: 0,
    };
  }

  const winningTrades = completedTrades.filter(trade => trade.result === 'win');
  const losingTrades = completedTrades.filter(trade => trade.result === 'loss');
  
  const totalPnL = completedTrades.reduce((sum, trade) => sum + (trade.pnl || 0), 0);
  const totalWins = winningTrades.reduce((sum, trade) => sum + (trade.pnl || 0), 0);
  const totalLosses = Math.abs(losingTrades.reduce((sum, trade) => sum + (trade.pnl || 0), 0));
  
  const avgWin = winningTrades.length > 0 ? totalWins / winningTrades.length : 0;
  const avgLoss = losingTrades.length > 0 ? totalLosses / losingTrades.length : 0;
  
  const profitFactor = totalLosses > 0 ? totalWins / totalLosses : totalWins > 0 ? Infinity : 0;
  const winRate = (winningTrades.length / completedTrades.length) * 100;
  
  const riskRewards = completedTrades
    .filter(trade => trade.entry && trade.stopLoss && trade.takeProfit)
    .map(trade => {
      const risk = Math.abs(trade.entry - trade.stopLoss);
      const reward = Math.abs(trade.takeProfit - trade.entry);
      return risk > 0 ? reward / risk : 0;
    });
  
  const avgRiskReward = riskRewards.length > 0 
    ? riskRewards.reduce((sum, rr) => sum + rr, 0) / riskRewards.length 
    : 0;

  const largestWin = Math.max(...completedTrades.map(trade => trade.pnl || 0));
  const largestLoss = Math.min(...completedTrades.map(trade => trade.pnl || 0));
  
  // Calculate max drawdown
  let peak = 0;
  let maxDrawdown = 0;
  let runningPnL = 0;
  
  completedTrades.forEach(trade => {
    runningPnL += trade.pnl || 0;
    if (runningPnL > peak) {
      peak = runningPnL;
    }
    const drawdown = peak - runningPnL;
    if (drawdown > maxDrawdown) {
      maxDrawdown = drawdown;
    }
  });

  return {
    totalTrades: completedTrades.length,
    winningTrades: winningTrades.length,
    losingTrades: losingTrades.length,
    winRate,
    profitFactor,
    avgRiskReward,
    totalPnL,
    avgWin,
    avgLoss,
    largestWin,
    largestLoss,
    maxDrawdown,
  };
};

export const calculateTradePnL = (trade: Partial<Trade>): number => {
  if (!trade.entry || !trade.exit || !trade.direction || !trade.lotSize) return 0;
  
  const pointDifference = trade.direction === 'long' 
    ? trade.exit - trade.entry 
    : trade.entry - trade.exit;
  
  // Simplified PnL calculation (assuming 1 point = $1 per lot)
  return pointDifference * trade.lotSize;
};

export const determineTradeResult = (pnl: number): Trade['result'] => {
  if (pnl > 0) return 'win';
  if (pnl < 0) return 'loss';
  return 'breakeven';
};