import React, { useState } from 'react';
import { Edit2, Trash2, ArrowUpDown, Filter } from 'lucide-react';
import { Trade, TradeFilters } from '../types/trade';

interface TradeHistoryProps {
  trades: Trade[];
  onEditTrade: (trade: Trade) => void;
  onDeleteTrade: (id: string) => void;
  filters: TradeFilters;
  onFiltersChange: (filters: TradeFilters) => void;
}

type SortField = keyof Trade;
type SortOrder = 'asc' | 'desc';

const TradeHistory: React.FC<TradeHistoryProps> = ({
  trades,
  onEditTrade,
  onDeleteTrade,
  filters,
  onFiltersChange,
}) => {
  const [sortField, setSortField] = useState<SortField>('timestamp');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [showFilters, setShowFilters] = useState(false);

  const handleSort = (field: SortField) => {
    if (field === sortField) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const filteredTrades = trades.filter(trade => {
    if (filters.symbol && !trade.symbol.toLowerCase().includes(filters.symbol.toLowerCase())) {
      return false;
    }
    if (filters.result && filters.result !== 'all' && trade.result !== filters.result) {
      return false;
    }
    if (filters.session && filters.session !== 'all' && trade.session !== filters.session) {
      return false;
    }
    if (filters.signalType && !trade.signalType.toLowerCase().includes(filters.signalType.toLowerCase())) {
      return false;
    }
    if (filters.dateFrom && trade.timestamp < filters.dateFrom) {
      return false;
    }
    if (filters.dateTo && trade.timestamp > filters.dateTo + 'T23:59:59') {
      return false;
    }
    if (filters.tags.length > 0 && !filters.tags.some(tag => trade.tags.includes(tag))) {
      return false;
    }
    return true;
  });

  const sortedTrades = filteredTrades.sort((a, b) => {
    let aValue = a[sortField];
    let bValue = b[sortField];

    if (aValue === null) aValue = '';
    if (bValue === null) bValue = '';

    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return sortOrder === 'asc' 
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    }

    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return sortOrder === 'asc' ? aValue - bValue : bValue - aValue;
    }

    return 0;
  });

  const getResultColor = (result: Trade['result']) => {
    switch (result) {
      case 'win': return 'text-green-600 bg-green-50';
      case 'loss': return 'text-red-600 bg-red-50';
      case 'breakeven': return 'text-yellow-600 bg-yellow-50';
      default: return 'text-blue-600 bg-blue-50';
    }
  };

  const formatCurrency = (value: number | null) => {
    if (value === null) return '-';
    return value >= 0 ? `+$${value.toFixed(2)}` : `-$${Math.abs(value).toFixed(2)}`;
  };

  const SortButton: React.FC<{ field: SortField; children: React.ReactNode }> = ({ field, children }) => (
    <button
      onClick={() => handleSort(field)}
      className="flex items-center gap-1 text-left hover:text-blue-600 transition-colors"
    >
      {children}
      <ArrowUpDown className="w-4 h-4 opacity-50" />
    </button>
  );

  return (
    <div className="bg-white rounded-xl shadow-lg">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-800">Trade History</h2>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <Filter className="w-4 h-4" />
            Filters
          </button>
        </div>

        {showFilters && (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 p-4 bg-gray-50 rounded-lg">
            <input
              type="text"
              placeholder="Symbol"
              value={filters.symbol}
              onChange={(e) => onFiltersChange({ ...filters, symbol: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            
            <select
              value={filters.result}
              onChange={(e) => onFiltersChange({ ...filters, result: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Results</option>
              <option value="win">Win</option>
              <option value="loss">Loss</option>
              <option value="breakeven">Breakeven</option>
              <option value="open">Open</option>
            </select>

            <select
              value={filters.session}
              onChange={(e) => onFiltersChange({ ...filters, session: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Sessions</option>
              <option value="london">London</option>
              <option value="new-york">New York</option>
              <option value="asian">Asian</option>
              <option value="sydney">Sydney</option>
            </select>

            <input
              type="date"
              value={filters.dateFrom}
              onChange={(e) => onFiltersChange({ ...filters, dateFrom: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />

            <input
              type="date"
              value={filters.dateTo}
              onChange={(e) => onFiltersChange({ ...filters, dateTo: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left p-4 font-medium text-gray-700">
                <SortButton field="timestamp">Date</SortButton>
              </th>
              <th className="text-left p-4 font-medium text-gray-700">
                <SortButton field="symbol">Symbol</SortButton>
              </th>
              <th className="text-left p-4 font-medium text-gray-700">
                <SortButton field="direction">Direction</SortButton>
              </th>
              <th className="text-left p-4 font-medium text-gray-700">
                <SortButton field="entry">Entry</SortButton>
              </th>
              <th className="text-left p-4 font-medium text-gray-700">
                <SortButton field="exit">Exit</SortButton>
              </th>
              <th className="text-left p-4 font-medium text-gray-700">
                <SortButton field="lotSize">Lots</SortButton>
              </th>
              <th className="text-left p-4 font-medium text-gray-700">
                <SortButton field="pnl">P&L</SortButton>
              </th>
              <th className="text-left p-4 font-medium text-gray-700">
                <SortButton field="result">Result</SortButton>
              </th>
              <th className="text-left p-4 font-medium text-gray-700">
                <SortButton field="session">Session</SortButton>
              </th>
              <th className="text-left p-4 font-medium text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sortedTrades.map((trade) => (
              <tr key={trade.id} className="border-t border-gray-200 hover:bg-gray-50 transition-colors">
                <td className="p-4 text-sm text-gray-600">
                  {new Date(trade.timestamp).toLocaleDateString()}
                </td>
                <td className="p-4 font-medium">{trade.symbol}</td>
                <td className="p-4">
                  <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                    trade.direction === 'long' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {trade.direction.toUpperCase()}
                  </span>
                </td>
                <td className="p-4 text-sm">{trade.entry.toFixed(5)}</td>
                <td className="p-4 text-sm">{trade.exit?.toFixed(5) || '-'}</td>
                <td className="p-4 text-sm">{trade.lotSize}</td>
                <td className="p-4 text-sm font-medium">
                  <span className={trade.pnl && trade.pnl >= 0 ? 'text-green-600' : 'text-red-600'}>
                    {formatCurrency(trade.pnl)}
                  </span>
                </td>
                <td className="p-4">
                  <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${getResultColor(trade.result)}`}>
                    {trade.result.toUpperCase()}
                  </span>
                </td>
                <td className="p-4 text-sm capitalize">{trade.session}</td>
                <td className="p-4">
                  <div className="flex gap-2">
                    <button
                      onClick={() => onEditTrade(trade)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Edit trade"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDeleteTrade(trade.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete trade"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {sortedTrades.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            No trades found matching your filters.
          </div>
        )}
      </div>
    </div>
  );
};

export default TradeHistory;