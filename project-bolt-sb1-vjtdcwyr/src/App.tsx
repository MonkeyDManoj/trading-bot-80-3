import React, { useState, useEffect } from 'react';
import { MarketDataService } from './services/MarketDataService';
import { ConnectionStatus } from './components/ConnectionStatus';
import { SymbolSelector } from './components/SymbolSelector';
import { TimeframeSelector } from './components/TimeframeSelector';
import { PriceDisplay } from './components/PriceDisplay';
import { DataExport } from './components/DataExport';
import { Settings } from './components/Settings';
import { MarketData, ConnectionStatus as Status, Timeframe } from './types/market';
import { BarChart3, TrendingUp } from 'lucide-react';

function App() {
  const [marketDataService] = useState(() => new MarketDataService());
  const [selectedSymbol, setSelectedSymbol] = useState('EURUSD');
  const [selectedTimeframe, setSelectedTimeframe] = useState<Timeframe>('1m');
  const [connectionStatus, setConnectionStatus] = useState<Status>({
    isConnected: false,
    lastUpdate: 0,
    reconnectAttempts: 0,
    dataSource: 'Mock'
  });
  const [liveData, setLiveData] = useState<MarketData[]>([]);
  const [lastTick, setLastTick] = useState<MarketData | null>(null);

  useEffect(() => {
    // Subscribe to connection status updates
    const unsubscribeStatus = marketDataService.subscribeToStatus(setConnectionStatus);

    // Subscribe to live data updates
    const unsubscribeData = marketDataService.subscribe((newTick: MarketData) => {
      if (newTick.symbol === selectedSymbol) {
        setLastTick(newTick);
      }
    });

    return () => {
      unsubscribeStatus();
      unsubscribeData();
    };
  }, [marketDataService, selectedSymbol]);

  useEffect(() => {
    // Load historical data when symbol or timeframe changes
    const historicalData = marketDataService.getHistoricalData(selectedSymbol, selectedTimeframe);
    setLiveData(historicalData);
  }, [selectedSymbol, selectedTimeframe, marketDataService]);

  useEffect(() => {
    // Update live data when new ticks arrive
    if (lastTick && lastTick.symbol === selectedSymbol) {
      setLiveData(prev => {
        const newData = [...prev];
        newData.push(lastTick);
        if (newData.length > 500) {
          newData.shift();
        }
        return newData;
      });
    }
  }, [lastTick, selectedSymbol]);

  const symbols = marketDataService.getSymbols();

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <div className="bg-gray-800 border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              <BarChart3 className="w-8 h-8 text-blue-500" />
              <TrendingUp className="w-6 h-6 text-green-500" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Market Data Service</h1>
              <p className="text-sm text-gray-400">Professional Forex & Indices Trading Platform</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-12 gap-6">
          {/* Left Sidebar */}
          <div className="col-span-12 lg:col-span-3 space-y-6">
            <ConnectionStatus status={connectionStatus} />
            <SymbolSelector
              symbols={symbols}
              selectedSymbol={selectedSymbol}
              onSymbolSelect={setSelectedSymbol}
            />
            <TimeframeSelector
              selectedTimeframe={selectedTimeframe}
              onTimeframeSelect={setSelectedTimeframe}
            />
          </div>

          {/* Main Display */}
          <div className="col-span-12 lg:col-span-6">
            <PriceDisplay data={liveData} symbol={selectedSymbol} />
          </div>

          {/* Right Sidebar */}
          <div className="col-span-12 lg:col-span-3 space-y-6">
            <DataExport
              marketDataService={marketDataService}
              selectedSymbol={selectedSymbol}
              selectedTimeframe={selectedTimeframe}
            />
            <Settings />
          </div>
        </div>

        {/* Stats Bar */}
        <div className="mt-8 bg-gray-800 rounded-lg p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-blue-400">{symbols.length}</div>
              <div className="text-sm text-gray-400">Available Symbols</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-400">{liveData.length.toLocaleString()}</div>
              <div className="text-sm text-gray-400">Historical Records</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-yellow-400">
                {connectionStatus.isConnected ? 'LIVE' : 'OFFLINE'}
              </div>
              <div className="text-sm text-gray-400">Connection Status</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-400">{connectionStatus.dataSource}</div>
              <div className="text-sm text-gray-400">Data Source</div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-gray-800 border-t border-gray-700 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="text-center text-sm text-gray-400">
            <p>Market Data Service v1.0 - Professional Trading Platform for ICT Strategies</p>
            <p className="mt-1">Real-time data, historical analysis, and comprehensive market coverage</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;