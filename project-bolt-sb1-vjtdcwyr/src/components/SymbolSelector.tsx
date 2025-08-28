import React, { useState } from 'react';
import { Search, TrendingUp, Globe, Coins } from 'lucide-react';
import { Symbol } from '../types/market';

interface SymbolSelectorProps {
  symbols: Symbol[];
  selectedSymbol: string;
  onSymbolSelect: (symbol: string) => void;
}

export const SymbolSelector: React.FC<SymbolSelectorProps> = ({
  symbols,
  selectedSymbol,
  onSymbolSelect
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const filteredSymbols = symbols.filter(symbol => {
    const matchesSearch = symbol.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         symbol.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || symbol.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'forex': return <Globe className="w-4 h-4" />;
      case 'indices': return <TrendingUp className="w-4 h-4" />;
      case 'commodities': return <Coins className="w-4 h-4" />;
      default: return null;
    }
  };

  const categories = [
    { key: 'all', label: 'All Markets' },
    { key: 'forex', label: 'Forex' },
    { key: 'indices', label: 'Indices' },
    { key: 'commodities', label: 'Commodities' }
  ];

  return (
    <div className="bg-gray-800 rounded-lg p-4">
      <h3 className="text-sm font-medium text-gray-300 mb-4">Market Symbols</h3>
      
      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
        <input
          type="text"
          placeholder="Search symbols..."
          className="w-full bg-gray-700 text-white pl-10 pr-4 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2 mb-4">
        {categories.map(category => (
          <button
            key={category.key}
            onClick={() => setSelectedCategory(category.key)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors duration-200 ${
              selectedCategory === category.key
                ? 'bg-blue-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            {category.label}
          </button>
        ))}
      </div>

      {/* Symbol List */}
      <div className="space-y-1 max-h-96 overflow-y-auto">
        {filteredSymbols.map(symbol => (
          <button
            key={symbol.code}
            onClick={() => onSymbolSelect(symbol.code)}
            className={`w-full p-3 rounded-lg text-left transition-colors duration-200 ${
              selectedSymbol === symbol.code
                ? 'bg-blue-600 text-white'
                : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                {getCategoryIcon(symbol.category)}
                <span className="font-medium text-sm">{symbol.code}</span>
              </div>
              <span className="text-xs text-gray-400">{symbol.digits} digits</span>
            </div>
            <div className="text-xs mt-1 opacity-75">
              {symbol.name}
            </div>
          </button>
        ))}
      </div>

      {filteredSymbols.length === 0 && (
        <div className="text-center text-gray-400 py-8">
          <Search className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">No symbols found</p>
        </div>
      )}
    </div>
  );
};