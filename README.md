# Profile Settings Application

A modern, full-stack web application for managing user profile settings, including profile information updates, password changes, and quota/rate-limit monitoring.

## Features

- **Profile Management**: Update username, full name, bio, and avatar
- **Password Change**: Secure password update with validation
- **Quota Monitoring**: View API usage, storage, and rate limits in real-time
- **Real-time Feedback**: Success and error notifications for all actions
- **Persistent Data**: All changes are saved and reflected immediately
- **Responsive Design**: Modern UI built with Tailwind CSS

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS** for styling
- **Fetch API** for backend communication

### Backend
- **Node.js** with Express
- **TypeScript** for type safety
- **CORS** enabled for cross-origin requests
- **Rate limiting** middleware

## Project Structure

```
.
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── components/      # React components
│   │   │   └── ProfileSettings.tsx
│   │   ├── services/        # API service layer
│   │   │   └── api.ts
│   │   ├── types/          # TypeScript type definitions
│   │   │   └── user.ts
│   │   ├── App.tsx         # Main App component
│   │   ├── main.tsx        # React entry point
│   │   └── index.css       # Global styles
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
│
├── backend/                 # Express backend API
│   ├── src/
│   │   ├── routes/         # API routes
│   │   │   └── profile.ts
│   │   ├── middleware/     # Express middleware
│   │   │   └── rateLimiter.ts
│   │   ├── types/         # TypeScript type definitions
│   │   │   └── user.ts
│   │   └── server.ts      # Express server setup
│   ├── package.json
│   └── tsconfig.json
│
└── README.md
```

## Getting Started

### Prerequisites
- Node.js 18+ and npm/yarn/pnpm

### Installation

1. **Install Backend Dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Install Frontend Dependencies**
   ```bash
   cd frontend
   npm install
   ```

### Running the Application

1. **Start the Backend Server** (runs on port 3001)
   ```bash
   cd backend
   npm run dev
   ```

2. **Start the Frontend Development Server** (runs on port 3000)
   ```bash
   cd frontend
   npm run dev
   ```

3. Open your browser and navigate to `http://localhost:3000`

## API Endpoints

### GET `/api/profile`
Fetch the current user's profile information.

**Response:**
```json
{
  "id": "user-1",
  "email": "user@example.com",
  "username": "johndoe",
  "fullName": "John Doe",
  "bio": "Software developer...",
  "avatar": "https://...",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-15T12:30:00.000Z"
}
```

### PUT `/api/profile`
Update user profile information.

**Request Body:**
```json
{
  "username": "newusername",
  "fullName": "New Name",
  "bio": "Updated bio",
  "avatar": "https://new-avatar-url.com"
}
```

**Response:**
```json
{
  "message": "Profile updated successfully",
  "profile": { ... }
}
```

### POST `/api/change-password`
Change user password.

**Request Body:**
```json
{
  "currentPassword": "oldpass123",
  "newPassword": "newpass123"
}
```

**Response:**
```json
{
  "message": "Password changed successfully"
}
```

### GET `/api/quota`
Fetch user's quota and rate limit status.

**Response:**
```json
{
  "userId": "user-1",
  "apiCalls": {
    "current": 450,
    "limit": 1000,
    "resetAt": "2024-01-15T14:00:00.000Z"
  },
  "storage": {
    "used": 2.5,
    "limit": 10,
    "unit": "GB"
  },
  "rateLimits": {
    "requestsPerMinute": {
      "current": 5,
      "limit": 60
    },
    "requestsPerHour": {
      "current": 120,
      "limit": 1000
    }
  }
}
```

## Features Implementation

### Profile Updates
- All profile fields are editable except email
- Username uniqueness is validated on the backend
- Changes persist immediately and are reflected in the UI
- Avatar preview updates in real-time

### Password Change
- Current password validation
- New password must be at least 8 characters
- Password confirmation matching
- Secure password handling on backend

### Quota & Rate Limits
- Visual progress bars with color coding (green/yellow/red)
- Real-time usage statistics
- Countdown timers for quota resets
- Refresh button to update status

### User Feedback
- Toast notifications for all actions
- Success (green) and error (red) messages
- Auto-dismiss after 5 seconds
- Manual dismiss option

## Building for Production

### Backend
```bash
cd backend
npm run build
npm start
```

### Frontend
```bash
cd frontend
npm run build
npm run preview
```

## Default Test User

The application comes with a pre-configured test user:
- **Email**: user@example.com
- **Username**: johndoe
- **Password**: password123

## Future Enhancements

- Database integration (PostgreSQL/MongoDB)
- User authentication with JWT
- Email verification
- Profile picture upload
- Two-factor authentication
- Activity logs
- Account deletion

## License

MIT
