# Frontend Application

A modern frontend application built with Vue 3, Vite, Pinia, and Element Plus.

## Features

- ⚡️ **Vue 3 + Vite** - Lightning-fast development experience
- 🗂 **Vue Router** - Official routing with authentication guards
- 🍍 **Pinia** - Intuitive state management
- 🎨 **Element Plus** - Beautiful Vue 3 UI component library
- 🌐 **Vue I18n** - Internationalization support (English & Spanish)
- 🎭 **Theme Support** - Light and dark mode
- 🔐 **Authentication** - Complete auth flow with login/register
- 📡 **Axios** - HTTP client with interceptors
- 🛡️ **Route Guards** - Protected routes with authentication checks

## Project Structure

```
src/
├── assets/           # Static assets
├── components/       # Reusable components
├── config/           # Configuration files
│   └── i18n.js      # Internationalization setup
├── layouts/          # Layout components
│   ├── PublicLayout.vue
│   └── AuthenticatedLayout.vue
├── router/           # Vue Router configuration
│   └── index.js     # Routes and navigation guards
├── services/         # API services
│   ├── api.js       # Axios instance with interceptors
│   └── auth.js      # Authentication API calls
├── stores/           # Pinia stores
│   ├── auth.js      # Authentication state
│   └── theme.js     # Theme management
├── views/            # Page components
│   ├── auth/        # Authentication pages
│   ├── dashboard/   # Dashboard pages
│   ├── Home.vue
│   └── NotFound.vue
├── App.vue           # Root component
└── main.js           # Application entry point
```

## Getting Started

### Prerequisites

- Node.js 16+ and npm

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

## Environment Variables

The application uses environment-specific configuration files:

- `.env` - Default configuration
- `.env.development` - Development environment
- `.env.production` - Production environment

### Available Variables

```env
VITE_APP_TITLE=Frontend App
VITE_API_BASE_URL=http://localhost:3000/api
VITE_API_TIMEOUT=30000
```

## Authentication

The application includes a complete authentication system:

- **Login/Register** pages with form validation
- **Token-based authentication** stored in localStorage
- **Automatic token injection** via Axios interceptors
- **Protected routes** using Vue Router navigation guards
- **Auto-redirect** to login on 401 responses

### Authentication Flow

1. User logs in via `/login`
2. Token is stored in localStorage and Pinia store
3. Token is automatically added to all API requests
4. Protected routes check for valid token
5. Invalid/expired tokens redirect to login

## Routing

Routes are defined in `src/router/index.js` with the following structure:

- `/` - Public home page
- `/login` - Login page (guest only)
- `/register` - Register page (guest only)
- `/dashboard` - Protected dashboard (requires auth)
  - `/dashboard/profile` - User profile
  - `/dashboard/settings` - User settings

### Route Guards

```javascript
// Require authentication
meta: { requiresAuth: true }

// Guest only (redirect to dashboard if logged in)
meta: { guestOnly: true }
```

## State Management

### Auth Store

Manages authentication state and user data:

```javascript
const authStore = useAuthStore()

// Login
await authStore.login({ email, password })

// Logout
await authStore.logout()

// Check login status
authStore.isLoggedIn

// Get current user
authStore.currentUser
```

### Theme Store

Manages theme and UI preferences:

```javascript
const themeStore = useThemeStore()

// Toggle theme
themeStore.toggleTheme()

// Set specific theme
themeStore.setTheme('dark')

// Toggle sidebar
themeStore.toggleSidebar()
```

## Internationalization

Supports multiple languages using Vue I18n:

```javascript
// In template
{{ $t('common.welcome') }}

// In script
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
t('common.welcome')
```

Available languages:
- English (en)
- Spanish (es)

## API Integration

The API client is configured to work with a backend API:

```javascript
import api from '@/services/api'

// GET request
const response = await api.get('/endpoint')

// POST request
const response = await api.post('/endpoint', data)
```

### API Configuration

- Base URL: Configured via `VITE_API_BASE_URL`
- Timeout: 30 seconds (configurable)
- Auto token injection
- Error handling with interceptors

## Development

### Code Style

- Use Composition API with `<script setup>`
- Follow Vue 3 best practices
- Use Element Plus components
- Maintain consistent naming conventions

### Adding New Routes

1. Create view component in `src/views/`
2. Add route in `src/router/index.js`
3. Set appropriate meta fields for auth guards

### Adding New API Endpoints

1. Create service file in `src/services/`
2. Use the configured axios instance
3. Handle errors appropriately

## Building for Production

```bash
npm run build
```

The build output will be in the `dist/` directory.

### Production Considerations

- Assets are minified and optimized
- Source maps are generated for debugging
- Environment variables from `.env.production` are used
- API proxy is not available (direct API calls)

## License

MIT
