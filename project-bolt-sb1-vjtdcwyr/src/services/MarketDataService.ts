import { MarketData, ConnectionStatus, Symbol, Timeframe, HistoricalData } from '../types/market';

export class MarketDataService {
  private ws: WebSocket | null = null;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private dataBuffer: Map<string, HistoricalData> = new Map();
  private subscribers: Set<(data: MarketData) => void> = new Set();
  private statusSubscribers: Set<(status: ConnectionStatus) => void> = new Set();
  private connectionStatus: ConnectionStatus = {
    isConnected: false,
    lastUpdate: 0,
    reconnectAttempts: 0,
    dataSource: 'Mock'
  };

  private symbols: Symbol[] = [
    { code: 'EURUSD', name: 'Euro vs US Dollar', category: 'forex', digits: 5, tickSize: 0.00001, minSpread: 0.00008, maxSpread: 0.00015 },
    { code: 'GBPUSD', name: 'British Pound vs US Dollar', category: 'forex', digits: 5, tickSize: 0.00001, minSpread: 0.00010, maxSpread: 0.00020 },
    { code: 'USDJPY', name: 'US Dollar vs Japanese Yen', category: 'forex', digits: 3, tickSize: 0.001, minSpread: 0.008, maxSpread: 0.015 },
    { code: 'AUDUSD', name: 'Australian Dollar vs US Dollar', category: 'forex', digits: 5, tickSize: 0.00001, minSpread: 0.00012, maxSpread: 0.00025 },
    { code: 'US30', name: 'Dow Jones Industrial Average', category: 'indices', digits: 2, tickSize: 0.01, minSpread: 1.5, maxSpread: 4.0 },
    { code: 'NAS100', name: 'NASDAQ 100', category: 'indices', digits: 2, tickSize: 0.01, minSpread: 0.8, maxSpread: 2.5 },
    { code: 'SPX500', name: 'S&P 500', category: 'indices', digits: 2, tickSize: 0.01, minSpread: 0.4, maxSpread: 1.5 },
    { code: 'XAUUSD', name: 'Gold vs US Dollar', category: 'commodities', digits: 2, tickSize: 0.01, minSpread: 0.20, maxSpread: 0.50 }
  ];

  private mockPrices: Map<string, number> = new Map([
    ['EURUSD', 1.08450],
    ['GBPUSD', 1.27320],
    ['USDJPY', 149.85],
    ['AUDUSD', 0.66180],
    ['US30', 37825.45],
    ['NAS100', 16890.25],
    ['SPX500', 4785.30],
    ['XAUUSD', 2035.80]
  ]);

  constructor() {
    this.loadCachedData();
    this.startMockDataGeneration();
  }

  private loadCachedData(): void {
    try {
      const cached = localStorage.getItem('marketDataCache');
      if (cached) {
        const data = JSON.parse(cached);
        this.dataBuffer = new Map(data.buffer || []);
        this.mockPrices = new Map(data.prices || []);
      }
    } catch (error) {
      console.warn('Failed to load cached data:', error);
    }
  }

  private saveCachedData(): void {
    try {
      const data = {
        buffer: Array.from(this.dataBuffer.entries()),
        prices: Array.from(this.mockPrices.entries()),
        timestamp: Date.now()
      };
      localStorage.setItem('marketDataCache', JSON.stringify(data));
    } catch (error) {
      console.warn('Failed to save cached data:', error);
    }
  }

  private startMockDataGeneration(): void {
    this.connectionStatus = {
      ...this.connectionStatus,
      isConnected: true,
      lastUpdate: Date.now()
    };

    // Generate initial historical data
    this.symbols.forEach(symbol => {
      this.generateHistoricalData(symbol.code, '1m', 500);
    });

    // Start real-time updates
    setInterval(() => {
      this.symbols.forEach(symbol => {
        const newTick = this.generateTick(symbol);
        this.updateBuffer(newTick);
        this.subscribers.forEach(callback => callback(newTick));
      });

      this.connectionStatus.lastUpdate = Date.now();
      this.statusSubscribers.forEach(callback => callback(this.connectionStatus));
      this.saveCachedData();
    }, 1000);
  }

  private generateHistoricalData(symbol: string, timeframe: Timeframe, count: number): void {
    const data: MarketData[] = [];
    const timeframeMs = this.getTimeframeMs(timeframe);
    const currentTime = Date.now();
    let currentPrice = this.mockPrices.get(symbol) || 1.0;

    for (let i = count - 1; i >= 0; i--) {
      const timestamp = currentTime - (i * timeframeMs);
      const volatility = this.getVolatility(symbol);
      
      const change = (Math.random() - 0.5) * volatility;
      currentPrice += change;
      
      const spread = this.generateSpread(symbol);
      const open = currentPrice;
      const high = currentPrice + (Math.random() * volatility * 0.5);
      const low = currentPrice - (Math.random() * volatility * 0.5);
      const close = currentPrice + (Math.random() - 0.5) * volatility * 0.3;
      
      data.push({
        symbol,
        timestamp,
        open: Number(open.toFixed(this.getSymbolDigits(symbol))),
        high: Number(high.toFixed(this.getSymbolDigits(symbol))),
        low: Number(low.toFixed(this.getSymbolDigits(symbol))),
        close: Number(close.toFixed(this.getSymbolDigits(symbol))),
        volume: Math.floor(Math.random() * 1000) + 100,
        spread: Number(spread.toFixed(this.getSymbolDigits(symbol))),
        bid: Number((close - spread/2).toFixed(this.getSymbolDigits(symbol))),
        ask: Number((close + spread/2).toFixed(this.getSymbolDigits(symbol)))
      });

      currentPrice = close;
    }

    const key = `${symbol}_${timeframe}`;
    this.dataBuffer.set(key, {
      symbol,
      timeframe,
      data,
      lastUpdate: Date.now()
    });

    this.mockPrices.set(symbol, currentPrice);
  }

  private generateTick(symbol: Symbol): MarketData {
    const currentPrice = this.mockPrices.get(symbol.code) || 1.0;
    const volatility = this.getVolatility(symbol.code);
    const change = (Math.random() - 0.5) * volatility * 0.1;
    const newPrice = currentPrice + change;
    
    const spread = this.generateSpread(symbol.code);
    const timestamp = Date.now();

    this.mockPrices.set(symbol.code, newPrice);

    return {
      symbol: symbol.code,
      timestamp,
      open: Number(newPrice.toFixed(symbol.digits)),
      high: Number(newPrice.toFixed(symbol.digits)),
      low: Number(newPrice.toFixed(symbol.digits)),
      close: Number(newPrice.toFixed(symbol.digits)),
      volume: Math.floor(Math.random() * 100) + 10,
      spread: Number(spread.toFixed(symbol.digits)),
      bid: Number((newPrice - spread/2).toFixed(symbol.digits)),
      ask: Number((newPrice + spread/2).toFixed(symbol.digits))
    };
  }

  private updateBuffer(tick: MarketData): void {
    const key = `${tick.symbol}_1m`;
    const buffer = this.dataBuffer.get(key);
    
    if (buffer) {
      buffer.data.push(tick);
      if (buffer.data.length > 500) {
        buffer.data.shift();
      }
      buffer.lastUpdate = Date.now();
    }
  }

  private getVolatility(symbol: string): number {
    const volatilities: Record<string, number> = {
      'EURUSD': 0.0005,
      'GBPUSD': 0.0008,
      'USDJPY': 0.05,
      'AUDUSD': 0.0006,
      'US30': 15.0,
      'NAS100': 8.0,
      'SPX500': 3.0,
      'XAUUSD': 1.5
    };
    return volatilities[symbol] || 0.001;
  }

  private generateSpread(symbol: string): number {
    const symbolData = this.symbols.find(s => s.code === symbol);
    if (!symbolData) return 0.0001;
    
    const { minSpread, maxSpread } = symbolData;
    return minSpread + (Math.random() * (maxSpread - minSpread));
  }

  private getSymbolDigits(symbol: string): number {
    const symbolData = this.symbols.find(s => s.code === symbol);
    return symbolData?.digits || 5;
  }

  private getTimeframeMs(timeframe: Timeframe): number {
    const timeframes: Record<Timeframe, number> = {
      '1m': 60000,
      '5m': 300000,
      '15m': 900000,
      '30m': 1800000,
      '1h': 3600000,
      '4h': 14400000,
      '1d': 86400000
    };
    return timeframes[timeframe];
  }

  public getSymbols(): Symbol[] {
    return this.symbols;
  }

  public getHistoricalData(symbol: string, timeframe: Timeframe): MarketData[] {
    const key = `${symbol}_${timeframe}`;
    const buffer = this.dataBuffer.get(key);
    return buffer?.data || [];
  }

  public subscribe(callback: (data: MarketData) => void): () => void {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }

  public subscribeToStatus(callback: (status: ConnectionStatus) => void): () => void {
    this.statusSubscribers.add(callback);
    callback(this.connectionStatus);
    return () => this.statusSubscribers.delete(callback);
  }

  public exportData(symbol: string, timeframe: Timeframe, format: 'csv' | 'json'): string {
    const data = this.getHistoricalData(symbol, timeframe);
    
    if (format === 'json') {
      return JSON.stringify(data, null, 2);
    }
    
    // CSV format
    const headers = ['symbol', 'timestamp', 'open', 'high', 'low', 'close', 'volume', 'spread', 'bid', 'ask'];
    const csvData = data.map(row => [
      row.symbol,
      row.timestamp,
      row.open,
      row.high,
      row.low,
      row.close,
      row.volume,
      row.spread,
      row.bid,
      row.ask
    ].join(','));
    
    return [headers.join(','), ...csvData].join('\n');
  }

  public disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.connectionStatus.isConnected = false;
    this.statusSubscribers.forEach(callback => callback(this.connectionStatus));
  }
}