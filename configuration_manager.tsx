import React, { useState, useEffect } from 'react';
import { Settings, Save, RotateCcw, Upload, Download, Shield, Clock, TrendingUp, AlertTriangle } from 'lucide-react';

interface RiskConfig {
  dailyDrawdownPercent: number;
  totalDrawdownPercent: number;
  consistencyRulePercent: number;
  maxDailyTrades: number;
  maxRiskPerTrade: number;
}

interface ICTConfig {
  enabledTimeframes: string[];
  enabledStrategies: string[];
  sessionTimes: {
    nyKillzone: { start: string; end: string };
    londonOpen: { start: string; end: string };
    asianSession: { start: string; end: string };
  };
}

interface BrokerConfig {
  maxSpread: number;
  maxSlippage: number;
  tradingPlatform: string;
  accountType: string;
}

interface ConfigProfile {
  name: string;
  riskConfig: RiskConfig;
  ictConfig: ICTConfig;
  brokerConfig: BrokerConfig;
}

const defaultConfig: ConfigProfile = {
  name: 'Default Profile',
  riskConfig: {
    dailyDrawdownPercent: 5,
    totalDrawdownPercent: 10,
    consistencyRulePercent: 25,
    maxDailyTrades: 10,
    maxRiskPerTrade: 1
  },
  ictConfig: {
    enabledTimeframes: ['1m', '5m', '15m', '1h', '4h'],
    enabledStrategies: ['FVG', 'Order Blocks', 'Liquidity Sweeps', 'MSS/BOS'],
    sessionTimes: {
      nyKillzone: { start: '08:30', end: '11:30' },
      londonOpen: { start: '02:00', end: '05:00' },
      asianSession: { start: '20:00', end: '01:00' }
    }
  },
  brokerConfig: {
    maxSpread: 2.0,
    maxSlippage: 1.0,
    tradingPlatform: 'MT5',
    accountType: 'Prop Firm'
  }
};

const propFirmPresets = {
  'FTMO Challenge': { dailyDrawdownPercent: 5, totalDrawdownPercent: 10, consistencyRulePercent: 30 },
  'MyForexFunds': { dailyDrawdownPercent: 5, totalDrawdownPercent: 12, consistencyRulePercent: 25 },
  'The5%ers': { dailyDrawdownPercent: 4, totalDrawdownPercent: 6, consistencyRulePercent: 20 }
};

function ConfigurationManager() {
  const [activeTab, setActiveTab] = useState('risk');
  const [config, setConfig] = useState<ConfigProfile>(defaultConfig);
  const [savedProfiles, setSavedProfiles] = useState<ConfigProfile[]>([]);
  const [selectedProfile, setSelectedProfile] = useState('Default Profile');
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [newProfileName, setNewProfileName] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('ict-config-profiles');
    if (saved) {
      const profiles = JSON.parse(saved);
      setSavedProfiles(profiles);
      if (profiles.length > 0) {
        setConfig(profiles[0]);
        setSelectedProfile(profiles[0].name);
      }
    } else {
      setSavedProfiles([defaultConfig]);
    }
  }, []);

  const saveConfig = () => {
    const updatedProfiles = savedProfiles.map(p => 
      p.name === config.name ? config : p
    );
    
    if (!savedProfiles.find(p => p.name === config.name)) {
      updatedProfiles.push(config);
    }
    
    setSavedProfiles(updatedProfiles);
    localStorage.setItem('ict-config-profiles', JSON.stringify(updatedProfiles));
  };

  const loadProfile = (profileName: string) => {
    const profile = savedProfiles.find(p => p.name === profileName);
    if (profile) {
      setConfig(profile);
      setSelectedProfile(profileName);
    }
  };

  const createNewProfile = () => {
    if (newProfileName.trim()) {
      const newProfile = { ...config, name: newProfileName };
      setConfig(newProfile);
      setSelectedProfile(newProfileName);
      setShowSaveDialog(false);
      setNewProfileName('');
    }
  };

  const resetToDefaults = () => {
    setConfig(defaultConfig);
  };

  const exportConfig = () => {
    const dataStr = JSON.stringify(config, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${config.name.replace(/\\s+/g, '_')}_config.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const importConfig = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const imported = JSON.parse(e.target?.result as string);
          setConfig(imported);
        } catch (error) {
          alert('Invalid configuration file');
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <div className="bg-gray-800 border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Settings className="w-8 h-8 text-blue-500" />
              <div>
                <h1 className="text-2xl font-bold">Configuration Manager</h1>
                <p className="text-sm text-gray-400">ICT Trading Bot Settings & Risk Management</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <select 
                value={selectedProfile}
                onChange={(e) => loadProfile(e.target.value)}
                className="bg-gray-700 border border-gray-600 rounded px-3 py-2 text-sm"
              >
                {savedProfiles.map(profile => (
                  <option key={profile.name} value={profile.name}>{profile.name}</option>
                ))}
              </select>
              <button
                onClick={() => setShowSaveDialog(true)}
                className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded text-sm font-medium"
              >
                New Profile
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Tab Navigation */}
        <div className="flex space-x-1 bg-gray-800 rounded-lg p-1 mb-6">
          {[
            { id: 'risk', label: 'Risk Management', icon: Shield },
            { id: 'ict', label: 'ICT Settings', icon: TrendingUp },
            { id: 'broker', label: 'Broker Config', icon: AlertTriangle },
            { id: 'sessions', label: 'Trading Sessions', icon: Clock }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-6 py-3 rounded-md transition-colors ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-300 hover:text-white hover:bg-gray-700'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span className="font-medium">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Risk Management Tab */}
        {activeTab === 'risk' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-gray-800 rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center">
                <Shield className="w-5 h-5 mr-2 text-red-400" />
                Drawdown Limits
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Daily Drawdown Limit (%)</label>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    step="0.5"
                    value={config.riskConfig.dailyDrawdownPercent}
                    onChange={(e) => setConfig({
                      ...config,
                      riskConfig: { ...config.riskConfig, dailyDrawdownPercent: parseFloat(e.target.value) }
                    })}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>1%</span>
                    <span className="font-semibold text-white">{config.riskConfig.dailyDrawdownPercent}%</span>
                    <span>10%</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Total Drawdown Limit (%)</label>
                  <input
                    type="range"
                    min="5"
                    max="20"
                    step="1"
                    value={config.riskConfig.totalDrawdownPercent}
                    onChange={(e) => setConfig({
                      ...config,
                      riskConfig: { ...config.riskConfig, totalDrawdownPercent: parseFloat(e.target.value) }
                    })}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>5%</span>
                    <span className="font-semibold text-white">{config.riskConfig.totalDrawdownPercent}%</span>
                    <span>20%</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Consistency Rule (%)</label>
                  <input
                    type="range"
                    min="10"
                    max="50"
                    step="5"
                    value={config.riskConfig.consistencyRulePercent}
                    onChange={(e) => setConfig({
                      ...config,
                      riskConfig: { ...config.riskConfig, consistencyRulePercent: parseFloat(e.target.value) }
                    })}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>10%</span>
                    <span className="font-semibold text-white">{config.riskConfig.consistencyRulePercent}%</span>
                    <span>50%</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gray-800 rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4">Position Sizing</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Max Risk Per Trade (%)</label>
                  <input
                    type="number"
                    min="0.1"
                    max="5"
                    step="0.1"
                    value={config.riskConfig.maxRiskPerTrade}
                    onChange={(e) => setConfig({
                      ...config,
                      riskConfig: { ...config.riskConfig, maxRiskPerTrade: parseFloat(e.target.value) }
                    })}
                    className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Max Daily Trades</label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={config.riskConfig.maxDailyTrades}
                    onChange={(e) => setConfig({
                      ...config,
                      riskConfig: { ...config.riskConfig, maxDailyTrades: parseInt(e.target.value) }
                    })}
                    className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2"
                  />
                </div>
              </div>

              <div className="mt-6">
                <h4 className="text-md font-semibold mb-3">Prop Firm Presets</h4>
                <div className="grid grid-cols-1 gap-2">
                  {Object.entries(propFirmPresets).map(([name, preset]) => (
                    <button
                      key={name}
                      onClick={() => setConfig({
                        ...config,
                        riskConfig: { ...config.riskConfig, ...preset }
                      })}
                      className="text-left p-3 bg-gray-700 hover:bg-gray-600 rounded border border-gray-600"
                    >
                      <div className="font-medium">{name}</div>
                      <div className="text-xs text-gray-400">
                        Daily: {preset.dailyDrawdownPercent}% | Total: {preset.totalDrawdownPercent}% | Consistency: {preset.consistencyRulePercent}%
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ICT Settings Tab */}
        {activeTab === 'ict' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-gray-800 rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4">Enabled Timeframes</h3>
              <div className="grid grid-cols-2 gap-3">
                {['1m', '5m', '15m', '30m', '1h', '4h', '1d'].map(tf => (
                  <label key={tf} className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.ictConfig.enabledTimeframes.includes(tf)}
                      onChange={(e) => {
                        const timeframes = e.target.checked 
                          ? [...config.ictConfig.enabledTimeframes, tf]
                          : config.ictConfig.enabledTimeframes.filter(t => t !== tf);
                        setConfig({
                          ...config,
                          ictConfig: { ...config.ictConfig, enabledTimeframes: timeframes }
                        });
                      }}
                      className="rounded"
                    />
                    <span>{tf}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="bg-gray-800 rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4">ICT Strategies</h3>
              <div className="space-y-3">
                {['FVG', 'Order Blocks', 'Liquidity Sweeps', 'MSS/BOS', 'Breaker Blocks', 'Mitigation Blocks'].map(strategy => (
                  <label key={strategy} className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.ictConfig.enabledStrategies.includes(strategy)}
                      onChange={(e) => {
                        const strategies = e.target.checked 
                          ? [...config.ictConfig.enabledStrategies, strategy]
                          : config.ictConfig.enabledStrategies.filter(s => s !== strategy);
                        setConfig({
                          ...config,
                          ictConfig: { ...config.ictConfig, enabledStrategies: strategies }
                        });
                      }}
                      className="rounded"
                    />
                    <span>{strategy}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Trading Sessions Tab */}
        {activeTab === 'sessions' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {Object.entries(config.ictConfig.sessionTimes).map(([sessionName, session]) => (
              <div key={sessionName} className="bg-gray-800 rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4 capitalize">
                  {sessionName.replace(/([A-Z])/g, ' $1').trim()}
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Start Time</label>
                    <input
                      type="time"
                      value={session.start}
                      onChange={(e) => setConfig({
                        ...config,
                        ictConfig: {
                          ...config.ictConfig,
                          sessionTimes: {
                            ...config.ictConfig.sessionTimes,
                            [sessionName]: { ...session, start: e.target.value }
                          }
                        }
                      })}
                      className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">End Time</label>
                    <input
                      type="time"
                      value={session.end}
                      onChange={(e) => setConfig({
                        ...config,
                        ictConfig: {
                          ...config.ictConfig,
                          sessionTimes: {
                            ...config.ictConfig.sessionTimes,
                            [sessionName]: { ...session, end: e.target.value }
                          }
                        }
                      })}
                      className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Broker Config Tab */}
        {activeTab === 'broker' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-gray-800 rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4">Broker Settings</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Trading Platform</label>
                  <select
                    value={config.brokerConfig.tradingPlatform}
                    onChange={(e) => setConfig({
                      ...config,
                      brokerConfig: { ...config.brokerConfig, tradingPlatform: e.target.value }
                    })}
                    className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2"
                  >
                    <option value="MT5">MetaTrader 5</option>
                    <option value="MT4">MetaTrader 4</option>
                    <option value="TradeLocker">TradeLocker</option>
                    <option value="cTrader">cTrader</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Account Type</label>
                  <select
                    value={config.brokerConfig.accountType}
                    onChange={(e) => setConfig({
                      ...config,
                      brokerConfig: { ...config.brokerConfig, accountType: e.target.value }
                    })}
                    className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2"
                  >
                    <option value="Prop Firm">Prop Firm</option>
                    <option value="Live Account">Live Account</option>
                    <option value="Demo Account">Demo Account</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="bg-gray-800 rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4">Execution Limits</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Max Spread (pips)</label>
                  <input
                    type="number"
                    min="0.5"
                    max="10"
                    step="0.5"
                    value={config.brokerConfig.maxSpread}
                    onChange={(e) => setConfig({
                      ...config,
                      brokerConfig: { ...config.brokerConfig, maxSpread: parseFloat(e.target.value) }
                    })}
                    className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Max Slippage (pips)</label>
                  <input
                    type="number"
                    min="0.1"
                    max="5"
                    step="0.1"
                    value={config.brokerConfig.maxSlippage}
                    onChange={(e) => setConfig({
                      ...config,
                      brokerConfig: { ...config.brokerConfig, maxSlippage: parseFloat(e.target.value) }
                    })}
                    className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-between items-center mt-8 bg-gray-800 rounded-lg p-6">
          <div className="flex space-x-3">
            <button
              onClick={resetToDefaults}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset to Defaults</span>
            </button>
            
            <label className="flex items-center space-x-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded cursor-pointer">
              <Upload className="w-4 h-4" />
              <span>Import Config</span>
              <input
                type="file"
                accept=".json"
                onChange={importConfig}
                className="hidden"
              />
            </label>

            <button
              onClick={exportConfig}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded"
            >
              <Download className="w-4 h-4" />
              <span>Export Config</span>
            </button>
          </div>

          <button
            onClick={saveConfig}
            className="flex items-center space-x-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded font-medium"
          >
            <Save className="w-4 h-4" />
            <span>Save Configuration</span>
          </button>
        </div>
      </div>

      {/* Save Dialog */}
      {showSaveDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-6 w-96">
            <h3 className="text-lg font-semibold mb-4">Create New Profile</h3>
            <input
              type="text"
              placeholder="Profile name"
              value={newProfileName}
              onChange={(e) => setNewProfileName(e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 mb-4"
            />
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setShowSaveDialog(false)}
                className="px-4 py-2 text-gray-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={createNewProfile}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ConfigurationManager;