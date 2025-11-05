# Quick Start Guide

Get up and running with the frontend application in minutes.

## Installation

```bash
# Install dependencies
npm install
```

## Development

```bash
# Start development server
npm run dev
```

Visit `http://localhost:5173` in your browser.

## Build

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Overview

### Available Routes

- `/` - Home page (public)
- `/login` - Login page (guest only)
- `/register` - Register page (guest only)
- `/dashboard` - Dashboard (requires auth)
- `/dashboard/profile` - User profile (requires auth)
- `/dashboard/settings` - Settings (requires auth)

### Default Credentials

This is a frontend scaffold. The authentication is currently stubbed. To test:

1. Go to `/login`
2. Enter any email and password (6+ characters)
3. The app will simulate login (but won't actually authenticate with a backend)

### Environment Configuration

Edit `.env.development` for local development:

```env
VITE_APP_TITLE=Your App Name
VITE_API_BASE_URL=http://localhost:3000/api
VITE_API_TIMEOUT=30000
```

### Key Features to Test

1. **Routing**: Navigate between pages
2. **Auth Guards**: Try accessing `/dashboard` before login
3. **Theme**: Toggle light/dark mode in settings
4. **Language**: Switch between English and Spanish
5. **Sidebar**: Collapse/expand sidebar in dashboard
6. **Forms**: Test login and register forms with validation

### Project Structure

```
src/
├── components/      # Reusable components
├── composables/     # Composition functions
├── config/          # Configuration
├── layouts/         # Layout components
├── router/          # Route definitions
├── services/        # API services
├── stores/          # Pinia stores
├── utils/           # Utilities
└── views/           # Page components
```

### Common Tasks

#### Add a New Page

1. Create component in `src/views/`
2. Add route in `src/router/index.js`
3. Add navigation link in layout

#### Add a New API Endpoint

1. Create/update service in `src/services/`
2. Use in component with `try-catch`
3. Handle loading and error states

#### Add a Translation

1. Edit `src/config/i18n.js`
2. Add key to `messages.en` and `messages.es`
3. Use in template: `{{ $t('key') }}`

#### Create a Composable

1. Create file in `src/composables/`
2. Export function returning reactive values
3. Import and use in components

## Next Steps

- Read [DEVELOPMENT.md](./DEVELOPMENT.md) for detailed development guide
- Read [FEATURES.md](./FEATURES.md) for complete feature list
- Read [README.md](./README.md) for full documentation

## Need Help?

Check the documentation files:
- `README.md` - Project overview and API docs
- `DEVELOPMENT.md` - Development guidelines
- `FEATURES.md` - Feature documentation

## Backend Integration

To connect to a real backend API:

1. Update `VITE_API_BASE_URL` in `.env.development`
2. Implement actual API endpoints matching the service methods
3. Update auth service in `src/services/auth.js`
4. Test authentication flow

The API client is already configured with:
- Automatic token injection
- Error handling
- Request/response interceptors

Just point it to your backend and it should work!
