import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { MarketData } from '../types/market';

interface PriceDisplayProps {
  data: MarketData[];
  symbol: string;
}

export const PriceDisplay: React.FC<PriceDisplayProps> = ({ data, symbol }) => {
  const [previousClose, setPreviousClose] = useState<number>(0);
  const [priceDirection, setPriceDirection] = useState<'up' | 'down' | 'neutral'>('neutral');

  const latestData = data[data.length - 1];

  useEffect(() => {
    if (latestData && previousClose !== 0) {
      if (latestData.close > previousClose) {
        setPriceDirection('up');
      } else if (latestData.close < previousClose) {
        setPriceDirection('down');
      } else {
        setPriceDirection('neutral');
      }
    }
    if (latestData) {
      setPreviousClose(latestData.close);
    }
  }, [latestData?.close]);

  if (!latestData) {
    return (
      <div className="bg-gray-800 rounded-lg p-6">
        <div className="text-center text-gray-400">
          <Minus className="w-8 h-8 mx-auto mb-2" />
          <p>No price data available</p>
        </div>
      </div>
    );
  }

  const change = data.length > 1 ? latestData.close - data[data.length - 2].close : 0;
  const changePercent = data.length > 1 ? (change / data[data.length - 2].close) * 100 : 0;

  const getTrendIcon = () => {
    switch (priceDirection) {
      case 'up': return <TrendingUp className="w-5 h-5 text-green-500" />;
      case 'down': return <TrendingDown className="w-5 h-5 text-red-500" />;
      default: return <Minus className="w-5 h-5 text-gray-500" />;
    }
  };

  const getPriceColor = () => {
    switch (priceDirection) {
      case 'up': return 'text-green-400';
      case 'down': return 'text-red-400';
      default: return 'text-white';
    }
  };

  const formatPrice = (price: number): string => {
    if (symbol.includes('JPY')) {
      return price.toFixed(3);
    } else if (symbol.includes('USD') && !symbol.includes('JPY')) {
      return price.toFixed(5);
    } else {
      return price.toFixed(2);
    }
  };

  return (
    <div className="bg-gray-800 rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-white">{symbol}</h2>
        {getTrendIcon()}
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Current Price */}
        <div className="space-y-4">
          <div>
            <div className="text-sm text-gray-400 mb-1">Current Price</div>
            <div className={`text-3xl font-mono font-bold transition-colors duration-300 ${getPriceColor()}`}>
              {formatPrice(latestData.close)}
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <div className={`text-sm font-medium ${change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {change >= 0 ? '+' : ''}{formatPrice(change)}
            </div>
            <div className={`text-sm ${change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              ({change >= 0 ? '+' : ''}{changePercent.toFixed(2)}%)
            </div>
          </div>
        </div>

        {/* Bid/Ask */}
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-sm text-gray-400 mb-1">Bid</div>
              <div className="text-xl font-mono font-medium text-red-400">
                {formatPrice(latestData.bid)}
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-400 mb-1">Ask</div>
              <div className="text-xl font-mono font-medium text-green-400">
                {formatPrice(latestData.ask)}
              </div>
            </div>
          </div>

          <div>
            <div className="text-sm text-gray-400 mb-1">Spread</div>
            <div className="text-lg font-mono text-white">
              {formatPrice(latestData.spread)}
            </div>
          </div>
        </div>
      </div>

      {/* Additional Info */}
      <div className="mt-6 pt-4 border-t border-gray-700">
        <div className="grid grid-cols-4 gap-4 text-sm">
          <div>
            <div className="text-gray-400">Open</div>
            <div className="font-mono text-white">{formatPrice(latestData.open)}</div>
          </div>
          <div>
            <div className="text-gray-400">High</div>
            <div className="font-mono text-green-400">{formatPrice(latestData.high)}</div>
          </div>
          <div>
            <div className="text-gray-400">Low</div>
            <div className="font-mono text-red-400">{formatPrice(latestData.low)}</div>
          </div>
          <div>
            <div className="text-gray-400">Volume</div>
            <div className="font-mono text-white">{latestData.volume.toLocaleString()}</div>
          </div>
        </div>
      </div>

      {/* Last Update */}
      <div className="mt-4 text-xs text-gray-500">
        Last updated: {new Date(latestData.timestamp).toLocaleString()}
      </div>
    </div>
  );
};