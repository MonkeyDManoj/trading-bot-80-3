import React, { useState } from 'react';
import { Download, FileText, Code, Check } from 'lucide-react';
import { MarketDataService } from '../services/MarketDataService';
import { Timeframe } from '../types/market';

interface DataExportProps {
  marketDataService: MarketDataService;
  selectedSymbol: string;
  selectedTimeframe: Timeframe;
}

export const DataExport: React.FC<DataExportProps> = ({
  marketDataService,
  selectedSymbol,
  selectedTimeframe
}) => {
  const [exportStatus, setExportStatus] = useState<'idle' | 'exporting' | 'success'>('idle');

  const handleExport = async (format: 'csv' | 'json') => {
    setExportStatus('exporting');
    
    try {
      const data = marketDataService.exportData(selectedSymbol, selectedTimeframe, format);
      const blob = new Blob([data], { 
        type: format === 'csv' ? 'text/csv' : 'application/json' 
      });
      
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${selectedSymbol}_${selectedTimeframe}_${Date.now()}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      setExportStatus('success');
      setTimeout(() => setExportStatus('idle'), 2000);
    } catch (error) {
      console.error('Export failed:', error);
      setExportStatus('idle');
    }
  };

  const getButtonContent = (format: 'csv' | 'json') => {
    if (exportStatus === 'exporting') {
      return (
        <>
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
          <span>Exporting...</span>
        </>
      );
    }
    
    if (exportStatus === 'success') {
      return (
        <>
          <Check className="w-4 h-4" />
          <span>Exported!</span>
        </>
      );
    }
    
    const icon = format === 'csv' ? <FileText className="w-4 h-4" /> : <Code className="w-4 h-4" />;
    const label = format === 'csv' ? 'Export CSV' : 'Export JSON';
    
    return (
      <>
        {icon}
        <span>{label}</span>
      </>
    );
  };

  const dataCount = marketDataService.getHistoricalData(selectedSymbol, selectedTimeframe).length;

  return (
    <div className="bg-gray-800 rounded-lg p-4">
      <div className="flex items-center space-x-2 mb-4">
        <Download className="w-4 h-4 text-gray-300" />
        <h3 className="text-sm font-medium text-gray-300">Data Export</h3>
      </div>

      <div className="space-y-4">
        {/* Export Info */}
        <div className="bg-gray-700 rounded-lg p-3">
          <div className="text-sm text-gray-300 space-y-1">
            <div><span className="font-medium">Symbol:</span> {selectedSymbol}</div>
            <div><span className="font-medium">Timeframe:</span> {selectedTimeframe}</div>
            <div><span className="font-medium">Records:</span> {dataCount.toLocaleString()}</div>
          </div>
        </div>

        {/* Export Buttons */}
        <div className="space-y-2">
          <button
            onClick={() => handleExport('csv')}
            disabled={exportStatus === 'exporting' || dataCount === 0}
            className="w-full flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white py-2 px-4 rounded-lg transition-colors duration-200"
          >
            {getButtonContent('csv')}
          </button>

          <button
            onClick={() => handleExport('json')}
            disabled={exportStatus === 'exporting' || dataCount === 0}
            className="w-full flex items-center justify-center space-x-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white py-2 px-4 rounded-lg transition-colors duration-200"
          >
            {getButtonContent('json')}
          </button>
        </div>

        {dataCount === 0 && (
          <div className="text-xs text-yellow-400 bg-yellow-400/10 rounded-lg p-2">
            No data available for export. Please wait for data to load.
          </div>
        )}

        {/* Export Format Info */}
        <div className="text-xs text-gray-400 space-y-1">
          <div><strong>CSV:</strong> Comma-separated values for spreadsheet analysis</div>
          <div><strong>JSON:</strong> Structured data for programmatic use</div>
        </div>
      </div>
    </div>
  );
};