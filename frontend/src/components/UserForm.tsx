import React, { useState, useEffect } from 'react';
import { User, UserRole, UserStatus, CreateUserRequest, UpdateUserRequest } from '../types';

interface UserFormProps {
  user?: User;
  onSubmit: (data: CreateUserRequest | UpdateUserRequest) => Promise<void>;
  onCancel: () => void;
}

const UserForm: React.FC<UserFormProps> = ({ user, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    email: user?.email || '',
    username: user?.username || '',
    password: '',
    role: user?.role || UserRole.USER,
    status: user?.status || UserStatus.ACTIVE,
    quota: user?.quota?.toString() || '',
    rate_limit: user?.rate_limit?.toString() || ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data: any = {
        email: formData.email,
        username: formData.username,
        role: formData.role,
        status: formData.status
      };

      if (formData.quota) data.quota = parseInt(formData.quota);
      if (formData.rate_limit) data.rate_limit = parseInt(formData.rate_limit);
      
      if (!user && formData.password) {
        data.password = formData.password;
      }

      await onSubmit(data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="user-form">
      {error && <div className="error-message">{error}</div>}
      
      <div className="form-group">
        <label htmlFor="email">Email *</label>
        <input
          type="email"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          required
          disabled={loading}
        />
      </div>

      <div className="form-group">
        <label htmlFor="username">Username *</label>
        <input
          type="text"
          id="username"
          name="username"
          value={formData.username}
          onChange={handleChange}
          required
          disabled={loading}
        />
      </div>

      {!user && (
        <div className="form-group">
          <label htmlFor="password">Password *</label>
          <input
            type="password"
            id="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
            disabled={loading}
          />
        </div>
      )}

      <div className="form-group">
        <label htmlFor="role">Role *</label>
        <select
          id="role"
          name="role"
          value={formData.role}
          onChange={handleChange}
          required
          disabled={loading}
        >
          <option value={UserRole.USER}>User</option>
          <option value={UserRole.MODERATOR}>Moderator</option>
          <option value={UserRole.ADMIN}>Admin</option>
        </select>
      </div>

      {user && (
        <div className="form-group">
          <label htmlFor="status">Status *</label>
          <select
            id="status"
            name="status"
            value={formData.status}
            onChange={handleChange}
            required
            disabled={loading}
          >
            <option value={UserStatus.ACTIVE}>Active</option>
            <option value={UserStatus.INACTIVE}>Inactive</option>
            <option value={UserStatus.SUSPENDED}>Suspended</option>
          </select>
        </div>
      )}

      <div className="form-group">
        <label htmlFor="quota">Quota</label>
        <input
          type="number"
          id="quota"
          name="quota"
          value={formData.quota}
          onChange={handleChange}
          disabled={loading}
          placeholder="Optional"
        />
      </div>

      <div className="form-group">
        <label htmlFor="rate_limit">Rate Limit</label>
        <input
          type="number"
          id="rate_limit"
          name="rate_limit"
          value={formData.rate_limit}
          onChange={handleChange}
          disabled={loading}
          placeholder="Optional"
        />
      </div>

      <div className="form-actions">
        <button type="submit" disabled={loading} className="btn btn-primary">
          {loading ? 'Saving...' : user ? 'Update User' : 'Create User'}
        </button>
        <button type="button" onClick={onCancel} disabled={loading} className="btn btn-secondary">
          Cancel
        </button>
      </div>
    </form>
  );
};

export default UserForm;
