import { Request, Response } from 'express';
import { UserModel } from '../models/userModel';
import { CreateUserRequest, UpdateUserRequest, PaginatedResponse, User } from '../types';

export class UserController {
  static async getUsers(req: Request, res: Response) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = req.query.search as string;

      const { users, total } = await UserModel.findAll(page, limit, search);

      const response: PaginatedResponse<User> = {
        data: users,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      };

      res.json(response);
    } catch (error) {
      console.error('Get users error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async getUserById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const user = await UserModel.findById(id);

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json(user);
    } catch (error) {
      console.error('Get user by ID error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async createUser(req: Request, res: Response) {
    try {
      const userData: CreateUserRequest = req.body;

      if (!userData.email || !userData.username || !userData.password || !userData.role) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      const existingUser = await UserModel.findByEmail(userData.email);
      if (existingUser) {
        return res.status(409).json({ error: 'User with this email already exists' });
      }

      const user = await UserModel.create(userData);
      res.status(201).json(user);
    } catch (error: any) {
      console.error('Create user error:', error);
      if (error.code === '23505') {
        return res.status(409).json({ error: 'User with this email or username already exists' });
      }
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async updateUser(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const userData: UpdateUserRequest = req.body;

      const user = await UserModel.update(id, userData);

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json(user);
    } catch (error: any) {
      console.error('Update user error:', error);
      if (error.code === '23505') {
        return res.status(409).json({ error: 'Email or username already exists' });
      }
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async deleteUser(req: Request, res: Response) {
    try {
      const { id } = req.params;

      if (req.user?.userId === id) {
        return res.status(400).json({ error: 'Cannot delete your own account' });
      }

      const deleted = await UserModel.delete(id);

      if (!deleted) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.status(204).send();
    } catch (error) {
      console.error('Delete user error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async updateUserRole(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { role } = req.body;

      if (!role) {
        return res.status(400).json({ error: 'Role is required' });
      }

      const user = await UserModel.update(id, { role });

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json(user);
    } catch (error) {
      console.error('Update user role error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async updateUserQuota(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { quota, rate_limit } = req.body;

      const updateData: UpdateUserRequest = {};
      if (quota !== undefined) updateData.quota = quota;
      if (rate_limit !== undefined) updateData.rate_limit = rate_limit;

      const user = await UserModel.update(id, updateData);

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json(user);
    } catch (error) {
      console.error('Update user quota error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}
