import React, { useState, useEffect, useRef } from 'react';
import { Bell, AlertTriangle, CheckCircle, XCircle, Volume2, VolumeX, Settings, Trash2, Clock, TrendingUp, Shield, DollarSign } from 'lucide-react';

const AlertSystem = () => {
  const [alerts, setAlerts] = useState([]);
  const [alertSettings, setAlertSettings] = useState({
    soundEnabled: true,
    pushEnabled: true,
    emailEnabled: false,
    riskAlerts: true,
    ictSignalAlerts: true,
    tradeAlerts: true,
    propFirmAlerts: true,
    maxAlerts: 50
  });
  const [activeAlerts, setActiveAlerts] = useState(0);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const audioRef = useRef(null);

  // Alert types with styling
  const alertTypes = {
    CRITICAL: { color: 'bg-red-500', icon: XCircle, sound: 'critical.mp3' },
    WARNING: { color: 'bg-yellow-500', icon: AlertTriangle, sound: 'warning.mp3' },
    INFO: { color: 'bg-blue-500', icon: CheckCircle, sound: 'info.mp3' },
    SUCCESS: { color: 'bg-green-500', icon: CheckCircle, sound: 'success.mp3' }
  };

  // Sample alerts for demonstration
  const sampleAlerts = [
    {
      id: 1,
      type: 'CRITICAL',
      category: 'RISK',
      title: 'Daily Drawdown Warning',
      message: 'Approaching 80% of daily loss limit (-$800/$1000)',
      timestamp: new Date(),
      acknowledged: false,
      priority: 1
    },
    {
      id: 2,
      type: 'WARNING',
      category: 'ICT_SIGNAL',
      title: 'Fair Value Gap Detected',
      message: 'EURUSD - Bullish FVG formed at 1.0850, potential long entry',
      timestamp: new Date(Date.now() - 300000),
      acknowledged: false,
      priority: 2
    },
    {
      id: 3,
      type: 'INFO',
      category: 'TRADE',
      title: 'Position Opened',
      message: 'GBPUSD Long - Entry: 1.2450, SL: 1.2420, TP: 1.2520',
      timestamp: new Date(Date.now() - 600000),
      acknowledged: true,
      priority: 3
    },
    {
      id: 4,
      type: 'CRITICAL',
      category: 'PROP_FIRM',
      title: 'Max Daily Trades Reached',
      message: 'Reached daily trade limit (5/5) for MyForexFunds challenge',
      timestamp: new Date(Date.now() - 900000),
      acknowledged: false,
      priority: 1
    }
  ];

  useEffect(() => {
    setAlerts(sampleAlerts);
    setActiveAlerts(sampleAlerts.filter(alert => !alert.acknowledged).length);
  }, []);

  // Play alert sound
  const playAlertSound = (type) => {
    if (alertSettings.soundEnabled && audioRef.current) {
      // In a real implementation, you'd load different sounds for different alert types
      audioRef.current.volume = 0.3;
      audioRef.current.play().catch(e => console.log('Audio play failed:', e));
    }
  };

  // Add new alert
  const addAlert = (alertData) => {
    const newAlert = {
      id: Date.now(),
      timestamp: new Date(),
      acknowledged: false,
      priority: alertData.type === 'CRITICAL' ? 1 : alertData.type === 'WARNING' ? 2 : 3,
      ...alertData
    };

    setAlerts(prev => {
      const updated = [newAlert, ...prev];
      if (updated.length > alertSettings.maxAlerts) {
        return updated.slice(0, alertSettings.maxAlerts);
      }
      return updated;
    });

    setActiveAlerts(prev => prev + 1);
    playAlertSound(alertData.type);

    // Auto-dismiss info alerts after 10 seconds
    if (alertData.type === 'INFO') {
      setTimeout(() => {
        acknowledgeAlert(newAlert.id);
      }, 10000);
    }
  };

  // Acknowledge alert
  const acknowledgeAlert = (alertId) => {
    setAlerts(prev => 
      prev.map(alert => 
        alert.id === alertId 
          ? { ...alert, acknowledged: true }
          : alert
      )
    );
    setActiveAlerts(prev => prev > 0 ? prev - 1 : 0);
  };

  // Clear all alerts
  const clearAllAlerts = () => {
    setAlerts([]);
    setActiveAlerts(0);
  };

  // Clear acknowledged alerts
  const clearAcknowledged = () => {
    setAlerts(prev => prev.filter(alert => !alert.acknowledged));
  };

  // Format timestamp
  const formatTime = (timestamp) => {
    return timestamp.toLocaleTimeString('en-US', { 
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  // Get category icon
  const getCategoryIcon = (category) => {
    switch(category) {
      case 'RISK': return Shield;
      case 'ICT_SIGNAL': return TrendingUp;
      case 'TRADE': return DollarSign;
      case 'PROP_FIRM': return Clock;
      default: return Bell;
    }
  };

  // Simulate alerts for demo
  const simulateAlert = () => {
    const alertTypes = ['CRITICAL', 'WARNING', 'INFO', 'SUCCESS'];
    const categories = ['RISK', 'ICT_SIGNAL', 'TRADE', 'PROP_FIRM'];
    const messages = [
      'Liquidity sweep detected on EURUSD M15',
      'Order block formed - potential reversal zone',
      'Profit target reached on GBPJPY trade',
      'Weekly drawdown at 60% of limit',
      'New session high/low formed',
      'Smart money concepts trigger activated'
    ];

    const randomType = alertTypes[Math.floor(Math.random() * alertTypes.length)];
    const randomCategory = categories[Math.floor(Math.random() * categories.length)];
    const randomMessage = messages[Math.floor(Math.random() * messages.length)];

    addAlert({
      type: randomType,
      category: randomCategory,
      title: `${randomCategory.replace('_', ' ')} Alert`,
      message: randomMessage
    });
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6">
      {/* Audio element for alert sounds */}
      <audio ref={audioRef} preload="auto">
        <source src="data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmgfCEF6yO/JYaZk" type="audio/wav" />
      </audio>

      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Bell className="w-8 h-8 text-blue-400" />
              {activeAlerts > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center">
                  {activeAlerts}
                </span>
              )}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Alert System</h1>
              <p className="text-gray-400">Real-time notifications for ICT trading</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={simulateAlert}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium transition-colors"
            >
              Test Alert
            </button>
            <button
              onClick={() => setIsSettingsOpen(!isSettingsOpen)}
              className="p-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
            >
              <Settings className="w-5 h-5" />
            </button>
            <button
              onClick={() => setAlertSettings(prev => ({ ...prev, soundEnabled: !prev.soundEnabled }))}
              className={`p-2 rounded-lg transition-colors ${
                alertSettings.soundEnabled 
                  ? 'bg-green-600 hover:bg-green-700' 
                  : 'bg-gray-600 hover:bg-gray-700'
              }`}
            >
              {alertSettings.soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Alert Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gray-800 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <div className="bg-red-500/20 p-2 rounded-lg">
                <XCircle className="w-5 h-5 text-red-400" />
              </div>
              <div>
                <p className="text-sm text-gray-400">Critical</p>
                <p className="text-xl font-bold">{alerts.filter(a => a.type === 'CRITICAL' && !a.acknowledged).length}</p>
              </div>
            </div>
          </div>
          <div className="bg-gray-800 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <div className="bg-yellow-500/20 p-2 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-yellow-400" />
              </div>
              <div>
                <p className="text-sm text-gray-400">Warning</p>
                <p className="text-xl font-bold">{alerts.filter(a => a.type === 'WARNING' && !a.acknowledged).length}</p>
              </div>
            </div>
          </div>
          <div className="bg-gray-800 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <div className="bg-blue-500/20 p-2 rounded-lg">
                <CheckCircle className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-gray-400">Info</p>
                <p className="text-xl font-bold">{alerts.filter(a => a.type === 'INFO' && !a.acknowledged).length}</p>
              </div>
            </div>
          </div>
          <div className="bg-gray-800 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <div className="bg-green-500/20 p-2 rounded-lg">
                <CheckCircle className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <p className="text-sm text-gray-400">Total Active</p>
                <p className="text-xl font-bold">{activeAlerts}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Settings Panel */}
        {isSettingsOpen && (
          <div className="bg-gray-800 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-semibold mb-4">Alert Settings</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={alertSettings.soundEnabled}
                  onChange={(e) => setAlertSettings(prev => ({ ...prev, soundEnabled: e.target.checked }))}
                  className="w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500"
                />
                <span>Sound Alerts</span>
              </label>
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={alertSettings.riskAlerts}
                  onChange={(e) => setAlertSettings(prev => ({ ...prev, riskAlerts: e.target.checked }))}
                  className="w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500"
                />
                <span>Risk Alerts</span>
              </label>
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={alertSettings.ictSignalAlerts}
                  onChange={(e) => setAlertSettings(prev => ({ ...prev, ictSignalAlerts: e.target.checked }))}
                  className="w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500"
                />
                <span>ICT Signals</span>
              </label>
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={alertSettings.propFirmAlerts}
                  onChange={(e) => setAlertSettings(prev => ({ ...prev, propFirmAlerts: e.target.checked }))}
                  className="w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500"
                />
                <span>Prop Firm Rules</span>
              </label>
            </div>
          </div>
        )}

        {/* Alert Actions */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex gap-3">
            <button
              onClick={clearAcknowledged}
              className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              Clear Read
            </button>
            <button
              onClick={clearAllAlerts}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              Clear All
            </button>
          </div>
          <div className="text-sm text-gray-400">
            Showing {alerts.length} alerts
          </div>
        </div>

        {/* Alerts List */}
        <div className="space-y-3">
          {alerts.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <Bell className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No alerts to display</p>
            </div>
          ) : (
            alerts.map((alert) => {
              const AlertIcon = alertTypes[alert.type].icon;
              const CategoryIcon = getCategoryIcon(alert.category);
              
              return (
                <div
                  key={alert.id}
                  className={`bg-gray-800 rounded-lg p-4 border-l-4 ${
                    alert.acknowledged 
                      ? 'opacity-60 border-gray-600' 
                      : `border-${alertTypes[alert.type].color.split('-')[1]}-500`
                  } hover:bg-gray-750 transition-colors`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`p-2 rounded-lg ${alertTypes[alert.type].color}/20 flex-shrink-0`}>
                      <AlertIcon className={`w-5 h-5 text-${alertTypes[alert.type].color.split('-')[1]}-400`} />
                    </div>
                    
                    <div className="flex-grow">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <h4 className="font-semibold text-white">{alert.title}</h4>
                          <div className="flex items-center gap-1 text-xs text-gray-400">
                            <CategoryIcon className="w-3 h-3" />
                            {alert.category.replace('_', ' ')}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-gray-400">
                            {formatTime(alert.timestamp)}
                          </span>
                          {!alert.acknowledged && (
                            <button
                              onClick={() => acknowledgeAlert(alert.id)}
                              className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded-full transition-colors"
                            >
                              Acknowledge
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-gray-300 text-sm">{alert.message}</p>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default AlertSystem;