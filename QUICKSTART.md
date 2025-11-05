# Quick Start Guide

## Getting Started in 3 Steps

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm run dev
```

The dashboard will open automatically at `http://localhost:3000`

### 3. View the Dashboard

You'll see:
- 4 overview cards with key metrics
- Traffic statistics chart (line chart)
- Quota usage chart (bar chart)  
- Active rules chart (pie chart)
- Real-time updates every 3 seconds (mock data)
- Auto-refresh every 30 seconds

## What You're Seeing

The dashboard is currently running with **mock data**. This allows you to see all features working without a backend API.

## Next Steps

### Connect to Real API

1. Create `.env` file:
```env
VITE_API_BASE_URL=http://your-api-url/api
VITE_REALTIME_URL=ws://your-api-url/realtime
```

2. Restart the dev server:
```bash
npm run dev
```

The dashboard will automatically try to connect to your API. If the connection fails, it falls back to mock data.

### Required API Endpoints

Your backend should implement:

- `GET /api/stats` - Complete statistics
- `GET /api/stats/traffic?hours=24` - Traffic history
- `GET /api/stats/quota` - Quota usage
- `GET /api/stats/rules` - Active rules

See `README.md` for detailed API specifications.

### Real-time Connection

For real-time updates, implement either:

**WebSocket**: `ws://your-server/realtime`
```javascript
// Send JSON messages in this format:
{
  "type": "traffic" | "quota" | "rule",
  "data": { /* update data */ },
  "timestamp": "2024-01-01T12:00:00Z"
}
```

**OR**

**Server-Sent Events**: `http://your-server/events`
```
event: message
data: {"type": "traffic", "data": {...}, "timestamp": "..."}
```

## Production Build

```bash
npm run build
```

Output will be in the `dist/` folder. Serve it with any static file server.

## Need Help?

Check the full documentation:
- `README.md` - Complete documentation
- `IMPLEMENTATION.md` - Implementation details
- `.env.example` - Configuration examples

## Common Issues

**Port already in use?**
```bash
# Vite will automatically try another port
# or specify a different port:
npx vite --port 3001
```

**Charts not showing?**
- Check browser console for errors
- Verify React and ECharts are installed
- Try clearing npm cache: `rm -rf node_modules && npm install`

**Types errors?**
```bash
npm run type-check
```
