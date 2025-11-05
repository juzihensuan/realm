# Traffic History Application

A full-stack application for exploring historical traffic data with filters, charts, and export capabilities.

## Features

- 🔍 **Filters**: Filter traffic by user, port, and time range
- 📊 **Charts**: Visual representation of traffic data over time
- 📋 **Data Tables**: Detailed traffic logs in tabular format
- 💾 **Export**: Export filtered data to CSV
- ⚡ **Real-time Loading States**: Smooth UX with loading indicators
- 🎨 **Modern UI**: Clean, responsive interface

## Tech Stack

### Frontend
- React 18 with TypeScript
- Recharts for data visualization
- Tailwind CSS for styling
- Axios for API calls

### Backend
- Node.js with Express and TypeScript
- RESTful API with filtering capabilities
- Mock data generation for demo purposes

## Getting Started

### Prerequisites
- Node.js 16+ and npm

### Installation

```bash
# Install all dependencies
npm run install:all
```

### Development

```bash
# Run both frontend and backend in development mode
npm run dev

# Or run separately:
npm run dev:backend  # Backend on http://localhost:3001
npm run dev:frontend # Frontend on http://localhost:5173
```

### Production

```bash
# Build both frontend and backend
npm run build

# Start production server
npm start
```

## API Endpoints

### GET /api/stats/traffic

Get traffic data with optional filters.

**Query Parameters:**
- `user` (optional): Filter by username
- `port` (optional): Filter by port number
- `startDate` (optional): Start date for time range (ISO 8601)
- `endDate` (optional): End date for time range (ISO 8601)

**Response:**
```json
{
  "data": [
    {
      "id": "string",
      "timestamp": "ISO 8601 date",
      "user": "string",
      "port": number,
      "bytesIn": number,
      "bytesOut": number,
      "protocol": "string"
    }
  ],
  "total": number,
  "filters": {
    "user": "string",
    "port": number,
    "startDate": "ISO 8601 date",
    "endDate": "ISO 8601 date"
  }
}
```

## Project Structure

```
.
├── backend/           # Express API server
│   ├── src/
│   │   ├── routes/   # API routes
│   │   ├── services/ # Business logic
│   │   └── server.ts # Entry point
│   └── package.json
├── frontend/          # React application
│   ├── src/
│   │   ├── components/ # React components
│   │   ├── services/   # API clients
│   │   ├── types/      # TypeScript types
│   │   └── App.tsx     # Main component
│   └── package.json
└── package.json       # Root package
```

## License

MIT
