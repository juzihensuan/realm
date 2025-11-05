import { RealtimeUpdate } from '../types/stats';

type RealtimeCallback = (update: RealtimeUpdate) => void;

export class RealtimeService {
  private eventSource: EventSource | null = null;
  private webSocket: WebSocket | null = null;
  private listeners: Set<RealtimeCallback> = new Set();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private mockInterval: number | null = null;

  connect(url?: string): void {
    const realtimeUrl = url || import.meta.env.VITE_REALTIME_URL;
    
    if (!realtimeUrl) {
      console.warn('No realtime URL configured, using mock data');
      this.startMockUpdates();
      return;
    }

    if (realtimeUrl.startsWith('ws://') || realtimeUrl.startsWith('wss://')) {
      this.connectWebSocket(realtimeUrl);
    } else {
      this.connectEventSource(realtimeUrl);
    }
  }

  private connectWebSocket(url: string): void {
    try {
      this.webSocket = new WebSocket(url);

      this.webSocket.onopen = () => {
        console.log('WebSocket connected');
        this.reconnectAttempts = 0;
      };

      this.webSocket.onmessage = (event) => {
        try {
          const update: RealtimeUpdate = JSON.parse(event.data);
          this.notifyListeners(update);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      this.webSocket.onerror = (error) => {
        console.error('WebSocket error:', error);
      };

      this.webSocket.onclose = () => {
        console.log('WebSocket closed');
        this.handleReconnect(() => this.connectWebSocket(url));
      };
    } catch (error) {
      console.error('Error creating WebSocket:', error);
      this.startMockUpdates();
    }
  }

  private connectEventSource(url: string): void {
    try {
      this.eventSource = new EventSource(url);

      this.eventSource.onopen = () => {
        console.log('EventSource connected');
        this.reconnectAttempts = 0;
      };

      this.eventSource.onmessage = (event) => {
        try {
          const update: RealtimeUpdate = JSON.parse(event.data);
          this.notifyListeners(update);
        } catch (error) {
          console.error('Error parsing EventSource message:', error);
        }
      };

      this.eventSource.onerror = (error) => {
        console.error('EventSource error:', error);
        this.eventSource?.close();
        this.handleReconnect(() => this.connectEventSource(url));
      };
    } catch (error) {
      console.error('Error creating EventSource:', error);
      this.startMockUpdates();
    }
  }

  private handleReconnect(reconnectFn: () => void): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
      console.log(`Attempting to reconnect in ${delay}ms (attempt ${this.reconnectAttempts})`);
      setTimeout(reconnectFn, delay);
    } else {
      console.warn('Max reconnect attempts reached, falling back to mock updates');
      this.startMockUpdates();
    }
  }

  private startMockUpdates(): void {
    if (this.mockInterval) return;

    this.mockInterval = window.setInterval(() => {
      const updateTypes: Array<'traffic' | 'quota' | 'rule'> = ['traffic', 'quota', 'rule'];
      const randomType = updateTypes[Math.floor(Math.random() * updateTypes.length)];
      
      const update: RealtimeUpdate = {
        type: randomType,
        data: this.generateMockData(randomType),
        timestamp: new Date().toISOString(),
      };

      this.notifyListeners(update);
    }, 3000);
  }

  private generateMockData(type: 'traffic' | 'quota' | 'rule') {
    switch (type) {
      case 'traffic':
        return {
          timestamp: new Date().toISOString(),
          requests: Math.floor(Math.random() * 1000) + 500,
          bandwidth: Math.floor(Math.random() * 10000) + 5000,
          errors: Math.floor(Math.random() * 50),
        };
      case 'quota':
        return {
          label: ['API Requests', 'Bandwidth', 'Storage', 'Rate Limit'][Math.floor(Math.random() * 4)],
          used: Math.floor(Math.random() * 80000) + 10000,
          total: 100000,
          percentage: Math.floor(Math.random() * 100),
        };
      case 'rule':
        return {
          id: String(Math.floor(Math.random() * 8) + 1),
          name: ['Rate Limiting', 'CORS Policy', 'Auth Check'][Math.floor(Math.random() * 3)],
          hits: Math.floor(Math.random() * 5000) + 1000,
          status: 'active' as const,
        };
    }
  }

  subscribe(callback: RealtimeCallback): () => void {
    this.listeners.add(callback);
    return () => {
      this.listeners.delete(callback);
    };
  }

  private notifyListeners(update: RealtimeUpdate): void {
    this.listeners.forEach(callback => {
      try {
        callback(update);
      } catch (error) {
        console.error('Error in realtime listener:', error);
      }
    });
  }

  disconnect(): void {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
    if (this.webSocket) {
      this.webSocket.close();
      this.webSocket = null;
    }
    if (this.mockInterval) {
      clearInterval(this.mockInterval);
      this.mockInterval = null;
    }
    this.listeners.clear();
  }
}

export const realtimeService = new RealtimeService();
