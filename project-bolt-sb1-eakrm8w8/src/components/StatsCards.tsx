import React from 'react';
import { TrendingUp, TrendingDown, Target, DollarSign, BarChart3, AlertTriangle } from 'lucide-react';
import { TradeStats } from '../types/trade';

interface StatsCardsProps {
  stats: TradeStats;
}

const StatsCards: React.FC<StatsCardsProps> = ({ stats }) => {
  const cards = [
    {
      title: 'Total P&L',
      value: stats.totalPnL >= 0 ? `+$${stats.totalPnL.toFixed(2)}` : `-$${Math.abs(stats.totalPnL).toFixed(2)}`,
      icon: DollarSign,
      color: stats.totalPnL >= 0 ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50',
      bgColor: stats.totalPnL >= 0 ? 'bg-gradient-to-br from-green-50 to-green-100' : 'bg-gradient-to-br from-red-50 to-red-100',
    },
    {
      title: 'Win Rate',
      value: `${stats.winRate.toFixed(1)}%`,
      icon: Target,
      color: 'text-blue-600 bg-blue-50',
      bgColor: 'bg-gradient-to-br from-blue-50 to-blue-100',
      subtitle: `${stats.winningTrades}W / ${stats.losingTrades}L`,
    },
    {
      title: 'Profit Factor',
      value: stats.profitFactor === Infinity ? '∞' : stats.profitFactor.toFixed(2),
      icon: BarChart3,
      color: stats.profitFactor > 1 ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50',
      bgColor: stats.profitFactor > 1 ? 'bg-gradient-to-br from-green-50 to-green-100' : 'bg-gradient-to-br from-red-50 to-red-100',
    },
    {
      title: 'Avg Risk:Reward',
      value: `1:${stats.avgRiskReward.toFixed(2)}`,
      icon: TrendingUp,
      color: 'text-purple-600 bg-purple-50',
      bgColor: 'bg-gradient-to-br from-purple-50 to-purple-100',
    },
    {
      title: 'Avg Win',
      value: `+$${stats.avgWin.toFixed(2)}`,
      icon: TrendingUp,
      color: 'text-green-600 bg-green-50',
      bgColor: 'bg-gradient-to-br from-green-50 to-green-100',
    },
    {
      title: 'Avg Loss',
      value: `-$${stats.avgLoss.toFixed(2)}`,
      icon: TrendingDown,
      color: 'text-red-600 bg-red-50',
      bgColor: 'bg-gradient-to-br from-red-50 to-red-100',
    },
    {
      title: 'Largest Win',
      value: `+$${stats.largestWin.toFixed(2)}`,
      icon: TrendingUp,
      color: 'text-green-600 bg-green-50',
      bgColor: 'bg-gradient-to-br from-emerald-50 to-emerald-100',
    },
    {
      title: 'Max Drawdown',
      value: `-$${stats.maxDrawdown.toFixed(2)}`,
      icon: AlertTriangle,
      color: 'text-orange-600 bg-orange-50',
      bgColor: 'bg-gradient-to-br from-orange-50 to-orange-100',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <div
            key={card.title}
            className={`${card.bgColor} rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-200 transform hover:scale-105`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`p-2 rounded-lg ${card.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                {card.title}
              </span>
            </div>
            <div className="space-y-1">
              <div className="text-2xl font-bold text-gray-900">{card.value}</div>
              {card.subtitle && (
                <div className="text-sm text-gray-600">{card.subtitle}</div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default StatsCards;