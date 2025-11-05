export interface TrafficStats {
  timestamp: string;
  requests: number;
  bandwidth: number;
  errors: number;
}

export interface QuotaUsage {
  used: number;
  total: number;
  percentage: number;
  label: string;
}

export interface ActiveRule {
  id: string;
  name: string;
  hits: number;
  status: 'active' | 'inactive';
}

export interface DashboardStats {
  totalRequests: number;
  totalBandwidth: number;
  errorRate: number;
  activeRules: number;
  trafficHistory: TrafficStats[];
  quotaUsage: QuotaUsage[];
  rules: ActiveRule[];
}

export interface RealtimeUpdate {
  type: 'traffic' | 'quota' | 'rule';
  data: TrafficStats | QuotaUsage | ActiveRule;
  timestamp: string;
}
