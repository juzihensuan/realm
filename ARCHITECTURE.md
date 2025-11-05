# Architecture Documentation

## Overview

This is a full-stack application for monitoring and analyzing historical network traffic data. The application consists of a React frontend and an Express backend API.

## System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Frontend (React)                     │
│  ┌──────────────────────────────────────────────────┐   │
│  │  App.tsx - Main application component            │   │
│  │  ├─ FilterPanel - User/Port/Date filters         │   │
│  │  ├─ SummaryStats - Statistical overview          │   │
│  │  ├─ TrafficChart - Data visualization            │   │
│  │  └─ TrafficTable - Detailed records table        │   │
│  └──────────────────────────────────────────────────┘   │
│                          │                               │
│                          │ HTTP/REST                     │
│                          ▼                               │
│  ┌──────────────────────────────────────────────────┐   │
│  │          API Client (axios)                      │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
                           │
                           │ HTTP/REST
                           ▼
┌─────────────────────────────────────────────────────────┐
│                  Backend (Express API)                   │
│  ┌──────────────────────────────────────────────────┐   │
│  │  Routes (/api/stats)                             │   │
│  │  ├─ GET /traffic - Get filtered traffic data    │   │
│  │  ├─ GET /users - Get available users            │   │
│  │  ├─ GET /ports - Get available ports            │   │
│  │  └─ POST /regenerate - Regenerate mock data     │   │
│  └──────────────────────────────────────────────────┘   │
│                          │                               │
│                          ▼                               │
│  ┌──────────────────────────────────────────────────┐   │
│  │  TrafficService                                  │   │
│  │  - Filter traffic records                        │   │
│  │  - Calculate statistics                          │   │
│  │  - Generate mock data                            │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

## Component Details

### Frontend Components

#### 1. App.tsx
- Main application container
- Manages application state (filters, stats, loading, error)
- Orchestrates data fetching
- Handles CSV export

#### 2. FilterPanel
- User selection dropdown
- Port selection dropdown
- Date range pickers (start/end)
- Apply and reset filter actions
- Fetches available users and ports on mount

#### 3. SummaryStats
- Displays aggregate statistics
- Total records count
- Total bytes in/out
- Unique users count
- Animated loading states

#### 4. TrafficChart
- Line chart for bytes in/out over time
- Bar chart for connection counts
- Uses Recharts library
- Groups data by day for better visualization

#### 5. TrafficTable
- Paginated table of traffic records
- Shows all relevant fields
- 10 records per page
- Responsive design

### Backend Services

#### 1. TrafficService
- Generates mock traffic data
- Filters data by user, port, and date range
- Calculates summary statistics
- Provides available users and ports

#### 2. Stats Routes
- RESTful API endpoints
- Query parameter validation
- Error handling
- CORS enabled

## Data Model

### TrafficRecord
```typescript
{
  id: string;              // Unique identifier
  timestamp: string;       // ISO 8601 datetime
  user: string;            // Username
  port: number;            // Port number
  bytesIn: number;         // Incoming bytes
  bytesOut: number;        // Outgoing bytes
  protocol: string;        // Protocol (HTTP, HTTPS, SSH, etc.)
  sourceIp: string;        // Source IP address
  destinationIp: string;   // Destination IP address
}
```

## API Endpoints

### GET /api/stats/traffic
Returns filtered traffic records with summary statistics.

**Query Parameters:**
- `user` (optional): Filter by username
- `port` (optional): Filter by port number
- `startDate` (optional): ISO 8601 date string
- `endDate` (optional): ISO 8601 date string

**Response:**
```json
{
  "data": [TrafficRecord[]],
  "total": number,
  "filters": TrafficFilters,
  "summary": {
    "totalBytesIn": number,
    "totalBytesOut": number,
    "uniqueUsers": number,
    "uniquePorts": number
  }
}
```

### GET /api/stats/users
Returns list of available users.

### GET /api/stats/ports
Returns list of available ports.

### POST /api/stats/regenerate
Regenerates mock data (for development/demo purposes).

## State Management

The application uses React hooks for state management:
- `useState` for local component state
- `useEffect` for side effects (data fetching)
- `useCallback` for memoized callbacks

## Loading States

All components handle three states:
1. **Loading**: Skeleton/spinner UI
2. **Error**: Error message with retry option
3. **Success**: Rendered data

## Key Features

1. **Filtering**: Multi-dimensional filtering (user, port, time range)
2. **Visualization**: Charts for traffic patterns
3. **Export**: CSV export functionality
4. **Pagination**: Table pagination for large datasets
5. **Responsive**: Mobile-friendly design
6. **Error Handling**: Comprehensive error handling and user feedback
7. **Loading States**: Smooth UX with loading indicators

## Technology Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, Recharts, Axios, Vite
- **Backend**: Node.js, Express, TypeScript
- **Testing**: Vitest (frontend), Jest (backend)
- **Build**: Vite (frontend), tsc (backend)

## Performance Considerations

1. Data is grouped by day for charts to improve performance
2. Table pagination limits DOM size
3. Memoization with useMemo and useCallback
4. Lazy loading could be added for very large datasets
5. Backend could implement pagination for large result sets

## Future Enhancements

1. Real database integration (PostgreSQL/MongoDB)
2. Authentication and authorization
3. Real-time updates with WebSockets
4. Advanced filtering (IP ranges, protocol types)
5. Custom date range presets (Last 7 days, Last 30 days, etc.)
6. Data aggregation options (hourly, daily, weekly)
7. More chart types (pie charts, heatmaps)
8. Export to multiple formats (JSON, Excel)
9. Saved filter presets
10. Alert configuration for traffic thresholds
