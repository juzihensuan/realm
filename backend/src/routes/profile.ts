import { Router, Request, Response } from 'express';
import { User, UserProfile, UpdateProfileRequest, ChangePasswordRequest, QuotaStatus } from '../types/user';
import { getRateLimitData } from '../middleware/rateLimiter';

const router = Router();

const users: Map<string, User> = new Map();
const apiCallCounts: Map<string, { count: number; resetAt: Date }> = new Map();
const storageUsage: Map<string, number> = new Map();

users.set('user-1', {
  id: 'user-1',
  email: 'user@example.com',
  username: 'johndoe',
  fullName: 'John Doe',
  password: 'password123',
  bio: 'Software developer passionate about building great products',
  avatar: 'https://ui-avatars.com/api/?name=John+Doe&background=0D8ABC&color=fff',
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date()
});

apiCallCounts.set('user-1', {
  count: 450,
  resetAt: new Date(Date.now() + 3600000)
});

storageUsage.set('user-1', 2.5);

const getUserFromRequest = (req: Request): string => {
  return (req.headers['x-user-id'] as string) || 'user-1';
};

const convertToUserProfile = (user: User): UserProfile => {
  const { password, ...profile } = user;
  return profile;
};

router.get('/profile', (req: Request, res: Response) => {
  try {
    const userId = getUserFromRequest(req);
    const user = users.get(userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(convertToUserProfile(user));
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

router.put('/profile', (req: Request, res: Response) => {
  try {
    const userId = getUserFromRequest(req);
    const user = users.get(userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const updates: UpdateProfileRequest = req.body;

    if (updates.username !== undefined) {
      const existingUser = Array.from(users.values()).find(
        u => u.username === updates.username && u.id !== userId
      );
      if (existingUser) {
        return res.status(400).json({ error: 'Username already taken' });
      }
      user.username = updates.username;
    }

    if (updates.fullName !== undefined) {
      user.fullName = updates.fullName;
    }

    if (updates.bio !== undefined) {
      user.bio = updates.bio;
    }

    if (updates.avatar !== undefined) {
      user.avatar = updates.avatar;
    }

    user.updatedAt = new Date();
    users.set(userId, user);

    res.json({
      message: 'Profile updated successfully',
      profile: convertToUserProfile(user)
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

router.post('/change-password', (req: Request, res: Response) => {
  try {
    const userId = getUserFromRequest(req);
    const user = users.get(userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { currentPassword, newPassword }: ChangePasswordRequest = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current password and new password are required' });
    }

    if (user.password !== currentPassword) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ error: 'New password must be at least 8 characters long' });
    }

    user.password = newPassword;
    user.updatedAt = new Date();
    users.set(userId, user);

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to change password' });
  }
});

router.get('/quota', (req: Request, res: Response) => {
  try {
    const userId = getUserFromRequest(req);
    const user = users.get(userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const apiCallData = apiCallCounts.get(userId) || {
      count: 0,
      resetAt: new Date(Date.now() + 3600000)
    };

    const storage = storageUsage.get(userId) || 0;
    const rateLimitData = getRateLimitData(userId);

    const quota: QuotaStatus = {
      userId,
      apiCalls: {
        current: apiCallData.count,
        limit: 1000,
        resetAt: apiCallData.resetAt
      },
      storage: {
        used: storage,
        limit: 10,
        unit: 'GB'
      },
      rateLimits: {
        requestsPerMinute: {
          current: rateLimitData.minute.count,
          limit: 60
        },
        requestsPerHour: {
          current: rateLimitData.hour.count,
          limit: 1000
        }
      }
    };

    res.json(quota);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch quota information' });
  }
});

export default router;
