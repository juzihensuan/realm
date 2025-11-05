import { Link } from 'react-router-dom'

export const Unauthorized = () => {
  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: 'calc(100vh - 80px)'
    }}>
      <div style={{
        backgroundColor: 'white',
        padding: '2rem',
        borderRadius: '8px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        textAlign: 'center',
        maxWidth: '500px'
      }}>
        <h1 style={{ color: '#dc3545', marginTop: 0 }}>403</h1>
        <h2 style={{ marginBottom: '1rem' }}>Unauthorized Access</h2>
        <p style={{ color: '#666', marginBottom: '1.5rem' }}>
          You don't have permission to access this page.
        </p>
        <Link 
          to="/dashboard"
          style={{
            padding: '0.75rem 1.5rem',
            backgroundColor: '#007bff',
            color: 'white',
            textDecoration: 'none',
            borderRadius: '4px',
            display: 'inline-block'
          }}
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  )
}
