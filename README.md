# Frontend Authentication Application

A complete authentication system built with React, TypeScript, and Vite.

## Features

- **User Registration**: Full registration form with validation
- **User Login**: Secure login with credential validation
- **Password Change**: Authenticated users can change their password
- **Session Management**: Token-based authentication with automatic refresh
- **Role-Based Access Control**: Different routes for different user roles (admin, user)
- **Protected Routes**: Routes that require authentication
- **Form Validation**: Client-side validation for all forms
- **Error Handling**: Comprehensive error handling for API calls
- **Secure Token Storage**: Tokens stored securely in localStorage

## Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing
- **Axios** - HTTP client with interceptors
- **Context API** - State management

## Project Structure

```
src/
├── components/       # Reusable components
│   ├── Layout.tsx
│   └── ProtectedRoute.tsx
├── context/         # React context providers
│   └── AuthContext.tsx
├── pages/           # Page components
│   ├── Login.tsx
│   ├── Register.tsx
│   ├── Dashboard.tsx
│   ├── ChangePassword.tsx
│   ├── AdminPanel.tsx
│   ├── Unauthorized.tsx
│   └── NotFound.tsx
├── services/        # API services
│   └── api.ts
├── types/           # TypeScript types
│   └── auth.ts
├── utils/           # Utility functions
│   ├── storage.ts
│   └── validation.ts
├── App.tsx          # Main app component
├── main.tsx         # Entry point
└── index.css        # Global styles
```

## Getting Started

### Prerequisites

- Node.js 16+ and npm/yarn

### Installation

```bash
npm install
```

### Environment Variables

Create a `.env` file in the root directory:

```
VITE_API_URL=http://localhost:8000/api
```

### Development

```bash
npm run dev
```

The app will be available at `http://localhost:3000`

### Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## API Integration

The frontend expects the following backend endpoints:

### Authentication Endpoints

- `POST /api/auth/register` - User registration
  - Body: `{ username, email, password, confirmPassword }`
  - Response: `{ user, tokens: { accessToken, refreshToken } }`

- `POST /api/auth/login` - User login
  - Body: `{ email, password }`
  - Response: `{ user, tokens: { accessToken, refreshToken } }`

- `POST /api/auth/logout` - User logout
  - Headers: `Authorization: Bearer {token}`

- `POST /api/auth/change-password` - Change password
  - Headers: `Authorization: Bearer {token}`
  - Body: `{ currentPassword, newPassword, confirmPassword }`

- `POST /api/auth/refresh` - Refresh access token
  - Body: `{ refreshToken }`
  - Response: `{ accessToken }`

- `GET /api/auth/me` - Get current user
  - Headers: `Authorization: Bearer {token}`
  - Response: `{ id, email, username, role, createdAt }`

## Features Detail

### Authentication Context

Manages global authentication state including:
- Current user information
- Authentication status
- Loading state
- Login/register/logout/changePassword functions

### Protected Routes

Components wrapped in `<ProtectedRoute>` require authentication.
Optional `allowedRoles` prop restricts access to specific user roles.

### Token Management

- Access tokens stored in localStorage
- Automatic token refresh on 401 responses
- Tokens cleared on logout or refresh failure
- Authorization header automatically added to requests

### Form Validation

All forms include:
- Real-time validation
- Clear error messages
- Disabled submit during processing
- Success/error feedback

### Role-Based Redirects

- Admin users redirect to `/admin` after login
- Regular users redirect to `/dashboard` after login
- Unauthorized role access redirects to `/unauthorized`

## Security Features

- Password validation (min 8 chars, uppercase, lowercase, number)
- Email format validation
- Username validation (alphanumeric and underscore only)
- Secure token storage
- Automatic token refresh
- Protected routes
- Role-based access control

## Routes

- `/` - Redirects to login
- `/login` - Login page
- `/register` - Registration page
- `/dashboard` - User dashboard (protected)
- `/change-password` - Password change form (protected)
- `/admin` - Admin panel (protected, admin only)
- `/unauthorized` - Unauthorized access page
- `*` - 404 Not Found page
