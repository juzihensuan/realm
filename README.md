# Admin User Management System

A full-stack application for managing users with role-based access control, quota management, and rate limiting.

## Features

- **User Management**: List, search, create, update, and delete users
- **Role-Based Access Control**: Admin-only access with frontend guards
- **User Roles**: Admin, Moderator, User
- **User Status**: Active, Inactive, Suspended
- **Quota & Rate Limit Management**: Assign and update user quotas and rate limits
- **Real-time Updates**: Operations succeed without page reloads
- **Responsive Design**: Modern UI with modals and pagination
- **JWT Authentication**: Secure token-based authentication

## Tech Stack

### Backend
- Node.js + Express
- TypeScript
- PostgreSQL
- JWT for authentication
- bcrypt for password hashing

### Frontend
- React 18
- TypeScript
- React Router for navigation
- Axios for API calls
- Vite for build tooling

## Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Setup Instructions

### 1. Database Setup

Create a PostgreSQL database:

```bash
psql -U postgres
CREATE DATABASE admin_users_db;
\q
```

### 2. Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file:
```bash
cp .env.example .env
```

4. Update the `.env` file with your configuration:
```env
PORT=3001
NODE_ENV=development
JWT_SECRET=your-secret-key-change-in-production
DATABASE_URL=postgresql://user:password@localhost:5432/admin_users_db
```

5. Start the backend server:
```bash
npm run dev
```

The backend will be available at `http://localhost:3001`

### 3. Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`

### 4. Create Initial Admin User

You'll need to create an initial admin user in the database:

```bash
psql -U postgres -d admin_users_db
```

```sql
INSERT INTO users (email, username, password, role, status) 
VALUES (
  'admin@example.com',
  'admin',
  '$2a$10$YourHashedPasswordHere',
  'admin',
  'active'
);
```

Or use the backend API to create the first admin user (you can temporarily remove authentication from the POST /api/users endpoint).

## Usage

### Login
1. Navigate to `http://localhost:3000/login`
2. Enter your admin credentials
3. You'll be redirected to the user management page

### User Management
- **List Users**: View all users with pagination
- **Search Users**: Search by email or username
- **View Details**: Click "View" to see full user information
- **Create User**: Click "Create User" and fill in the form
- **Edit User**: Click "Edit" to update user information, role, status, quota, or rate limit
- **Delete User**: Click "Delete" to remove a user (confirmation required)

### API Endpoints

#### Authentication
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user (requires authentication)

#### User Management (requires admin role)
- `GET /api/users` - List users (with pagination and search)
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create new user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user
- `PATCH /api/users/:id/role` - Update user role
- `PATCH /api/users/:id/quota` - Update user quota and rate limit

## Development

### Run Both Frontend and Backend

From the root directory:

```bash
npm install
npm run dev
```

### Build for Production

```bash
npm run build
```

This will build both frontend and backend.

### Start Production Server

```bash
npm start
```

## Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control
- Protected routes on both frontend and backend
- Token expiration (24 hours)
- CORS enabled for development

## Project Structure

```
.
├── backend/
│   ├── src/
│   │   ├── controllers/    # Request handlers
│   │   ├── middleware/     # Auth middleware
│   │   ├── models/         # Database models
│   │   ├── routes/         # API routes
│   │   ├── types/          # TypeScript types
│   │   └── index.ts        # Entry point
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── contexts/       # React contexts
│   │   ├── pages/          # Page components
│   │   ├── services/       # API services
│   │   ├── types/          # TypeScript types
│   │   ├── App.tsx         # Main app component
│   │   ├── main.tsx        # Entry point
│   │   └── styles.css      # Global styles
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
├── package.json
└── README.md
```

## License

MIT
