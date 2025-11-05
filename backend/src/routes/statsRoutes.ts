import { Router, Request, Response } from 'express';
import { getTrafficStats, getAvailableUsers, getAvailablePorts, regenerateMockData } from '../services/trafficService';
import { TrafficFilters } from '../types/traffic';

const router = Router();

router.get('/traffic', (req: Request, res: Response) => {
  try {
    const filters: TrafficFilters = {};

    if (req.query.user) {
      filters.user = req.query.user as string;
    }

    if (req.query.port) {
      filters.port = parseInt(req.query.port as string, 10);
    }

    if (req.query.startDate) {
      filters.startDate = req.query.startDate as string;
    }

    if (req.query.endDate) {
      filters.endDate = req.query.endDate as string;
    }

    const stats = getTrafficStats(filters);
    res.json(stats);
  } catch (error) {
    console.error('Error fetching traffic stats:', error);
    res.status(500).json({ error: 'Failed to fetch traffic statistics' });
  }
});

router.get('/users', (req: Request, res: Response) => {
  try {
    const users = getAvailableUsers();
    res.json({ users });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

router.get('/ports', (req: Request, res: Response) => {
  try {
    const ports = getAvailablePorts();
    res.json({ ports });
  } catch (error) {
    console.error('Error fetching ports:', error);
    res.status(500).json({ error: 'Failed to fetch ports' });
  }
});

router.post('/regenerate', (req: Request, res: Response) => {
  try {
    regenerateMockData();
    res.json({ message: 'Mock data regenerated successfully' });
  } catch (error) {
    console.error('Error regenerating mock data:', error);
    res.status(500).json({ error: 'Failed to regenerate mock data' });
  }
});

export default router;
