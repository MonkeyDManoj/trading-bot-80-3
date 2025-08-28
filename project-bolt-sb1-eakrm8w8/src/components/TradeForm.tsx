import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Trade } from '../types/trade';
import { calculateTradePnL, determineTradeResult } from '../utils/calculations';

interface TradeFormProps {
  onAddTrade: (trade: Trade) => void;
  editingTrade?: Trade | null;
  onUpdateTrade?: (trade: Trade) => void;
  onCancelEdit?: () => void;
}

const TradeForm: React.FC<TradeFormProps> = ({ 
  onAddTrade, 
  editingTrade, 
  onUpdateTrade, 
  onCancelEdit 
}) => {
  const [formData, setFormData] = useState<Partial<Trade>>(() => 
    editingTrade || {
      symbol: '',
      direction: 'long',
      entry: 0,
      exit: null,
      stopLoss: 0,
      takeProfit: 0,
      lotSize: 0.1,
      signalType: '',
      session: 'london',
      signalConfidence: 3,
      drawdown: null,
      tags: [],
      notes: '',
    }
  );
  const [tagInput, setTagInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const pnl = formData.exit ? calculateTradePnL(formData) : null;
    const result = pnl !== null ? determineTradeResult(pnl) : 'open';
    
    const trade: Trade = {
      id: editingTrade?.id || Date.now().toString(),
      timestamp: editingTrade?.timestamp || new Date().toISOString(),
      symbol: formData.symbol!,
      direction: formData.direction!,
      entry: formData.entry!,
      exit: formData.exit,
      stopLoss: formData.stopLoss!,
      takeProfit: formData.takeProfit!,
      lotSize: formData.lotSize!,
      pnl,
      signalType: formData.signalType!,
      session: formData.session!,
      result,
      signalConfidence: formData.signalConfidence!,
      drawdown: formData.drawdown,
      tags: formData.tags!,
      notes: formData.notes,
    };

    if (editingTrade && onUpdateTrade) {
      onUpdateTrade(trade);
    } else {
      onAddTrade(trade);
    }

    // Reset form if not editing
    if (!editingTrade) {
      setFormData({
        symbol: '',
        direction: 'long',
        entry: 0,
        exit: null,
        stopLoss: 0,
        takeProfit: 0,
        lotSize: 0.1,
        signalType: '',
        session: 'london',
        signalConfidence: 3,
        drawdown: null,
        tags: [],
        notes: '',
      });
    }
  };

  const addTag = () => {
    if (tagInput.trim() && !formData.tags?.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...(prev.tags || []), tagInput.trim()]
      }));
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags?.filter(tag => tag !== tagToRemove) || []
    }));
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-800">
          {editingTrade ? 'Edit Trade' : 'Add New Trade'}
        </h2>
        {editingTrade && onCancelEdit && (
          <button
            onClick={onCancelEdit}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Symbol</label>
          <input
            type="text"
            value={formData.symbol}
            onChange={(e) => setFormData(prev => ({ ...prev, symbol: e.target.value.toUpperCase() }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            placeholder="EURUSD"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Direction</label>
          <select
            value={formData.direction}
            onChange={(e) => setFormData(prev => ({ ...prev, direction: e.target.value as 'long' | 'short' }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          >
            <option value="long">Long</option>
            <option value="short">Short</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Entry Price</label>
          <input
            type="number"
            step="0.00001"
            value={formData.entry}
            onChange={(e) => setFormData(prev => ({ ...prev, entry: parseFloat(e.target.value) }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Exit Price</label>
          <input
            type="number"
            step="0.00001"
            value={formData.exit || ''}
            onChange={(e) => setFormData(prev => ({ ...prev, exit: e.target.value ? parseFloat(e.target.value) : null }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            placeholder="Leave empty for open trades"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Stop Loss</label>
          <input
            type="number"
            step="0.00001"
            value={formData.stopLoss}
            onChange={(e) => setFormData(prev => ({ ...prev, stopLoss: parseFloat(e.target.value) }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Take Profit</label>
          <input
            type="number"
            step="0.00001"
            value={formData.takeProfit}
            onChange={(e) => setFormData(prev => ({ ...prev, takeProfit: parseFloat(e.target.value) }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Lot Size</label>
          <input
            type="number"
            step="0.01"
            value={formData.lotSize}
            onChange={(e) => setFormData(prev => ({ ...prev, lotSize: parseFloat(e.target.value) }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Signal Type</label>
          <input
            type="text"
            value={formData.signalType}
            onChange={(e) => setFormData(prev => ({ ...prev, signalType: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            placeholder="e.g., Order Block, Fair Value Gap"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Session</label>
          <select
            value={formData.session}
            onChange={(e) => setFormData(prev => ({ ...prev, session: e.target.value as Trade['session'] }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          >
            <option value="london">London</option>
            <option value="new-york">New York</option>
            <option value="asian">Asian</option>
            <option value="sydney">Sydney</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Signal Confidence</label>
          <select
            value={formData.signalConfidence}
            onChange={(e) => setFormData(prev => ({ ...prev, signalConfidence: parseInt(e.target.value) as Trade['signalConfidence'] }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          >
            <option value={1}>1 - Very Low</option>
            <option value={2}>2 - Low</option>
            <option value={3}>3 - Medium</option>
            <option value={4}>4 - High</option>
            <option value={5}>5 - Very High</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Max Drawdown</label>
          <input
            type="number"
            step="0.01"
            value={formData.drawdown || ''}
            onChange={(e) => setFormData(prev => ({ ...prev, drawdown: e.target.value ? parseFloat(e.target.value) : null }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            placeholder="Optional"
          />
        </div>

        <div className="lg:col-span-3">
          <label className="block text-sm font-medium text-gray-700 mb-1">Tags</label>
          <div className="flex flex-wrap gap-2 mb-2">
            {formData.tags?.map((tag, index) => (
              <span
                key={index}
                className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  className="ml-2 text-blue-600 hover:text-blue-800"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              placeholder="Add a tag"
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
            />
            <button
              type="button"
              onClick={addTag}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Add
            </button>
          </div>
        </div>

        <div className="lg:col-span-3">
          <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            rows={3}
            placeholder="Trade notes and observations..."
          />
        </div>

        <div className="lg:col-span-3">
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 px-6 rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200 flex items-center justify-center gap-2 font-medium"
          >
            <Plus className="w-5 h-5" />
            {editingTrade ? 'Update Trade' : 'Add Trade'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default TradeForm;