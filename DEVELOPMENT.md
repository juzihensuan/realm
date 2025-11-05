# Development Guide

## Project Overview

This is a modern Vue 3 frontend application with a complete authentication system, state management, routing, and UI components.

## Tech Stack

- **Framework**: Vue 3 (Composition API)
- **Build Tool**: Vite
- **State Management**: Pinia
- **Router**: Vue Router 4
- **UI Library**: Element Plus
- **HTTP Client**: Axios
- **Internationalization**: Vue I18n
- **Styling**: CSS with custom properties

## Project Structure

```
src/
├── assets/              # Static assets (images, fonts, etc.)
├── components/          # Reusable Vue components
│   └── LoadingSpinner.vue
├── composables/         # Vue composables for shared logic
│   ├── useAuth.js      # Authentication composable
│   └── useTheme.js     # Theme management composable
├── config/              # Application configuration
│   ├── app.js          # App constants and settings
│   └── i18n.js         # i18n configuration and translations
├── layouts/             # Layout components
│   ├── AuthenticatedLayout.vue
│   └── PublicLayout.vue
├── router/              # Vue Router configuration
│   └── index.js        # Routes and navigation guards
├── services/            # API service layer
│   ├── api.js          # Axios instance and interceptors
│   └── auth.js         # Authentication API methods
├── stores/              # Pinia stores
│   ├── auth.js         # Authentication store
│   └── theme.js        # Theme store
├── utils/               # Utility functions
│   ├── storage.js      # LocalStorage helpers
│   └── validation.js   # Validation helpers
├── views/               # Page components
│   ├── auth/           # Authentication pages
│   │   ├── Login.vue
│   │   └── Register.vue
│   ├── dashboard/      # Dashboard pages
│   │   ├── Dashboard.vue
│   │   ├── Profile.vue
│   │   └── Settings.vue
│   ├── Home.vue
│   └── NotFound.vue
├── App.vue              # Root component
├── main.js              # Application entry point
└── style.css            # Global styles
```

## Getting Started

### Prerequisites

- Node.js 16 or higher
- npm 7 or higher

### Installation

```bash
npm install
```

### Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Building for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Key Features

### 1. Authentication System

The application includes a complete authentication flow:

- **Login**: `/login` - User authentication
- **Register**: `/register` - New user registration
- **Token Management**: Automatic token storage and injection
- **Protected Routes**: Route guards for authenticated pages
- **Auto Logout**: Automatic logout on token expiration

#### Using Authentication

```javascript
import { useAuth } from '@/composables/useAuth'

const { isAuthenticated, user, login, logout } = useAuth()

// Login
const result = await login({ email: 'user@example.com', password: 'password' })

// Check authentication status
if (isAuthenticated.value) {
  console.log('User is logged in:', user.value)
}

// Logout
await logout()
```

### 2. State Management (Pinia)

#### Auth Store

```javascript
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()

// State
authStore.user
authStore.token
authStore.isAuthenticated
authStore.loading

// Getters
authStore.isLoggedIn
authStore.currentUser
authStore.userRole

// Actions
await authStore.login(credentials)
await authStore.logout()
await authStore.register(userData)
await authStore.fetchCurrentUser()
```

#### Theme Store

```javascript
import { useThemeStore } from '@/stores/theme'

const themeStore = useThemeStore()

// State
themeStore.theme
themeStore.sidebarCollapsed

// Getters
themeStore.isDark
themeStore.currentTheme

// Actions
themeStore.toggleTheme()
themeStore.setTheme('dark')
themeStore.toggleSidebar()
themeStore.initTheme()
```

### 3. Routing

Routes are defined with meta fields for authentication:

```javascript
{
  path: '/dashboard',
  component: AuthenticatedLayout,
  meta: { requiresAuth: true },
  children: [...]
}
```

**Meta Fields:**
- `requiresAuth: true` - Requires authentication
- `guestOnly: true` - Only accessible to guests (redirects authenticated users)

### 4. API Integration

#### Making API Calls

```javascript
import api from '@/services/api'

// GET request
const response = await api.get('/users')

// POST request
const response = await api.post('/users', { name: 'John' })

// PUT request
const response = await api.put('/users/1', { name: 'Jane' })

// DELETE request
const response = await api.delete('/users/1')
```

#### API Features

- Automatic token injection
- Request/response interceptors
- Error handling
- Token refresh (if implemented)
- Automatic redirect on 401

### 5. Internationalization

```vue
<template>
  <!-- In template -->
  <h1>{{ $t('common.welcome') }}</h1>
</template>

<script setup>
// In script
import { useI18n } from 'vue-i18n'

const { t, locale } = useI18n()

console.log(t('common.welcome'))

// Change language
locale.value = 'es'
</script>
```

#### Adding New Translations

Edit `src/config/i18n.js` and add translations to the messages object.

### 6. Theme System

```javascript
import { useTheme } from '@/composables/useTheme'

const { theme, isDark, toggleTheme, setTheme } = useTheme()

// Toggle between light/dark
toggleTheme()

// Set specific theme
setTheme('dark')
```

## Development Guidelines

### Component Structure

```vue
<template>
  <!-- Template code -->
</template>

<script setup>
// Imports
import { ref, computed, onMounted } from 'vue'

// Props
const props = defineProps({
  // ...
})

// Emits
const emit = defineEmits(['update', 'delete'])

// Reactive state
const count = ref(0)

// Computed properties
const doubleCount = computed(() => count.value * 2)

// Methods
const increment = () => {
  count.value++
}

// Lifecycle hooks
onMounted(() => {
  // ...
})
</script>

<style scoped>
/* Component-specific styles */
</style>
```

### Creating New Pages

1. Create a new `.vue` file in `src/views/`
2. Add the route in `src/router/index.js`
3. Set appropriate meta fields for authentication
4. Use a layout component if needed

### Creating New API Services

1. Create a new file in `src/services/`
2. Import the axios instance from `@/services/api`
3. Export functions for each API endpoint

```javascript
import api from './api'

export const userService = {
  async getUsers() {
    const response = await api.get('/users')
    return response.data
  },
  
  async getUserById(id) {
    const response = await api.get(`/users/${id}`)
    return response.data
  }
}
```

### Creating Composables

Composables are reusable composition functions:

```javascript
import { ref, computed } from 'vue'

export function useCounter(initialValue = 0) {
  const count = ref(initialValue)
  
  const doubleCount = computed(() => count.value * 2)
  
  const increment = () => {
    count.value++
  }
  
  const decrement = () => {
    count.value--
  }
  
  return {
    count,
    doubleCount,
    increment,
    decrement
  }
}
```

## Environment Configuration

Create environment-specific files:

- `.env` - Default values
- `.env.development` - Development overrides
- `.env.production` - Production values

Access environment variables:

```javascript
const apiUrl = import.meta.env.VITE_API_BASE_URL
```

**Note**: Only variables prefixed with `VITE_` are exposed to the client.

## Best Practices

1. **Use Composition API**: Prefer `<script setup>` syntax
2. **Component Naming**: Use PascalCase for component names
3. **Props Validation**: Always define prop types
4. **Error Handling**: Use try-catch for async operations
5. **Loading States**: Show loading indicators for async operations
6. **Type Safety**: Use JSDoc comments for better IDE support
7. **Code Splitting**: Use dynamic imports for large components
8. **CSS Variables**: Use CSS custom properties for theming
9. **Accessibility**: Follow ARIA guidelines
10. **Performance**: Use computed properties instead of methods when possible

## Troubleshooting

### Build Errors

If you encounter build errors:

1. Clear node_modules: `rm -rf node_modules`
2. Clear package-lock.json: `rm package-lock.json`
3. Reinstall: `npm install`
4. Clear Vite cache: `rm -rf node_modules/.vite`

### Import Errors

Make sure to use the `@` alias for imports:

```javascript
// Correct
import Component from '@/components/Component.vue'

// Incorrect
import Component from '../components/Component.vue'
```

### CORS Issues

If you encounter CORS errors, configure the proxy in `vite.config.js`.

## Resources

- [Vue 3 Documentation](https://vuejs.org/)
- [Vite Documentation](https://vitejs.dev/)
- [Pinia Documentation](https://pinia.vuejs.org/)
- [Vue Router Documentation](https://router.vuejs.org/)
- [Element Plus Documentation](https://element-plus.org/)
- [Vue I18n Documentation](https://vue-i18n.intlify.dev/)
