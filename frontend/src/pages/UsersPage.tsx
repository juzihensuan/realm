import React, { useState, useEffect } from 'react';
import { userAPI } from '../services/api';
import { User, CreateUserRequest, UpdateUserRequest } from '../types';
import UserTable from '../components/UserTable';
import Pagination from '../components/Pagination';
import Modal from '../components/Modal';
import UserForm from '../components/UserForm';
import { useAuth } from '../contexts/AuthContext';

const UsersPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const { logout } = useAuth();

  const limit = 10;

  const loadUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await userAPI.getUsers(page, limit, search);
      setUsers(response.data);
      setTotalPages(response.totalPages);
      setTotal(response.total);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [page, search]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  const handleCreateUser = async (userData: CreateUserRequest) => {
    await userAPI.createUser(userData);
    setIsCreateModalOpen(false);
    loadUsers();
  };

  const handleUpdateUser = async (userData: UpdateUserRequest) => {
    if (selectedUser) {
      await userAPI.updateUser(selectedUser.id, userData);
      setIsEditModalOpen(false);
      setSelectedUser(null);
      loadUsers();
    }
  };

  const handleDeleteUser = async (user: User) => {
    if (window.confirm(`Are you sure you want to delete ${user.username}?`)) {
      try {
        await userAPI.deleteUser(user.id);
        loadUsers();
      } catch (err: any) {
        alert(err.response?.data?.error || 'Failed to delete user');
      }
    }
  };

  const handleViewUser = (user: User) => {
    setSelectedUser(user);
    setIsViewModalOpen(true);
  };

  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setIsEditModalOpen(true);
  };

  return (
    <div className="users-page">
      <div className="page-header">
        <h1>User Management</h1>
        <button onClick={logout} className="btn btn-secondary">
          Logout
        </button>
      </div>

      <div className="users-controls">
        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text"
            placeholder="Search by email or username..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="search-input"
          />
          <button type="submit" className="btn btn-primary">
            Search
          </button>
          {search && (
            <button
              type="button"
              onClick={() => {
                setSearchInput('');
                setSearch('');
                setPage(1);
              }}
              className="btn btn-secondary"
            >
              Clear
            </button>
          )}
        </form>

        <button onClick={() => setIsCreateModalOpen(true)} className="btn btn-success">
          Create User
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {loading ? (
        <div className="loading">Loading users...</div>
      ) : (
        <>
          <div className="users-info">
            Total users: {total} {search && `(filtered)`}
          </div>
          
          <UserTable
            users={users}
            onView={handleViewUser}
            onEdit={handleEditUser}
            onDelete={handleDeleteUser}
          />

          {totalPages > 1 && (
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          )}
        </>
      )}

      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create New User"
      >
        <UserForm
          onSubmit={handleCreateUser}
          onCancel={() => setIsCreateModalOpen(false)}
        />
      </Modal>

      <Modal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedUser(null);
        }}
        title="Edit User"
      >
        {selectedUser && (
          <UserForm
            user={selectedUser}
            onSubmit={handleUpdateUser}
            onCancel={() => {
              setIsEditModalOpen(false);
              setSelectedUser(null);
            }}
          />
        )}
      </Modal>

      <Modal
        isOpen={isViewModalOpen}
        onClose={() => {
          setIsViewModalOpen(false);
          setSelectedUser(null);
        }}
        title="User Details"
      >
        {selectedUser && (
          <div className="user-details">
            <div className="detail-row">
              <strong>ID:</strong> {selectedUser.id}
            </div>
            <div className="detail-row">
              <strong>Username:</strong> {selectedUser.username}
            </div>
            <div className="detail-row">
              <strong>Email:</strong> {selectedUser.email}
            </div>
            <div className="detail-row">
              <strong>Role:</strong> <span className={`badge badge-${selectedUser.role}`}>{selectedUser.role}</span>
            </div>
            <div className="detail-row">
              <strong>Status:</strong> <span className={`badge badge-${selectedUser.status}`}>{selectedUser.status}</span>
            </div>
            <div className="detail-row">
              <strong>Quota:</strong> {selectedUser.quota || 'Not set'}
            </div>
            <div className="detail-row">
              <strong>Rate Limit:</strong> {selectedUser.rate_limit || 'Not set'}
            </div>
            <div className="detail-row">
              <strong>Created:</strong> {new Date(selectedUser.created_at).toLocaleString()}
            </div>
            <div className="detail-row">
              <strong>Updated:</strong> {new Date(selectedUser.updated_at).toLocaleString()}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default UsersPage;
