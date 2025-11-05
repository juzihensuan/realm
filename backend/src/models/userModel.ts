import { query } from './database';
import { User, CreateUserRequest, UpdateUserRequest, UserRole, UserStatus } from '../types';
import bcrypt from 'bcryptjs';

export class UserModel {
  static async create(userData: CreateUserRequest): Promise<User> {
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    
    const result = await query(
      `INSERT INTO users (email, username, password, role, quota, rate_limit)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, email, username, role, status, quota, rate_limit, created_at, updated_at`,
      [userData.email, userData.username, hashedPassword, userData.role, userData.quota, userData.rate_limit]
    );
    
    return result.rows[0];
  }

  static async findByEmail(email: string): Promise<any> {
    const result = await query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );
    return result.rows[0];
  }

  static async findById(id: string): Promise<User | null> {
    const result = await query(
      `SELECT id, email, username, role, status, quota, rate_limit, created_at, updated_at
       FROM users WHERE id = $1`,
      [id]
    );
    return result.rows[0] || null;
  }

  static async findAll(page: number = 1, limit: number = 10, search?: string) {
    const offset = (page - 1) * limit;
    
    let queryText = `
      SELECT id, email, username, role, status, quota, rate_limit, created_at, updated_at
      FROM users
    `;
    let countQuery = 'SELECT COUNT(*) FROM users';
    const params: any[] = [];
    
    if (search) {
      queryText += ' WHERE email ILIKE $1 OR username ILIKE $1';
      countQuery += ' WHERE email ILIKE $1 OR username ILIKE $1';
      params.push(`%${search}%`);
    }
    
    queryText += ` ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);
    
    const [users, count] = await Promise.all([
      query(queryText, params),
      query(countQuery, search ? [`%${search}%`] : [])
    ]);
    
    return {
      users: users.rows,
      total: parseInt(count.rows[0].count)
    };
  }

  static async update(id: string, userData: UpdateUserRequest): Promise<User | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (userData.email !== undefined) {
      fields.push(`email = $${paramCount++}`);
      values.push(userData.email);
    }
    if (userData.username !== undefined) {
      fields.push(`username = $${paramCount++}`);
      values.push(userData.username);
    }
    if (userData.role !== undefined) {
      fields.push(`role = $${paramCount++}`);
      values.push(userData.role);
    }
    if (userData.quota !== undefined) {
      fields.push(`quota = $${paramCount++}`);
      values.push(userData.quota);
    }
    if (userData.rate_limit !== undefined) {
      fields.push(`rate_limit = $${paramCount++}`);
      values.push(userData.rate_limit);
    }
    if (userData.status !== undefined) {
      fields.push(`status = $${paramCount++}`);
      values.push(userData.status);
    }

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    const queryText = `
      UPDATE users
      SET ${fields.join(', ')}
      WHERE id = $${paramCount}
      RETURNING id, email, username, role, status, quota, rate_limit, created_at, updated_at
    `;

    const result = await query(queryText, values);
    return result.rows[0] || null;
  }

  static async delete(id: string): Promise<boolean> {
    const result = await query('DELETE FROM users WHERE id = $1', [id]);
    return result.rowCount !== null && result.rowCount > 0;
  }

  static async verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
  }
}
