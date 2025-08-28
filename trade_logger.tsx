import React, { useState, useEffect } from 'react';
import { FileText, Plus, Download, Upload, Filter, Search, TrendingUp, TrendingDown, Edit3, Trash2, Calendar, DollarSign, Target, BarChart3 } from 'lucide-react';

interface Trade {
  id: string;
  timestamp: string;
  symbol: string;
  direction: 'BUY' | 'SELL';
  entry: number;
  exit?: number;
  stopLoss: number;
  takeProfit: number;
  lotSize: number;
  pnl?: number;
  signalType: string;
  session: string;
  result: 'WIN' | 'LOSS' | 'BREAKEVEN' | 'ACTIVE';
  confidence: number;
  drawdown?: number;
  notes?: string;
  tags: string[];
}

interface TradeStats {
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  winRate: number;
  totalPnL: number;
  avgWin: number;
  avgLoss: number;
  profitFactor: number;
  maxDrawdown: number;
  avgRiskReward: number;
}

const initialTrade: Omit<Trade, 'id' | 'timestamp'> = {
  symbol: 'EURUSD',
  direction: 'BUY',
  entry: 0,
  stopLoss: 0,
  takeProfit: 0,
  lotSize: 0.01,
  signalType: 'FVG',
  session: 'NY Killzone',
  result: 'ACTIVE',
  confidence: 50,
  tags: []
};

const signalTypes = ['FVG', 'Order Block', 'Liquidity Sweep', 'MSS/BOS', 'Breaker Block', 'Mitigation Block'];
const sessions = ['NY Killzone', 'London Open', 'Asian Session', 'Frankfurt Open', 'Sydney Open'];
const symbols = ['EURUSD', 'GBPUSD', 'USDJPY', 'AUDUSD', 'USDCAD', 'NZDUSD', 'USDCHF', 'US30', 'NAS100', 'SPX500', 'XAUUSD', 'XAGUSD'];

function TradeLogger() {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingTrade, setEditingTrade] = useState<Trade | null>(null);
  const [formData, setFormData] = useState(initialTrade);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSymbol, setFilterSymbol] = useState('');
  const [filterResult, setFilterResult] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [stats, setStats] = useState<TradeStats | null>(null);

  useEffect(() => {
    const savedTrades = localStorage.getItem('ict-trades');
    if (savedTrades) {
      const parsedTrades = JSON.parse(savedTrades);
      setTrades(parsedTrades);
      calculateStats(parsedTrades);
    }
  }, []);

  useEffect(() => {
    calculateStats(trades);
  }, [trades]);

  const calculateStats = (tradeList: Trade[]) => {
    if (tradeList.length === 0) {
      setStats(null);
      return;
    }

    const completedTrades = tradeList.filter(t => t.result !== 'ACTIVE' && t.pnl !== undefined);
    const winningTrades = completedTrades.filter(t => t.result === 'WIN');
    const losingTrades = completedTrades.filter(t => t.result === 'LOSS');
    
    const totalPnL = completedTrades.reduce((sum, t) => sum + (t.pnl || 0), 0);
    const winRate = completedTrades.length > 0 ? (winningTrades.length / completedTrades.length) * 100 : 0;
    
    const avgWin = winningTrades.length > 0 ? winningTrades.reduce((sum, t) => sum + (t.pnl || 0), 0) / winningTrades.length : 0;
    const avgLoss = losingTrades.length > 0 ? Math.abs(losingTrades.reduce((sum, t) => sum + (t.pnl || 0), 0) / losingTrades.length) : 0;
    
    const profitFactor = avgLoss > 0 ? (avgWin * winningTrades.length) / (avgLoss * losingTrades.length) : 0;
    const maxDrawdown = Math.min(...completedTrades.map(t => t.drawdown || 0), 0);
    
    const avgRiskReward = completedTrades.length > 0 ? 
      completedTrades.reduce((sum, t) => {
        const riskPoints = Math.abs(t.entry - t.stopLoss);
        const rewardPoints = Math.abs(t.takeProfit - t.entry);
        return sum + (riskPoints > 0 ? rewardPoints / riskPoints : 0);
      }, 0) / completedTrades.length : 0;

    setStats({
      totalTrades: tradeList.length,
      winningTrades: winningTrades.length,
      losingTrades: losingTrades.length,
      winRate,
      totalPnL,
      avgWin,
      avgLoss,
      profitFactor,
      maxDrawdown,
      avgRiskReward
    });
  };

  const saveTrades = (updatedTrades: Trade[]) => {
    setTrades(updatedTrades);
    localStorage.setItem('ict-trades', JSON.stringify(updatedTrades));
  };

  const addTrade = () => {
    const newTrade: Trade = {
      ...formData,
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
    };
    
    saveTrades([...trades, newTrade]);
    setFormData(initialTrade);
    setShowAddForm(false);
  };

  const updateTrade = () => {
    if (editingTrade) {
      const updatedTrades = trades.map(t => 
        t.id === editingTrade.id ? { ...formData, id: editingTrade.id, timestamp: editingTrade.timestamp } : t
      );
      saveTrades(updatedTrades);
      setEditingTrade(null);
      setFormData(initialTrade);
    }
  };

  const deleteTrade = (id: string) => {
    if (window.confirm('Are you sure you want to delete this trade?')) {
      saveTrades(trades.filter(t => t.id !== id));
    }
  };

  const editTrade = (trade: Trade) => {
    setEditingTrade(trade);
    setFormData(trade);
    setShowAddForm(true);
  };

  const exportTrades = () => {
    const csv = [
      'Timestamp,Symbol,Direction,Entry,Exit,StopLoss,TakeProfit,LotSize,PnL,SignalType,Session,Result,Confidence,Notes',
      ...trades.map(t => 
        `${t.timestamp},${t.symbol},${t.direction},${t.entry},${t.exit || ''},${t.stopLoss},${t.takeProfit},${t.lotSize},${t.pnl || ''},${t.signalType},${t.session},${t.result},${t.confidence},"${t.notes || ''}"`
      )
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `trades_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const importTrades = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target?.result as string);
          saveTrades([...trades, ...data]);
        } catch (error) {
          alert('Invalid file format. Please upload a valid JSON file.');
        }
      };
      reader.readAsText(file);
    }
  };

  const filteredTrades = trades.filter(trade => {
    const matchesSearch = trade.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         trade.signalType.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         trade.notes?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSymbol = !filterSymbol || trade.symbol === filterSymbol;
    const matchesResult = !filterResult || trade.result === filterResult;
    const matchesDate = !filterDate || trade.timestamp.startsWith(filterDate);
    
    return matchesSearch && matchesSymbol && matchesResult && matchesDate;
  });

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <div className="bg-gray-800 border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <FileText className="w-8 h-8 text-green-500" />
              <div>
                <h1 className="text-2xl font-bold">Trade Logger</h1>
                <p className="text-sm text-gray-400">ICT Trading Performance Tracker</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setShowAddForm(true)}
                className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add Trade</span>
              </button>
              <button
                onClick={exportTrades}
                className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded flex items-center space-x-2"
              >
                <Download className="w-4 h-4" />
                <span>Export</span>
              </button>
              <label className="bg-gray-600 hover:bg-gray-700 px-4 py-2 rounded flex items-center space-x-2 cursor-pointer">
                <Upload className="w-4 h-4" />
                <span>Import</span>
                <input
                  type="file"
                  accept=".json"
                  onChange={importTrades}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Stats Dashboard */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-6">
            <div className="bg-gray-800 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-blue-400">{stats.totalTrades}</div>
              <div className="text-sm text-gray-400">Total Trades</div>
            </div>
            <div className="bg-gray-800 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-green-400">{stats.winRate.toFixed(1)}%</div>
              <div className="text-sm text-gray-400">Win Rate</div>
            </div>
            <div className="bg-gray-800 rounded-lg p-4 text-center">
              <div className={`text-2xl font-bold ${stats.totalPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                ${stats.totalPnL.toFixed(2)}
              </div>
              <div className="text-sm text-gray-400">Total P&L</div>
            </div>
            <div className="bg-gray-800 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-purple-400">{stats.profitFactor.toFixed(2)}</div>
              <div className="text-sm text-gray-400">Profit Factor</div>
            </div>
            <div className="bg-gray-800 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-yellow-400">{stats.avgRiskReward.toFixed(2)}</div>
              <div className="text-sm text-gray-400">Avg R:R</div>
            </div>
            <div className="bg-gray-800 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-red-400">{stats.maxDrawdown.toFixed(2)}%</div>
              <div className="text-sm text-gray-400">Max DD</div>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="bg-gray-800 rounded-lg p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="relative">
              <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search trades..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <select
              value={filterSymbol}
              onChange={(e) => setFilterSymbol(e.target.value)}
              className="px-4 py-2 bg-gray-700 border border-gray-600 rounded focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Symbols</option>
              {symbols.map(symbol => (
                <option key={symbol} value={symbol}>{symbol}</option>
              ))}
            </select>

            <select
              value={filterResult}
              onChange={(e) => setFilterResult(e.target.value)}
              className="px-4 py-2 bg-gray-700 border border-gray-600 rounded focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Results</option>
              <option value="WIN">Wins</option>
              <option value="LOSS">Losses</option>
              <option value="BREAKEVEN">Breakeven</option>
              <option value="ACTIVE">Active</option>
            </select>

            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="px-4 py-2 bg-gray-700 border border-gray-600 rounded focus:ring-2 focus:ring-blue-500"
            />

            <button
              onClick={() => {
                setSearchTerm('');
                setFilterSymbol('');
                setFilterResult('');
                setFilterDate('');
              }}
              className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded flex items-center justify-center"
            >
              <Filter className="w-4 h-4 mr-2" />
              Clear
            </button>
          </div>
        </div>

        {/* Trades Table */}
        <div className="bg-gray-800 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-700">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-300">Date</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-300">Symbol</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-300">Direction</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-300">Entry</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-300">Exit</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-300">P&L</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-300">Signal</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-300">Result</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-300">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {filteredTrades.map((trade) => (
                  <tr key={trade.id} className="hover:bg-gray-700">
                    <td className="px-4 py-3 text-sm">
                      {new Date(trade.timestamp).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-sm font-medium">{trade.symbol}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className={`flex items-center ${trade.direction === 'BUY' ? 'text-green-400' : 'text-red-400'}`}>
                        {trade.direction === 'BUY' ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
                        {trade.direction}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm">{trade.entry}</td>
                    <td className="px-4 py-3 text-sm">{trade.exit || '-'}</td>
                    <td className={`px-4 py-3 text-sm font-medium ${
                      !trade.pnl ? 'text-gray-400' : trade.pnl >= 0 ? 'text-green-400' : 'text-red-400'
                    }`}>
                      {trade.pnl ? `$${trade.pnl.toFixed(2)}` : '-'}
                    </td>
                    <td className="px-4 py-3 text-sm">{trade.signalType}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        trade.result === 'WIN' ? 'bg-green-900 text-green-300' :
                        trade.result === 'LOSS' ? 'bg-red-900 text-red-300' :
                        trade.result === 'BREAKEVEN' ? 'bg-yellow-900 text-yellow-300' :
                        'bg-gray-700 text-gray-300'
                      }`}>
                        {trade.result}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => editTrade(trade)}
                          className="text-blue-400 hover:text-blue-300"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteTrade(trade.id)}
                          className="text-red-400 hover:text-red-300"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {filteredTrades.length === 0 && (
            <div className="text-center py-12">
              <BarChart3 className="w-12 h-12 text-gray-500 mx-auto mb-4" />
              <p className="text-gray-400">No trades found</p>
              <p className="text-sm text-gray-500 mt-1">Add your first trade or adjust the filters</p>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Trade Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">
                {editingTrade ? 'Edit Trade' : 'Add New Trade'}
              </h2>
              <button
                onClick={() => {
                  setShowAddForm(false);
                  setEditingTrade(null);
                  setFormData(initialTrade);
                }}
                className="text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Symbol</label>
                <select
                  value={formData.symbol}
                  onChange={(e) => setFormData({ ...formData, symbol: e.target.value })}
                  className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2"
                >
                  {symbols.map(symbol => (
                    <option key={symbol} value={symbol}>{symbol}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Direction</label>
                <select
                  value={formData.direction}
                  onChange={(e) => setFormData({ ...formData, direction: e.target.value as 'BUY' | 'SELL' })}
                  className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2"
                >
                  <option value="BUY">BUY</option>
                  <option value="SELL">SELL</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Entry Price</label>
                <input
                  type="number"
                  step="0.00001"
                  value={formData.entry}
                  onChange={(e) => setFormData({ ...formData, entry: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Exit Price</label>
                <input
                  type="number"
                  step="0.00001"
                  value={formData.exit || ''}
                  onChange={(e) => setFormData({ ...formData, exit: parseFloat(e.target.value) || undefined })}
                  className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Stop Loss</label>
                <input
                  type="number"
                  step="0.00001"
                  value={formData.stopLoss}
                  onChange={(e) => setFormData({ ...formData, stopLoss: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Take Profit</label>
                <input
                  type="number"
                  step="0.00001"
                  value={formData.takeProfit}
                  onChange={(e) => setFormData({ ...formData, takeProfit: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Lot Size</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.lotSize}
                  onChange={(e) => setFormData({ ...formData, lotSize: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">P&L ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.pnl || ''}
                  onChange={(e) => setFormData({ ...formData, pnl: parseFloat(e.target.value) || undefined })}
                  className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Signal Type</label>
                <select
                  value={formData.signalType}
                  onChange={(e) => setFormData({ ...formData, signalType: e.target.value })}
                  className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2"
                >
                  {signalTypes.map(signal => (
                    <option key={signal} value={signal}>{signal}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Session</label>
                <select
                  value={formData.session}
                  onChange={(e) => setFormData({ ...formData, session: e.target.value })}
                  className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2"
                >
                  {sessions.map(session => (
                    <option key={session} value={session}>{session}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Result</label>
                <select
                  value={formData.result}
                  onChange={(e) => setFormData({ ...formData, result: e.target.value as Trade['result'] })}
                  className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2"
                >
                  <option value="ACTIVE">Active</option>
                  <option value="WIN">Win</option>
                  <option value="LOSS">Loss</option>
                  <option value="BREAKEVEN">Breakeven</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Confidence (%)</label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={formData.confidence}
                  onChange={(e) => setFormData({ ...formData, confidence: parseInt(e.target.value) })}
                  className="w-full"
                />
                <div className="text-center text-sm text-gray-400 mt-1">{formData.confidence}%</div>
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium mb-2">Notes</label>
              <textarea
                value={formData.notes || ''}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Trade analysis, market conditions, lessons learned..."
                rows={3}
                className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2"
              />
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowAddForm(false);
                  setEditingTrade(null);
                  setFormData(initialTrade);
                }}
                className="px-4 py-2 text-gray-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={editingTrade ? updateTrade : addTrade}
                className="px-6 py-2 bg-green-600 hover:bg-green-700 rounded font-medium"
              >
                {editingTrade ? 'Update Trade' : 'Add Trade'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TradeLogger;