export const APP_CONFIG = {
  name: import.meta.env.VITE_APP_TITLE || 'Frontend App',
  version: '0.1.0',
  api: {
    baseURL: import.meta.env.VITE_API_BASE_URL,
    timeout: parseInt(import.meta.env.VITE_API_TIMEOUT) || 30000
  },
  auth: {
    tokenKey: 'token',
    refreshTokenKey: 'refresh_token',
    userKey: 'user'
  },
  localStorage: {
    themeKey: 'theme',
    localeKey: 'locale',
    sidebarKey: 'sidebarCollapsed'
  },
  pagination: {
    pageSize: 10,
    pageSizes: [10, 20, 50, 100]
  },
  dateFormat: 'YYYY-MM-DD',
  dateTimeFormat: 'YYYY-MM-DD HH:mm:ss'
}
