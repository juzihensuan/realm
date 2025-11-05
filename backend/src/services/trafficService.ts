import { TrafficRecord, TrafficFilters, TrafficStatsResponse } from '../types/traffic';

const USERS = ['alice', 'bob', 'charlie', 'david', 'eve', 'frank', 'grace'];
const PORTS = [80, 443, 22, 3306, 5432, 6379, 8080, 9090];
const PROTOCOLS = ['HTTP', 'HTTPS', 'SSH', 'MySQL', 'PostgreSQL', 'Redis', 'HTTP', 'HTTP'];

function generateMockData(count: number = 100): TrafficRecord[] {
  const data: TrafficRecord[] = [];
  const now = new Date();

  for (let i = 0; i < count; i++) {
    const timestamp = new Date(now.getTime() - Math.random() * 30 * 24 * 60 * 60 * 1000);
    const portIndex = Math.floor(Math.random() * PORTS.length);
    
    data.push({
      id: `traffic-${i + 1}`,
      timestamp: timestamp.toISOString(),
      user: USERS[Math.floor(Math.random() * USERS.length)],
      port: PORTS[portIndex],
      bytesIn: Math.floor(Math.random() * 1000000),
      bytesOut: Math.floor(Math.random() * 1000000),
      protocol: PROTOCOLS[portIndex],
      sourceIp: `192.168.1.${Math.floor(Math.random() * 255)}`,
      destinationIp: `10.0.0.${Math.floor(Math.random() * 255)}`
    });
  }

  return data.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

let mockTrafficData: TrafficRecord[] = generateMockData(500);

export function getTrafficStats(filters: TrafficFilters): TrafficStatsResponse {
  let filteredData = [...mockTrafficData];

  if (filters.user) {
    filteredData = filteredData.filter(record => 
      record.user.toLowerCase() === filters.user!.toLowerCase()
    );
  }

  if (filters.port !== undefined) {
    filteredData = filteredData.filter(record => record.port === filters.port);
  }

  if (filters.startDate) {
    const startDate = new Date(filters.startDate);
    filteredData = filteredData.filter(record => 
      new Date(record.timestamp) >= startDate
    );
  }

  if (filters.endDate) {
    const endDate = new Date(filters.endDate);
    filteredData = filteredData.filter(record => 
      new Date(record.timestamp) <= endDate
    );
  }

  const totalBytesIn = filteredData.reduce((sum, record) => sum + record.bytesIn, 0);
  const totalBytesOut = filteredData.reduce((sum, record) => sum + record.bytesOut, 0);
  const uniqueUsers = new Set(filteredData.map(record => record.user)).size;
  const uniquePorts = new Set(filteredData.map(record => record.port)).size;

  return {
    data: filteredData,
    total: filteredData.length,
    filters,
    summary: {
      totalBytesIn,
      totalBytesOut,
      uniqueUsers,
      uniquePorts
    }
  };
}

export function getAvailableUsers(): string[] {
  return [...new Set(mockTrafficData.map(record => record.user))].sort();
}

export function getAvailablePorts(): number[] {
  return [...new Set(mockTrafficData.map(record => record.port))].sort((a, b) => a - b);
}

export function regenerateMockData(): void {
  mockTrafficData = generateMockData(500);
}
