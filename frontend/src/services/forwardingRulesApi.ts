import { ForwardingRule, CreateForwardingRuleDto, UpdateForwardingRuleDto } from '../types/forwardingRule';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const getAuthToken = (): string | null => {
  return localStorage.getItem('token');
};

const handleResponse = async (response: Response) => {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || 'Request failed');
  }
  if (response.status === 204) {
    return null;
  }
  return response.json();
};

export const forwardingRulesApi = {
  async getAll(): Promise<ForwardingRule[]> {
    const token = getAuthToken();
    const response = await fetch(`${API_URL}/api/forwarding-rules`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    return handleResponse(response);
  },

  async getById(id: string): Promise<ForwardingRule> {
    const token = getAuthToken();
    const response = await fetch(`${API_URL}/api/forwarding-rules/${id}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    return handleResponse(response);
  },

  async create(data: CreateForwardingRuleDto): Promise<ForwardingRule> {
    const token = getAuthToken();
    const response = await fetch(`${API_URL}/api/forwarding-rules`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  async update(id: string, data: UpdateForwardingRuleDto): Promise<ForwardingRule> {
    const token = getAuthToken();
    const response = await fetch(`${API_URL}/api/forwarding-rules/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  async delete(id: string): Promise<void> {
    const token = getAuthToken();
    const response = await fetch(`${API_URL}/api/forwarding-rules/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    return handleResponse(response);
  },

  async start(id: string): Promise<ForwardingRule> {
    const token = getAuthToken();
    const response = await fetch(`${API_URL}/api/forwarding-rules/${id}/start`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    return handleResponse(response);
  },

  async stop(id: string): Promise<ForwardingRule> {
    const token = getAuthToken();
    const response = await fetch(`${API_URL}/api/forwarding-rules/${id}/stop`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    return handleResponse(response);
  },
};
