# Dashboard Analytics UI

A modern, real-time dashboard for monitoring traffic statistics, quota usage, and active rules.

## Features

- **Real-time Updates**: Automatic updates via WebSocket or Server-Sent Events (SSE)
- **Overview Cards**: Quick view of key metrics (Total Requests, Bandwidth, Error Rate, Active Rules)
- **Interactive Charts**: Built with ECharts for high-performance visualizations
  - Traffic Statistics: Line chart showing requests and errors over time
  - Quota Usage: Bar chart displaying usage percentages with color-coded thresholds
  - Active Rules: Pie chart showing distribution of rule hits
- **Responsive Design**: Mobile-friendly layout with Tailwind CSS
- **Periodic Refresh**: Fallback to periodic polling (30s default) when real-time connection unavailable
- **Mock Data**: Automatic fallback to mock data for development/demo purposes

## Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Fast build tool
- **ECharts** - Data visualization
- **Tailwind CSS** - Styling
- **WebSocket/SSE** - Real-time communication

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn/pnpm

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Development

The application will start on `http://localhost:3000` by default.

### Configuration

Create a `.env` file based on `.env.example`:

```env
VITE_API_BASE_URL=/api
VITE_REALTIME_URL=ws://localhost:3000/realtime
```

If no API or real-time URL is configured, the application will use mock data for demonstration.

## API Integration

### Stats API Endpoints

The dashboard expects the following API endpoints:

#### GET /api/stats
Returns aggregated dashboard statistics:
```json
{
  "totalRequests": 150000,
  "totalBandwidth": 50000000,
  "errorRate": 2.5,
  "activeRules": 8,
  "trafficHistory": [...],
  "quotaUsage": [...],
  "rules": [...]
}
```

#### GET /api/stats/traffic?hours=24
Returns traffic history:
```json
[
  {
    "timestamp": "2024-01-01T12:00:00Z",
    "requests": 1000,
    "bandwidth": 50000,
    "errors": 25
  }
]
```

#### GET /api/stats/quota
Returns quota usage:
```json
[
  {
    "label": "API Requests",
    "used": 75000,
    "total": 100000,
    "percentage": 75
  }
]
```

#### GET /api/stats/rules
Returns active rules:
```json
[
  {
    "id": "1",
    "name": "Rate Limiting",
    "hits": 15420,
    "status": "active"
  }
]
```

### Real-time Updates

The dashboard supports both WebSocket and Server-Sent Events (SSE) for real-time updates.

#### WebSocket Format
```json
{
  "type": "traffic" | "quota" | "rule",
  "data": { /* update data */ },
  "timestamp": "2024-01-01T12:00:00Z"
}
```

#### SSE Format
Same JSON structure sent as SSE message events.

## Architecture

```
src/
├── components/          # React components
│   ├── Dashboard.tsx    # Main dashboard component
│   ├── OverviewCard.tsx # Metric card component
│   ├── TrafficChart.tsx # Traffic visualization
│   ├── QuotaChart.tsx   # Quota visualization
│   └── ActiveRulesChart.tsx # Rules visualization
├── hooks/               # Custom React hooks
│   └── useDashboardData.ts # Data fetching & real-time logic
├── services/            # External services
│   ├── api.ts          # Stats API client
│   └── realtime.ts     # Real-time service (WebSocket/SSE)
├── types/              # TypeScript types
│   └── stats.ts        # Data type definitions
├── App.tsx             # Root component
├── main.tsx            # Application entry point
└── index.css           # Global styles
```

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checking

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

## License

MIT
