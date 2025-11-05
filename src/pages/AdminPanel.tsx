import { useAuth } from '../context/AuthContext'

export const AdminPanel = () => {
  const { user } = useAuth()

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{
        backgroundColor: 'white',
        padding: '2rem',
        borderRadius: '8px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        <h2 style={{ marginTop: 0 }}>Admin Panel</h2>
        <p style={{ color: '#666' }}>
          Welcome to the admin panel, {user?.username}!
        </p>
        
        <div style={{
          backgroundColor: '#fff3cd',
          padding: '1rem',
          borderRadius: '4px',
          marginTop: '1.5rem',
          border: '1px solid #ffc107'
        }}>
          <strong>Admin Access:</strong> You have administrative privileges to manage the system.
        </div>

        <div style={{ marginTop: '2rem' }}>
          <h3>Admin Features</h3>
          <ul>
            <li>User Management (placeholder)</li>
            <li>System Settings (placeholder)</li>
            <li>Reports & Analytics (placeholder)</li>
            <li>Audit Logs (placeholder)</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
