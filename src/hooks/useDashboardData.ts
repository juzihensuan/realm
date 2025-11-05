import { useState, useEffect, useCallback } from 'react';
import { DashboardStats, RealtimeUpdate, TrafficStats, QuotaUsage, ActiveRule } from '../types/stats';
import { statsApi } from '../services/api';
import { realtimeService } from '../services/realtime';

export function useDashboardData(refreshInterval: number = 30000) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await statsApi.getDashboardStats();
      setStats(data);
      setLastUpdate(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch dashboard data');
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleRealtimeUpdate = useCallback((update: RealtimeUpdate) => {
    setStats(prevStats => {
      if (!prevStats) return prevStats;

      const newStats = { ...prevStats };

      switch (update.type) {
        case 'traffic': {
          const trafficData = update.data as TrafficStats;
          newStats.trafficHistory = [...prevStats.trafficHistory.slice(1), trafficData];
          newStats.totalRequests = newStats.trafficHistory.reduce((sum, t) => sum + t.requests, 0);
          newStats.totalBandwidth = newStats.trafficHistory.reduce((sum, t) => sum + t.bandwidth, 0);
          const totalErrors = newStats.trafficHistory.reduce((sum, t) => sum + t.errors, 0);
          newStats.errorRate = newStats.totalRequests > 0 
            ? (totalErrors / newStats.totalRequests) * 100 
            : 0;
          break;
        }
        case 'quota': {
          const quotaData = update.data as QuotaUsage;
          const index = prevStats.quotaUsage.findIndex(q => q.label === quotaData.label);
          if (index !== -1) {
            newStats.quotaUsage = [...prevStats.quotaUsage];
            newStats.quotaUsage[index] = quotaData;
          }
          break;
        }
        case 'rule': {
          const ruleData = update.data as ActiveRule;
          const index = prevStats.rules.findIndex(r => r.id === ruleData.id);
          if (index !== -1) {
            newStats.rules = [...prevStats.rules];
            newStats.rules[index] = ruleData;
          }
          break;
        }
      }

      return newStats;
    });
    setLastUpdate(new Date());
  }, []);

  useEffect(() => {
    fetchData();

    const intervalId = setInterval(fetchData, refreshInterval);

    const unsubscribe = realtimeService.subscribe((update: RealtimeUpdate) => {
      handleRealtimeUpdate(update);
    });

    realtimeService.connect();

    return () => {
      clearInterval(intervalId);
      unsubscribe();
      realtimeService.disconnect();
    };
  }, [fetchData, refreshInterval, handleRealtimeUpdate]);

  return {
    stats,
    loading,
    error,
    lastUpdate,
    refresh: fetchData,
  };
}
