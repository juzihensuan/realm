import React, { useState, useEffect, useCallback } from 'react';
import { trafficApi } from './services/api';
import { TrafficFilters, TrafficStatsResponse } from './types/traffic';
import { exportToCSV } from './utils/formatters';
import FilterPanel from './components/FilterPanel';
import SummaryStats from './components/SummaryStats';
import TrafficChart from './components/TrafficChart';
import TrafficTable from './components/TrafficTable';
import ErrorMessage from './components/ErrorMessage';

function App() {
  const [filters, setFilters] = useState<TrafficFilters>({});
  const [stats, setStats] = useState<TrafficStatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTrafficStats = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await trafficApi.getTrafficStats(filters);
      setStats(data);
    } catch (err) {
      console.error('Failed to fetch traffic stats:', err);
      setError('Failed to load traffic data. Please check if the backend server is running.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchTrafficStats();
  }, []);

  const handleFiltersChange = (newFilters: TrafficFilters) => {
    setFilters(newFilters);
  };

  const handleApplyFilters = () => {
    fetchTrafficStats();
  };

  const handleExport = () => {
    if (stats && stats.data.length > 0) {
      const exportData = stats.data.map(record => ({
        timestamp: record.timestamp,
        user: record.user,
        port: record.port,
        protocol: record.protocol,
        sourceIp: record.sourceIp,
        destinationIp: record.destinationIp,
        bytesIn: record.bytesIn,
        bytesOut: record.bytesOut,
      }));
      
      const timestamp = new Date().toISOString().split('T')[0];
      exportToCSV(exportData, `traffic-history-${timestamp}.csv`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Traffic History</h1>
              <p className="mt-1 text-sm text-gray-600">
                Monitor and analyze network traffic patterns
              </p>
            </div>
            {stats && stats.data.length > 0 && (
              <button
                onClick={handleExport}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors flex items-center gap-2"
              >
                <span>📥</span>
                Export to CSV
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <FilterPanel
          filters={filters}
          onFiltersChange={handleFiltersChange}
          onApplyFilters={handleApplyFilters}
        />

        {error && (
          <ErrorMessage message={error} onRetry={fetchTrafficStats} />
        )}

        <SummaryStats stats={stats} loading={loading} />

        <TrafficChart 
          data={stats?.data || []} 
          loading={loading}
        />

        <TrafficTable 
          data={stats?.data || []} 
          loading={loading}
        />
      </main>

      <footer className="bg-white mt-12 border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <p className="text-center text-sm text-gray-600">
            Traffic History Monitoring Dashboard - Built with React, TypeScript, and Recharts
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
