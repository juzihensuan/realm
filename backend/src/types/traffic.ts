export interface TrafficRecord {
  id: string;
  timestamp: string;
  user: string;
  port: number;
  bytesIn: number;
  bytesOut: number;
  protocol: string;
  sourceIp: string;
  destinationIp: string;
}

export interface TrafficFilters {
  user?: string;
  port?: number;
  startDate?: string;
  endDate?: string;
}

export interface TrafficStatsResponse {
  data: TrafficRecord[];
  total: number;
  filters: TrafficFilters;
  summary: {
    totalBytesIn: number;
    totalBytesOut: number;
    uniqueUsers: number;
    uniquePorts: number;
  };
}
