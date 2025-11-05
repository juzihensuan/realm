import { getTrafficStats, getAvailableUsers, getAvailablePorts } from './trafficService';

describe('TrafficService', () => {
  describe('getTrafficStats', () => {
    it('should return all records when no filters are applied', () => {
      const result = getTrafficStats({});
      expect(result.data.length).toBeGreaterThan(0);
      expect(result.total).toBe(result.data.length);
    });

    it('should filter by user', () => {
      const users = getAvailableUsers();
      const testUser = users[0];
      const result = getTrafficStats({ user: testUser });
      
      expect(result.data.every(record => record.user === testUser)).toBe(true);
      expect(result.filters.user).toBe(testUser);
    });

    it('should filter by port', () => {
      const ports = getAvailablePorts();
      const testPort = ports[0];
      const result = getTrafficStats({ port: testPort });
      
      expect(result.data.every(record => record.port === testPort)).toBe(true);
      expect(result.filters.port).toBe(testPort);
    });

    it('should calculate summary statistics correctly', () => {
      const result = getTrafficStats({});
      
      expect(result.summary.totalBytesIn).toBeGreaterThan(0);
      expect(result.summary.totalBytesOut).toBeGreaterThan(0);
      expect(result.summary.uniqueUsers).toBeGreaterThan(0);
      expect(result.summary.uniquePorts).toBeGreaterThan(0);
    });
  });

  describe('getAvailableUsers', () => {
    it('should return array of users', () => {
      const users = getAvailableUsers();
      expect(Array.isArray(users)).toBe(true);
      expect(users.length).toBeGreaterThan(0);
    });
  });

  describe('getAvailablePorts', () => {
    it('should return array of ports', () => {
      const ports = getAvailablePorts();
      expect(Array.isArray(ports)).toBe(true);
      expect(ports.length).toBeGreaterThan(0);
    });
  });
});
