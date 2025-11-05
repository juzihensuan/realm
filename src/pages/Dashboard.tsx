import { useAuth } from '../context/AuthContext'
import { Link } from 'react-router-dom'

export const Dashboard = () => {
  const { user } = useAuth()

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{
        backgroundColor: 'white',
        padding: '2rem',
        borderRadius: '8px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        marginBottom: '1.5rem'
      }}>
        <h2 style={{ marginTop: 0 }}>Welcome, {user?.username}!</h2>
        <p style={{ color: '#666', marginBottom: '1rem' }}>
          You are logged in as a <strong>{user?.role}</strong>.
        </p>
        
        <div style={{
          backgroundColor: '#f8f9fa',
          padding: '1rem',
          borderRadius: '4px',
          marginTop: '1rem'
        }}>
          <h3 style={{ marginTop: 0, fontSize: '1rem' }}>User Information:</h3>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            <li style={{ padding: '0.5rem 0', borderBottom: '1px solid #ddd' }}>
              <strong>User ID:</strong> {user?.id}
            </li>
            <li style={{ padding: '0.5rem 0', borderBottom: '1px solid #ddd' }}>
              <strong>Username:</strong> {user?.username}
            </li>
            <li style={{ padding: '0.5rem 0', borderBottom: '1px solid #ddd' }}>
              <strong>Email:</strong> {user?.email}
            </li>
            <li style={{ padding: '0.5rem 0', borderBottom: '1px solid #ddd' }}>
              <strong>Role:</strong> {user?.role}
            </li>
            <li style={{ padding: '0.5rem 0' }}>
              <strong>Member Since:</strong> {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
            </li>
          </ul>
        </div>
      </div>

      <div style={{
        backgroundColor: 'white',
        padding: '2rem',
        borderRadius: '8px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ marginTop: 0 }}>Quick Actions</h3>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <Link 
            to="/change-password"
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: '#007bff',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '4px',
              display: 'inline-block'
            }}
          >
            Change Password
          </Link>
          
          {user?.role === 'admin' && (
            <Link 
              to="/admin"
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: '#6c757d',
                color: 'white',
                textDecoration: 'none',
                borderRadius: '4px',
                display: 'inline-block'
              }}
            >
              Admin Panel
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
