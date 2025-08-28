import React, { useState } from 'react';
import { Settings as SettingsIcon, Save, RotateCcw } from 'lucide-react';

interface SettingsProps {
  onSettingsChange?: (settings: any) => void;
}

export const Settings: React.FC<SettingsProps> = ({ onSettingsChange }) => {
  const [settings, setSettings] = useState({
    updateInterval: 1000,
    maxHistoryLength: 500,
    enableAutoReconnect: true,
    dataSource: 'Mock',
    enableSounds: false,
    priceAlerts: true,
    theme: 'dark'
  });

  const [showSaved, setShowSaved] = useState(false);

  const handleSettingChange = (key: string, value: any) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    onSettingsChange?.(newSettings);
  };

  const handleSave = () => {
    localStorage.setItem('marketDataSettings', JSON.stringify(settings));
    setShowSaved(true);
    setTimeout(() => setShowSaved(false), 2000);
  };

  const handleReset = () => {
    const defaultSettings = {
      updateInterval: 1000,
      maxHistoryLength: 500,
      enableAutoReconnect: true,
      dataSource: 'Mock',
      enableSounds: false,
      priceAlerts: true,
      theme: 'dark'
    };
    setSettings(defaultSettings);
    localStorage.removeItem('marketDataSettings');
  };

  return (
    <div className="bg-gray-800 rounded-lg p-4">
      <div className="flex items-center space-x-2 mb-4">
        <SettingsIcon className="w-4 h-4 text-gray-300" />
        <h3 className="text-sm font-medium text-gray-300">Settings</h3>
      </div>

      <div className="space-y-4">
        {/* Data Settings */}
        <div className="space-y-3">
          <h4 className="text-xs font-medium text-gray-400 uppercase tracking-wider">Data</h4>
          
          <div>
            <label className="block text-sm text-gray-300 mb-2">Update Interval (ms)</label>
            <select
              value={settings.updateInterval}
              onChange={(e) => handleSettingChange('updateInterval', parseInt(e.target.value))}
              className="w-full bg-gray-700 text-white px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value={500}>500ms (High frequency)</option>
              <option value={1000}>1000ms (Standard)</option>
              <option value={2000}>2000ms (Low frequency)</option>
              <option value={5000}>5000ms (Conservative)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-2">Max History Length</label>
            <select
              value={settings.maxHistoryLength}
              onChange={(e) => handleSettingChange('maxHistoryLength', parseInt(e.target.value))}
              className="w-full bg-gray-700 text-white px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value={100}>100 candles</option>
              <option value={250}>250 candles</option>
              <option value={500}>500 candles</option>
              <option value={1000}>1000 candles</option>
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-2">Data Source</label>
            <select
              value={settings.dataSource}
              onChange={(e) => handleSettingChange('dataSource', e.target.value)}
              className="w-full bg-gray-700 text-white px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Mock">Mock Data (Demo)</option>
              <option value="MT5">MetaTrader 5</option>
              <option value="TradeLocker">TradeLocker</option>
              <option value="Free">Free Sources</option>
            </select>
          </div>
        </div>

        {/* Connection Settings */}
        <div className="space-y-3">
          <h4 className="text-xs font-medium text-gray-400 uppercase tracking-wider">Connection</h4>
          
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-300">Auto Reconnect</span>
            <button
              onClick={() => handleSettingChange('enableAutoReconnect', !settings.enableAutoReconnect)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                settings.enableAutoReconnect ? 'bg-blue-600' : 'bg-gray-600'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  settings.enableAutoReconnect ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Notification Settings */}
        <div className="space-y-3">
          <h4 className="text-xs font-medium text-gray-400 uppercase tracking-wider">Notifications</h4>
          
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-300">Sound Alerts</span>
            <button
              onClick={() => handleSettingChange('enableSounds', !settings.enableSounds)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                settings.enableSounds ? 'bg-blue-600' : 'bg-gray-600'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  settings.enableSounds ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-300">Price Alerts</span>
            <button
              onClick={() => handleSettingChange('priceAlerts', !settings.priceAlerts)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                settings.priceAlerts ? 'bg-blue-600' : 'bg-gray-600'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  settings.priceAlerts ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-2 pt-4 border-t border-gray-700">
          <button
            onClick={handleSave}
            className="flex-1 flex items-center justify-center space-x-2 bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg transition-colors duration-200"
          >
            {showSaved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            <span>{showSaved ? 'Saved!' : 'Save'}</span>
          </button>

          <button
            onClick={handleReset}
            className="flex-1 flex items-center justify-center space-x-2 bg-gray-600 hover:bg-gray-500 text-white py-2 px-4 rounded-lg transition-colors duration-200"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </div>
  );
};