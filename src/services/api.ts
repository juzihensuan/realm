import { DashboardStats, TrafficStats, QuotaUsage, ActiveRule } from '../types/stats';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export class StatsApiService {
  async getDashboardStats(): Promise<DashboardStats> {
    try {
      const response = await fetch(`${API_BASE_URL}/stats`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      return this.getMockData();
    }
  }

  async getTrafficHistory(hours: number = 24): Promise<TrafficStats[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/stats/traffic?hours=${hours}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching traffic history:', error);
      return this.getMockTrafficData(hours);
    }
  }

  async getQuotaUsage(): Promise<QuotaUsage[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/stats/quota`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching quota usage:', error);
      return this.getMockQuotaData();
    }
  }

  async getActiveRules(): Promise<ActiveRule[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/stats/rules`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching active rules:', error);
      return this.getMockRulesData();
    }
  }

  private getMockData(): DashboardStats {
    const trafficHistory = this.getMockTrafficData(24);
    const totalRequests = trafficHistory.reduce((sum, t) => sum + t.requests, 0);
    const totalBandwidth = trafficHistory.reduce((sum, t) => sum + t.bandwidth, 0);
    const totalErrors = trafficHistory.reduce((sum, t) => sum + t.errors, 0);
    const errorRate = totalRequests > 0 ? (totalErrors / totalRequests) * 100 : 0;

    return {
      totalRequests,
      totalBandwidth,
      errorRate,
      activeRules: 8,
      trafficHistory,
      quotaUsage: this.getMockQuotaData(),
      rules: this.getMockRulesData(),
    };
  }

  private getMockTrafficData(hours: number): TrafficStats[] {
    const data: TrafficStats[] = [];
    const now = Date.now();
    for (let i = hours - 1; i >= 0; i--) {
      const timestamp = new Date(now - i * 60 * 60 * 1000).toISOString();
      data.push({
        timestamp,
        requests: Math.floor(Math.random() * 1000) + 500,
        bandwidth: Math.floor(Math.random() * 10000) + 5000,
        errors: Math.floor(Math.random() * 50),
      });
    }
    return data;
  }

  private getMockQuotaData(): QuotaUsage[] {
    return [
      { label: 'API Requests', used: 75000, total: 100000, percentage: 75 },
      { label: 'Bandwidth', used: 450, total: 500, percentage: 90 },
      { label: 'Storage', used: 32, total: 100, percentage: 32 },
      { label: 'Rate Limit', used: 8500, total: 10000, percentage: 85 },
    ];
  }

  private getMockRulesData(): ActiveRule[] {
    return [
      { id: '1', name: 'Rate Limiting', hits: 15420, status: 'active' },
      { id: '2', name: 'CORS Policy', hits: 12350, status: 'active' },
      { id: '3', name: 'Auth Check', hits: 9870, status: 'active' },
      { id: '4', name: 'Cache Control', hits: 8540, status: 'active' },
      { id: '5', name: 'IP Whitelist', hits: 6230, status: 'active' },
      { id: '6', name: 'Request Validation', hits: 5120, status: 'active' },
      { id: '7', name: 'Response Transform', hits: 3450, status: 'active' },
      { id: '8', name: 'Error Handler', hits: 2180, status: 'active' },
    ];
  }
}

export const statsApi = new StatsApiService();
