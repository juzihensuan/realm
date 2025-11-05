import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

const createRuleSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  description: z.string().max(500).optional(),
  sourceHost: z.string().min(1, 'Source host is required'),
  sourcePort: z.number().int().min(1).max(65535),
  destHost: z.string().min(1, 'Destination host is required'),
  destPort: z.number().int().min(1).max(65535),
  protocol: z.enum(['TCP', 'UDP', 'BOTH']).default('TCP'),
});

const updateRuleSchema = createRuleSchema.partial();

router.use(authenticateToken);

router.get('/', async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;
    const rules = await prisma.forwardingRule.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    res.json(rules);
  } catch (error) {
    console.error('Error fetching rules:', error);
    res.status(500).json({ error: 'Failed to fetch forwarding rules' });
  }
});

router.get('/:id', async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId!;

    const rule = await prisma.forwardingRule.findFirst({
      where: { id, userId },
    });

    if (!rule) {
      return res.status(404).json({ error: 'Forwarding rule not found' });
    }

    res.json(rule);
  } catch (error) {
    console.error('Error fetching rule:', error);
    res.status(500).json({ error: 'Failed to fetch forwarding rule' });
  }
});

router.post('/', async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;
    const validatedData = createRuleSchema.parse(req.body);

    const rule = await prisma.forwardingRule.create({
      data: {
        ...validatedData,
        userId,
        enabled: false,
        status: 'STOPPED',
      },
    });

    res.status(201).json(rule);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: error.errors });
    }
    console.error('Error creating rule:', error);
    res.status(500).json({ error: 'Failed to create forwarding rule' });
  }
});

router.put('/:id', async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId!;
    const validatedData = updateRuleSchema.parse(req.body);

    const existingRule = await prisma.forwardingRule.findFirst({
      where: { id, userId },
    });

    if (!existingRule) {
      return res.status(404).json({ error: 'Forwarding rule not found' });
    }

    if (existingRule.enabled) {
      return res.status(400).json({ 
        error: 'Cannot edit a running rule. Please stop it first.' 
      });
    }

    const rule = await prisma.forwardingRule.update({
      where: { id },
      data: validatedData,
    });

    res.json(rule);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: error.errors });
    }
    console.error('Error updating rule:', error);
    res.status(500).json({ error: 'Failed to update forwarding rule' });
  }
});

router.delete('/:id', async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId!;

    const existingRule = await prisma.forwardingRule.findFirst({
      where: { id, userId },
    });

    if (!existingRule) {
      return res.status(404).json({ error: 'Forwarding rule not found' });
    }

    if (existingRule.enabled) {
      return res.status(400).json({ 
        error: 'Cannot delete a running rule. Please stop it first.' 
      });
    }

    await prisma.forwardingRule.delete({
      where: { id },
    });

    res.status(204).send();
  } catch (error) {
    console.error('Error deleting rule:', error);
    res.status(500).json({ error: 'Failed to delete forwarding rule' });
  }
});

router.post('/:id/start', async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId!;

    const existingRule = await prisma.forwardingRule.findFirst({
      where: { id, userId },
    });

    if (!existingRule) {
      return res.status(404).json({ error: 'Forwarding rule not found' });
    }

    if (existingRule.enabled) {
      return res.status(400).json({ error: 'Rule is already running' });
    }

    const rule = await prisma.forwardingRule.update({
      where: { id },
      data: {
        enabled: true,
        status: 'RUNNING',
      },
    });

    res.json(rule);
  } catch (error) {
    console.error('Error starting rule:', error);
    res.status(500).json({ error: 'Failed to start forwarding rule' });
  }
});

router.post('/:id/stop', async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId!;

    const existingRule = await prisma.forwardingRule.findFirst({
      where: { id, userId },
    });

    if (!existingRule) {
      return res.status(404).json({ error: 'Forwarding rule not found' });
    }

    if (!existingRule.enabled) {
      return res.status(400).json({ error: 'Rule is already stopped' });
    }

    const rule = await prisma.forwardingRule.update({
      where: { id },
      data: {
        enabled: false,
        status: 'STOPPED',
      },
    });

    res.json(rule);
  } catch (error) {
    console.error('Error stopping rule:', error);
    res.status(500).json({ error: 'Failed to stop forwarding rule' });
  }
});

export default router;
