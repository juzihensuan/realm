import React from 'react';
import { TrafficStatsResponse } from '../types/traffic';
import { formatBytes } from '../utils/formatters';

interface SummaryStatsProps {
  stats: TrafficStatsResponse | null;
  loading: boolean;
}

const SummaryStats: React.FC<SummaryStatsProps> = ({ stats, loading }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white p-6 rounded-lg shadow-md">
            <div className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
              <div className="h-8 bg-gray-200 rounded w-3/4"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!stats) {
    return null;
  }

  const statCards = [
    {
      title: 'Total Records',
      value: stats.total.toLocaleString(),
      icon: '📊',
      color: 'text-blue-600',
    },
    {
      title: 'Total Bytes In',
      value: formatBytes(stats.summary.totalBytesIn),
      icon: '⬇️',
      color: 'text-green-600',
    },
    {
      title: 'Total Bytes Out',
      value: formatBytes(stats.summary.totalBytesOut),
      icon: '⬆️',
      color: 'text-red-600',
    },
    {
      title: 'Unique Users',
      value: stats.summary.uniqueUsers.toString(),
      icon: '👥',
      color: 'text-purple-600',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {statCards.map((card, index) => (
        <div key={index} className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">{card.title}</h3>
            <span className="text-2xl">{card.icon}</span>
          </div>
          <p className={`text-2xl font-bold ${card.color}`}>{card.value}</p>
        </div>
      ))}
    </div>
  );
};

export default SummaryStats;
