import React, { useRef } from 'react';
import { Download, Upload, FileJson, FileSpreadsheet } from 'lucide-react';
import { Trade } from '../types/trade';
import { exportTrades } from '../utils/storage';

interface ImportExportProps {
  trades: Trade[];
  onImportTrades: (trades: Trade[]) => void;
}

const ImportExport: React.FC<ImportExportProps> = ({ trades, onImportTrades }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = (format: 'json' | 'csv') => {
    exportTrades(trades, format);
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const importedTrades: Trade[] = JSON.parse(content);
        
        // Validate the imported data
        if (Array.isArray(importedTrades)) {
          const validTrades = importedTrades.filter(trade => 
            trade.id && trade.symbol && trade.direction && typeof trade.entry === 'number'
          );
          
          if (validTrades.length > 0) {
            onImportTrades(validTrades);
          } else {
            alert('No valid trades found in the imported file.');
          }
        } else {
          alert('Invalid file format. Please import a valid JSON file.');
        }
      } catch (error) {
        alert('Error reading file. Please ensure it\'s a valid JSON file.');
      }
    };
    
    reader.readAsText(file);
    
    // Reset the input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
      <h2 className="text-xl font-bold text-gray-800 mb-4">Data Management</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-3">Export Trades</h3>
          <div className="flex gap-2">
            <button
              onClick={() => handleExport('json')}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200"
              disabled={trades.length === 0}
            >
              <FileJson className="w-4 h-4" />
              Export JSON
            </button>
            <button
              onClick={() => handleExport('csv')}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-200"
              disabled={trades.length === 0}
            >
              <FileSpreadsheet className="w-4 h-4" />
              Export CSV
            </button>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-3">Import Trades</h3>
          <div className="flex gap-2">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImport}
              accept=".json"
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg hover:from-purple-600 hover:to-purple-700 transition-all duration-200"
            >
              <Upload className="w-4 h-4" />
              Import JSON
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Import trades from a JSON file. Existing trades will be preserved.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ImportExport;