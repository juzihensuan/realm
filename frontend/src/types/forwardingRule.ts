export type Protocol = 'TCP' | 'UDP' | 'BOTH';
export type RuleStatus = 'RUNNING' | 'STOPPED' | 'ERROR';

export interface ForwardingRule {
  id: string;
  userId: string;
  name: string;
  description?: string;
  sourceHost: string;
  sourcePort: number;
  destHost: string;
  destPort: number;
  protocol: Protocol;
  enabled: boolean;
  status: RuleStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateForwardingRuleDto {
  name: string;
  description?: string;
  sourceHost: string;
  sourcePort: number;
  destHost: string;
  destPort: number;
  protocol: Protocol;
}

export interface UpdateForwardingRuleDto {
  name?: string;
  description?: string;
  sourceHost?: string;
  sourcePort?: number;
  destHost?: string;
  destPort?: number;
  protocol?: Protocol;
}
