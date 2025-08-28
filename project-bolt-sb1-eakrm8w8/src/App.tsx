import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp } from 'lucide-react';
import TradeForm from './components/TradeForm';
import TradeHistory from './components/TradeHistory';
import StatsCards from './components/StatsCards';
import ImportExport from './components/ImportExport';
import { Trade, TradeFilters } from './types/trade';
import { loadTrades, saveTrades } from './utils/storage';
import { calculateTradeStats } from './utils/calculations';

function App() {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [editingTrade, setEditingTrade] = useState<Trade | null>(null);
  const [filters, setFilters] = useState<TradeFilters>({
    symbol: '',
    dateFrom: '',
    dateTo: '',
    result: '',
    session: '',
    signalType: '',
    tags: [],
  });

  useEffect(() => {
    const savedTrades = loadTrades();
    setTrades(savedTrades);
  }, []);

  useEffect(() => {
    saveTrades(trades);
  }, [trades]);

  const handleAddTrade = (trade: Trade) => {
    setTrades(prev => [...prev, trade]);
  };

  const handleUpdateTrade = (updatedTrade: Trade) => {
    setTrades(prev => prev.map(trade => 
      trade.id === updatedTrade.id ? updatedTrade : trade
    ));
    setEditingTrade(null);
  };

  const handleDeleteTrade = (id: string) => {
    if (window.confirm('Are you sure you want to delete this trade?')) {
      setTrades(prev => prev.filter(trade => trade.id !== id));
    }
  };

  const handleImportTrades = (importedTrades: Trade[]) => {
    const existingIds = new Set(trades.map(trade => trade.id));
    const newTrades = importedTrades.filter(trade => !existingIds.has(trade.id));
    
    if (newTrades.length > 0) {
      setTrades(prev => [...prev, ...newTrades]);
      alert(`Successfully imported ${newTrades.length} new trades.`);
    } else {
      alert('No new trades to import. All trades already exist.');
    }
  };

  const stats = calculateTradeStats(trades);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg">
              <BarChart3 className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
              Trading Journal
            </h1>
          </div>
          <p className="text-gray-600 text-lg">
            Professional trade logging and performance analysis system
          </p>
        </div>

        {/* Stats Overview */}
        <StatsCards stats={stats} />

        {/* Import/Export */}
        <ImportExport 
          trades={trades} 
          onImportTrades={handleImportTrades} 
        />

        {/* Trade Form */}
        <TradeForm
          onAddTrade={handleAddTrade}
          editingTrade={editingTrade}
          onUpdateTrade={handleUpdateTrade}
          onCancelEdit={() => setEditingTrade(null)}
        />

        {/* Trade History */}
        <TradeHistory
          trades={trades}
          onEditTrade={setEditingTrade}
          onDeleteTrade={handleDeleteTrade}
          filters={filters}
          onFiltersChange={setFilters}
        />

        {/* Footer */}
        <div className="text-center mt-12 pt-8 border-t border-gray-200">
          <div className="flex items-center justify-center gap-2 text-gray-500 text-sm">
            <TrendingUp className="w-4 h-4" />
            <span>Professional Trading Journal - Track, Analyze, Improve</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;