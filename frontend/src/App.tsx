import { useState, useEffect } from 'react';

function App() {
  const [health, setHealth] = useState<{ status: string; database: string } | null>(null);
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';

  useEffect(() => {
    fetch(`${apiUrl}/health`)
      .then((res) => res.json())
      .then((data) => setHealth(data))
      .catch((error) => console.error('Health check failed:', error));
  }, [apiUrl]);

  return (
    <div style={{ padding: '2rem', fontFamily: 'system-ui, sans-serif' }}>
      <h1>Welcome to MyApp</h1>
      <div>
        <h2>Backend Health Check</h2>
        {health ? (
          <div>
            <p>Status: {health.status}</p>
            <p>Database: {health.database}</p>
          </div>
        ) : (
          <p>Loading...</p>
        )}
      </div>
    </div>
  );
}

export default App;
