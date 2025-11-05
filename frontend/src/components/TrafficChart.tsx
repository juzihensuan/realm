import React, { useMemo } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrafficRecord } from '../types/traffic';
import { formatBytes, formatShortDate } from '../utils/formatters';

interface TrafficChartProps {
  data: TrafficRecord[];
  loading: boolean;
}

const TrafficChart: React.FC<TrafficChartProps> = ({ data, loading }) => {
  const chartData = useMemo(() => {
    if (data.length === 0) return [];

    const groupedByDay = data.reduce((acc, record) => {
      const date = new Date(record.timestamp).toISOString().split('T')[0];
      
      if (!acc[date]) {
        acc[date] = {
          date,
          bytesIn: 0,
          bytesOut: 0,
          count: 0,
        };
      }
      
      acc[date].bytesIn += record.bytesIn;
      acc[date].bytesOut += record.bytesOut;
      acc[date].count += 1;
      
      return acc;
    }, {} as Record<string, { date: string; bytesIn: number; bytesOut: number; count: number }>);

    return Object.values(groupedByDay)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .map(item => ({
        date: formatShortDate(item.date),
        bytesIn: item.bytesIn / (1024 * 1024),
        bytesOut: item.bytesOut / (1024 * 1024),
        count: item.count,
      }));
  }, [data]);

  if (loading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (chartData.length === 0) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h2 className="text-xl font-semibold mb-4 text-gray-800">Traffic Over Time</h2>
        <div className="h-64 flex items-center justify-center text-gray-500">
          No data available for the selected filters
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-md mb-6">
      <h2 className="text-xl font-semibold mb-4 text-gray-800">Traffic Over Time</h2>
      
      <div className="mb-8">
        <h3 className="text-md font-medium mb-2 text-gray-700">Data Transfer (MB)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip 
              formatter={(value: number) => [`${value.toFixed(2)} MB`, '']}
            />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="bytesIn" 
              stroke="#3b82f6" 
              name="Bytes In" 
              strokeWidth={2}
            />
            <Line 
              type="monotone" 
              dataKey="bytesOut" 
              stroke="#ef4444" 
              name="Bytes Out" 
              strokeWidth={2}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div>
        <h3 className="text-md font-medium mb-2 text-gray-700">Connection Count</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="count" fill="#10b981" name="Connections" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default TrafficChart;
