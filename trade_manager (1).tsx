import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Clock, DollarSign, Target, Shield, AlertTriangle, Play, Pause, Square, Edit3, BarChart3, Zap, Lock, Unlock } from 'lucide-react';

const TradeManager = () => {
  const [activeTrades, setActiveTrades] = useState([]);
  const [pendingOrders, setPendingOrders] = useState([]);
  const [tradeHistory, setTradeHistory] = useState([]);
  const [selectedTrade, setSelectedTrade] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [autoManagement, setAutoManagement] = useState(true);
  const [globalStopLoss, setGlobalStopLoss] = useState(false);

  // ICT Trade Management Rules
  const ictRules = {
    partialProfitLevels: [0.25, 0.5, 0.75],
    trailStopDistance: 20, // pips
    breakEvenTrigger: 15, // pips
    sessionTimeouts: {
      london: '12:00',
      newyork: '17:00',
      asian: '09:00'
    }
  };

  // Sample active trades
  const sampleActiveTrades = [
    {
      id: 1,
      symbol: 'EURUSD',
      type: 'LONG',
      entry: 1.0850,
      currentPrice: 1.0875,
      stopLoss: 1.0820,
      takeProfit: 1.0920,
      lotSize: 0.1,
      unrealizedPL: 25.00,
      openTime: new Date(Date.now() - 1800000),
      status: 'ACTIVE',
      ictSetup: 'Fair Value Gap',
      riskReward: '1:2.33',
      partialsClosed: 0,
      trailStop: false,
      autoManage: true
    },
    {
      id: 2,
      symbol: 'GBPJPY',
      type: 'SHORT',
      entry: 185.50,
      currentPrice: 185.25,
      stopLoss: 185.80,
      takeProfit: 184.70,
      lotSize: 0.05,
      unrealizedPL: 12.50,
      openTime: new Date(Date.now() - 3600000),
      status: 'ACTIVE',
      ictSetup: 'Order Block',
      riskReward: '1:2.67',
      partialsClosed: 1,
      trailStop: true,
      autoManage: true
    }
  ];

  // Sample pending orders
  const samplePendingOrders = [
    {
      id: 3,
      symbol: 'USDCAD',
      type: 'BUY_LIMIT',
      entryPrice: 1.3420,
      currentPrice: 1.3435,
      stopLoss: 1.3390,
      takeProfit: 1.3480,
      lotSize: 0.08,
      status: 'PENDING',
      ictSetup: 'Liquidity Sweep',
      expiryTime: new Date(Date.now() + 7200000)
    }
  ];

  useEffect(() => {
    setActiveTrades(sampleActiveTrades);
    setPendingOrders(samplePendingOrders);
  }, []);

  // Calculate trade metrics
  const calculateMetrics = (trade) => {
    const pips = trade.type === 'LONG' 
      ? (trade.currentPrice - trade.entry) * 10000
      : (trade.entry - trade.currentPrice) * 10000;
    
    const riskPips = trade.type === 'LONG'
      ? (trade.entry - trade.stopLoss) * 10000
      : (trade.stopLoss - trade.entry) * 10000;

    const rewardPips = trade.type === 'LONG'
      ? (trade.takeProfit - trade.entry) * 10000
      : (trade.entry - trade.takeProfit) * 10000;

    return { pips: pips.toFixed(1), riskPips, rewardPips };
  };

  // ICT Auto Management Functions
  const applyBreakEven = (tradeId) => {
    setActiveTrades(prev => 
      prev.map(trade => {
        if (trade.id === tradeId) {
          const metrics = calculateMetrics(trade);
          if (Math.abs(metrics.pips) >= ictRules.breakEvenTrigger) {
            return { ...trade, stopLoss: trade.entry, trailStop: true };
          }
        }
        return trade;
      })
    );
  };

  const takePartialProfit = (tradeId, percentage) => {
    setActiveTrades(prev =>
      prev.map(trade => {
        if (trade.id === tradeId) {
          const newLotSize = trade.lotSize * (1 - percentage);
          const partialProfit = trade.unrealizedPL * percentage;
          
          return {
            ...trade,
            lotSize: newLotSize,
            partialsClosed: trade.partialsClosed + 1,
            realizedPL: (trade.realizedPL || 0) + partialProfit,
            unrealizedPL: trade.unrealizedPL * (1 - percentage)
          };
        }
        return trade;
      })
    );
  };

  const enableTrailStop = (tradeId) => {
    setActiveTrades(prev =>
      prev.map(trade =>
        trade.id === tradeId ? { ...trade, trailStop: !trade.trailStop } : trade
      )
    );
  };

  const closeTrade = (tradeId) => {
    const trade = activeTrades.find(t => t.id === tradeId);
    if (trade) {
      const closedTrade = {
        ...trade,
        status: 'CLOSED',
        closeTime: new Date(),
        closePrice: trade.currentPrice,
        realizedPL: trade.unrealizedPL + (trade.realizedPL || 0)
      };
      
      setTradeHistory(prev => [closedTrade, ...prev]);
      setActiveTrades(prev => prev.filter(t => t.id !== tradeId));
    }
  };

  const modifyTrade = (tradeId, modifications) => {
    setActiveTrades(prev =>
      prev.map(trade =>
        trade.id === tradeId ? { ...trade, ...modifications } : trade
      )
    );
  };

  // Emergency close all positions
  const emergencyCloseAll = () => {
    const confirmed = window.confirm('Are you sure you want to close ALL positions? This action cannot be undone.');
    if (confirmed) {
      activeTrades.forEach(trade => closeTrade(trade.id));
    }
  };

  // Format time
  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', { 
      hour12: false,
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Format duration
  const formatDuration = (startTime) => {
    const duration = Date.now() - startTime.getTime();
    const hours = Math.floor(duration / 3600000);
    const minutes = Math.floor((duration % 3600000) / 60000);
    return `${hours}h ${minutes}m`;
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <BarChart3 className="w-8 h-8 text-green-400" />
            <div>
              <h1 className="text-3xl font-bold text-white">Trade Manager</h1>
              <p className="text-gray-400">ICT-based active trade management</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setAutoManagement(!autoManagement)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                autoManagement 
                  ? 'bg-green-600 hover:bg-green-700' 
                  : 'bg-gray-600 hover:bg-gray-700'
              }`}
            >
              {autoManagement ? <Zap className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              Auto Management
            </button>
            <button
              onClick={emergencyCloseAll}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              <Square className="w-4 h-4" />
              Emergency Close
            </button>
          </div>
        </div>

        {/* Portfolio Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gray-800 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <div className="bg-blue-500/20 p-2 rounded-lg">
                <TrendingUp className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-gray-400">Active Trades</p>
                <p className="text-2xl font-bold">{activeTrades.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-gray-800 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <div className="bg-yellow-500/20 p-2 rounded-lg">
                <Clock className="w-5 h-5 text-yellow-400" />
              </div>
              <div>
                <p className="text-sm text-gray-400">Pending Orders</p>
                <p className="text-2xl font-bold">{pendingOrders.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-gray-800 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <div className="bg-green-500/20 p-2 rounded-lg">
                <DollarSign className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <p className="text-sm text-gray-400">Unrealized P&L</p>
                <p className="text-2xl font-bold text-green-400">
                  ${activeTrades.reduce((sum, trade) => sum + trade.unrealizedPL, 0).toFixed(2)}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-gray-800 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <div className="bg-purple-500/20 p-2 rounded-lg">
                <Target className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-gray-400">Win Rate</p>
                <p className="text-2xl font-bold">78.5%</p>
              </div>
            </div>
          </div>
        </div>

        {/* Active Trades */}
        <div className="bg-gray-800 rounded-lg mb-6">
          <div className="p-6 border-b border-gray-700">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-400" />
              Active Trades
            </h2>
          </div>
          <div className="p-6">
            {activeTrades.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No active trades</p>
              </div>
            ) : (
              <div className="space-y-4">
                {activeTrades.map((trade) => {
                  const metrics = calculateMetrics(trade);
                  const isProfit = trade.unrealizedPL > 0;
                  
                  return (
                    <div key={trade.id} className="bg-gray-700 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-4">
                          <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${
                            trade.type === 'LONG' 
                              ? 'bg-green-500/20 text-green-400' 
                              : 'bg-red-500/20 text-red-400'
                          }`}>
                            {trade.type === 'LONG' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                            {trade.symbol} {trade.type}
                          </div>
                          <div className="text-sm text-gray-400">
                            {trade.ictSetup} • {formatDuration(trade.openTime)}
                          </div>
                          {trade.trailStop && (
                            <div className="bg-blue-500/20 text-blue-400 px-2 py-1 rounded text-xs">
                              Trailing
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-3">
                          <div className={`text-lg font-bold ${isProfit ? 'text-green-400' : 'text-red-400'}`}>
                            {isProfit ? '+' : ''}${trade.unrealizedPL.toFixed(2)}
                          </div>
                          <div className="text-sm text-gray-400">
                            {metrics.pips} pips
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4">
                        <div>
                          <p className="text-xs text-gray-400 mb-1">Entry</p>
                          <p className="font-medium">{trade.entry.toFixed(5)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 mb-1">Current</p>
                          <p className="font-medium">{trade.currentPrice.toFixed(5)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 mb-1">Stop Loss</p>
                          <p className="font-medium text-red-400">{trade.stopLoss.toFixed(5)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 mb-1">Take Profit</p>
                          <p className="font-medium text-green-400">{trade.takeProfit.toFixed(5)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 mb-1">Lot Size</p>
                          <p className="font-medium">{trade.lotSize.toFixed(2)}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-gray-400">R:R {trade.riskReward}</span>
                          {trade.partialsClosed > 0 && (
                            <span className="bg-yellow-500/20 text-yellow-400 px-2 py-1 rounded text-xs">
                              {trade.partialsClosed} Partial{trade.partialsClosed > 1 ? 's' : ''} Closed
                            </span>
                          )}
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => applyBreakEven(trade.id)}
                            className="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-sm transition-colors"
                            disabled={Math.abs(metrics.pips) < ictRules.breakEvenTrigger}
                          >
                            Break Even
                          </button>
                          <button
                            onClick={() => takePartialProfit(trade.id, 0.25)}
                            className="px-3 py-1 bg-green-600 hover:bg-green-700 rounded text-sm transition-colors"
                          >
                            25% Partial
                          </button>
                          <button
                            onClick={() => enableTrailStop(trade.id)}
                            className={`px-3 py-1 rounded text-sm transition-colors ${
                              trade.trailStop 
                                ? 'bg-purple-600 hover:bg-purple-700' 
                                : 'bg-gray-600 hover:bg-gray-700'
                            }`}
                          >
                            {trade.trailStop ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                          </button>
                          <button
                            onClick={() => setSelectedTrade(trade)}
                            className="px-3 py-1 bg-gray-600 hover:bg-gray-700 rounded text-sm transition-colors"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => closeTrade(trade.id)}
                            className="px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-sm transition-colors"
                          >
                            Close
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Pending Orders */}
        <div className="bg-gray-800 rounded-lg">
          <div className="p-6 border-b border-gray-700">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Clock className="w-5 h-5 text-yellow-400" />
              Pending Orders
            </h2>
          </div>
          <div className="p-6">
            {pendingOrders.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No pending orders</p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingOrders.map((order) => (
                  <div key={order.id} className="bg-gray-700 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="bg-yellow-500/20 text-yellow-400 px-3 py-1 rounded-full text-sm font-medium">
                          {order.symbol} {order.type.replace('_', ' ')}
                        </div>
                        <div className="text-sm text-gray-400">
                          {order.ictSetup}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-sm text-gray-400">
                          Expires: {formatTime(order.expiryTime)}
                        </div>
                        <button className="px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-sm transition-colors">
                          Cancel
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-4 gap-4 mt-3">
                      <div>
                        <p className="text-xs text-gray-400 mb-1">Entry Price</p>
                        <p className="font-medium">{order.entryPrice.toFixed(5)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 mb-1">Current Price</p>
                        <p className="font-medium">{order.currentPrice.toFixed(5)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 mb-1">Distance</p>
                        <p className="font-medium">{Math.abs(order.currentPrice - order.entryPrice).toFixed(5)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 mb-1">Lot Size</p>
                        <p className="font-medium">{order.lotSize.toFixed(2)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Trade Modification Modal */}
        {selectedTrade && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md">
              <h3 className="text-lg font-semibold mb-4">Modify {selectedTrade.symbol} Trade</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Stop Loss</label>
                  <input
                    type="number"
                    step="0.00001"
                    defaultValue={selectedTrade.stopLoss}
                    className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Take Profit</label>
                  <input
                    type="number"
                    step="0.00001"
                    defaultValue={selectedTrade.takeProfit}
                    className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setSelectedTrade(null)}
                  className="flex-1 px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    // Apply modifications logic here
                    setSelectedTrade(null);
                  }}
                  className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded transition-colors"
                >
                  Update Trade
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TradeManager;