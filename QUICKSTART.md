# Quick Start Guide

## Prerequisites

- Node.js 16+ and npm installed
- Terminal/Command line access

## Installation & Running

### Option 1: Quick Start (Recommended)

```bash
# Install all dependencies for frontend and backend
npm run install:all

# Start both frontend and backend servers
npm run dev
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3001

### Option 2: Manual Start

If you prefer to run servers separately:

```bash
# Terminal 1 - Backend
cd backend
npm install
npm run dev

# Terminal 2 - Frontend
cd frontend
npm install
npm run dev
```

## Usage

1. **Open the Application**: Navigate to http://localhost:5173 in your browser

2. **Apply Filters**:
   - Select a user from the dropdown
   - Select a port number
   - Choose a date range
   - Click "Apply Filters"

3. **View Results**:
   - Summary statistics cards at the top
   - Traffic charts showing bytes in/out over time
   - Connection count bar chart
   - Detailed table with pagination

4. **Export Data**:
   - Click "Export to CSV" button to download filtered data

## API Testing

You can test the API directly:

```bash
# Get all traffic data
curl http://localhost:3001/api/stats/traffic

# Filter by user
curl "http://localhost:3001/api/stats/traffic?user=alice"

# Filter by port
curl "http://localhost:3001/api/stats/traffic?port=443"

# Get available users
curl http://localhost:3001/api/stats/users

# Get available ports
curl http://localhost:3001/api/stats/ports

# Health check
curl http://localhost:3001/health
```

## Features Demonstrated

✅ **Filters**: User, port, and time range filtering  
✅ **Charts**: Interactive line and bar charts  
✅ **Tables**: Paginated data tables with sorting  
✅ **Export**: CSV export functionality  
✅ **Loading States**: Skeleton loaders and spinners  
✅ **Error Handling**: Error messages with retry functionality  
✅ **Responsive Design**: Works on desktop and mobile  
✅ **API Integration**: Full REST API with query parameters  

## Troubleshooting

### Port Already in Use

If port 3001 or 5173 is already in use:

```bash
# Backend - Edit backend/.env
PORT=3002

# Frontend - Edit frontend/vite.config.ts
server: { port: 5174 }
```

### Backend Not Connecting

1. Ensure backend is running on port 3001
2. Check CORS settings in backend/src/server.ts
3. Verify no firewall blocking localhost connections

### No Data Showing

1. Check browser console for errors
2. Verify backend is running: http://localhost:3001/health
3. Check API response: http://localhost:3001/api/stats/traffic
4. Clear browser cache and reload

## Development

### Project Structure

```
traffic-history-app/
├── backend/              # Express API server
│   ├── src/
│   │   ├── routes/      # API route handlers
│   │   ├── services/    # Business logic
│   │   └── types/       # TypeScript types
│   └── package.json
├── frontend/             # React application
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── services/    # API clients
│   │   ├── types/       # TypeScript types
│   │   └── utils/       # Helper functions
│   └── package.json
└── package.json         # Root orchestration
```

### Running Tests

```bash
# Run all tests
npm test

# Backend tests only
npm run test:backend

# Frontend tests only
npm run test:frontend
```

### Building for Production

```bash
# Build both frontend and backend
npm run build

# Start production server
npm start
```

The frontend will be built to `frontend/dist` and backend to `backend/dist`.

## Next Steps

1. Explore different filter combinations
2. Export data and analyze in spreadsheet
3. Check the API endpoints documentation in README.md
4. Review ARCHITECTURE.md for system design details

Enjoy exploring your traffic history! 🚀
