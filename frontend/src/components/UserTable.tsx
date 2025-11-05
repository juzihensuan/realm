import React from 'react';
import { User } from '../types';

interface UserTableProps {
  users: User[];
  onView: (user: User) => void;
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
}

const UserTable: React.FC<UserTableProps> = ({ users, onView, onEdit, onDelete }) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <table className="user-table">
      <thead>
        <tr>
          <th>Username</th>
          <th>Email</th>
          <th>Role</th>
          <th>Status</th>
          <th>Quota</th>
          <th>Rate Limit</th>
          <th>Created</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {users.length === 0 ? (
          <tr>
            <td colSpan={8} className="no-data">No users found</td>
          </tr>
        ) : (
          users.map((user) => (
            <tr key={user.id}>
              <td>{user.username}</td>
              <td>{user.email}</td>
              <td>
                <span className={`badge badge-${user.role}`}>{user.role}</span>
              </td>
              <td>
                <span className={`badge badge-${user.status}`}>{user.status}</span>
              </td>
              <td>{user.quota || '-'}</td>
              <td>{user.rate_limit || '-'}</td>
              <td>{formatDate(user.created_at)}</td>
              <td className="actions">
                <button onClick={() => onView(user)} className="btn btn-small btn-info">
                  View
                </button>
                <button onClick={() => onEdit(user)} className="btn btn-small btn-primary">
                  Edit
                </button>
                <button onClick={() => onDelete(user)} className="btn btn-small btn-danger">
                  Delete
                </button>
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  );
};

export default UserTable;
