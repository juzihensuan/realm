import axios from 'axios';
import { TrafficStatsResponse, TrafficFilters } from '../types/traffic';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const apiClient = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const trafficApi = {
  getTrafficStats: async (filters: TrafficFilters): Promise<TrafficStatsResponse> => {
    const params = new URLSearchParams();
    
    if (filters.user) params.append('user', filters.user);
    if (filters.port !== undefined) params.append('port', filters.port.toString());
    if (filters.startDate) params.append('startDate', filters.startDate);
    if (filters.endDate) params.append('endDate', filters.endDate);

    const response = await apiClient.get<TrafficStatsResponse>(`/stats/traffic?${params.toString()}`);
    return response.data;
  },

  getAvailableUsers: async (): Promise<string[]> => {
    const response = await apiClient.get<{ users: string[] }>('/stats/users');
    return response.data.users;
  },

  getAvailablePorts: async (): Promise<number[]> => {
    const response = await apiClient.get<{ ports: number[] }>('/stats/ports');
    return response.data.ports;
  },

  regenerateMockData: async (): Promise<void> => {
    await apiClient.post('/stats/regenerate');
  },
};

export default apiClient;
