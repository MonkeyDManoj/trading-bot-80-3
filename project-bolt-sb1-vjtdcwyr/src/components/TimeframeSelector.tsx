import React from 'react';
import { Clock } from 'lucide-react';
import { Timeframe } from '../types/market';

interface TimeframeSelectorProps {
  selectedTimeframe: Timeframe;
  onTimeframeSelect: (timeframe: Timeframe) => void;
}

export const TimeframeSelector: React.FC<TimeframeSelectorProps> = ({
  selectedTimeframe,
  onTimeframeSelect
}) => {
  const timeframes: { key: Timeframe; label: string; description: string }[] = [
    { key: '1m', label: '1M', description: '1 Minute' },
    { key: '5m', label: '5M', description: '5 Minutes' },
    { key: '15m', label: '15M', description: '15 Minutes' },
    { key: '30m', label: '30M', description: '30 Minutes' },
    { key: '1h', label: '1H', description: '1 Hour' },
    { key: '4h', label: '4H', description: '4 Hours' },
    { key: '1d', label: '1D', description: '1 Day' }
  ];

  return (
    <div className="bg-gray-800 rounded-lg p-4">
      <div className="flex items-center space-x-2 mb-4">
        <Clock className="w-4 h-4 text-gray-300" />
        <h3 className="text-sm font-medium text-gray-300">Timeframe</h3>
      </div>
      
      <div className="grid grid-cols-2 gap-2">
        {timeframes.map(timeframe => (
          <button
            key={timeframe.key}
            onClick={() => onTimeframeSelect(timeframe.key)}
            className={`p-3 rounded-lg text-center transition-all duration-200 ${
              selectedTimeframe === timeframe.key
                ? 'bg-blue-600 text-white shadow-lg scale-105'
                : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
            }`}
          >
            <div className="font-bold text-sm">{timeframe.label}</div>
            <div className="text-xs opacity-75 mt-1">{timeframe.description}</div>
          </button>
        ))}
      </div>

      <div className="mt-4 p-3 bg-gray-700 rounded-lg">
        <div className="text-xs text-gray-300">
          <div className="font-medium mb-1">Selected: {selectedTimeframe}</div>
          <div className="text-gray-400">
            {timeframes.find(tf => tf.key === selectedTimeframe)?.description}
          </div>
        </div>
      </div>
    </div>
  );
};