import React from 'react';
import { Wifi, WifiOff, Activity, AlertCircle } from 'lucide-react';
import { ConnectionStatus as Status } from '../types/market';

interface ConnectionStatusProps {
  status: Status;
}

export const ConnectionStatus: React.FC<ConnectionStatusProps> = ({ status }) => {
  const getStatusColor = () => {
    if (!status.isConnected) return 'text-red-500';
    if (Date.now() - status.lastUpdate > 5000) return 'text-yellow-500';
    return 'text-green-500';
  };

  const getStatusIcon = () => {
    if (!status.isConnected) return <WifiOff className="w-5 h-5" />;
    if (Date.now() - status.lastUpdate > 5000) return <AlertCircle className="w-5 h-5" />;
    return <Wifi className="w-5 h-5" />;
  };

  const getStatusText = () => {
    if (!status.isConnected) return 'Disconnected';
    if (Date.now() - status.lastUpdate > 5000) return 'Connection unstable';
    return 'Connected';
  };

  return (
    <div className="bg-gray-800 rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-medium text-gray-300">Connection Status</h3>
        <div className={`${getStatusColor()} transition-colors duration-300`}>
          {getStatusIcon()}
        </div>
      </div>
      
      <div className="space-y-2">
        <div className="flex items-center space-x-2">
          <div className={`w-2 h-2 rounded-full ${status.isConnected ? 'bg-green-500' : 'bg-red-500'} ${status.isConnected ? 'animate-pulse' : ''}`}></div>
          <span className={`text-sm ${getStatusColor()}`}>
            {getStatusText()}
          </span>
        </div>
        
        <div className="text-xs text-gray-400 space-y-1">
          <div>Source: {status.dataSource}</div>
          <div>Last Update: {status.lastUpdate ? new Date(status.lastUpdate).toLocaleTimeString() : 'Never'}</div>
          {status.reconnectAttempts > 0 && (
            <div>Reconnect Attempts: {status.reconnectAttempts}</div>
          )}
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-gray-700">
        <div className="flex items-center space-x-2 text-xs text-gray-400">
          <Activity className="w-4 h-4" />
          <span>Real-time updates active</span>
        </div>
      </div>
    </div>
  );
};