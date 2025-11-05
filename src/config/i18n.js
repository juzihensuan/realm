import { createI18n } from 'vue-i18n'

const messages = {
  en: {
    common: {
      welcome: 'Welcome',
      login: 'Login',
      logout: 'Logout',
      register: 'Register',
      email: 'Email',
      password: 'Password',
      submit: 'Submit',
      cancel: 'Cancel',
      save: 'Save',
      delete: 'Delete',
      edit: 'Edit',
      search: 'Search',
      loading: 'Loading...',
      error: 'Error',
      success: 'Success'
    },
    nav: {
      home: 'Home',
      dashboard: 'Dashboard',
      profile: 'Profile',
      settings: 'Settings'
    },
    auth: {
      loginTitle: 'Sign in to your account',
      registerTitle: 'Create a new account',
      emailPlaceholder: 'Enter your email',
      passwordPlaceholder: 'Enter your password',
      rememberMe: 'Remember me',
      forgotPassword: 'Forgot password?',
      noAccount: "Don't have an account?",
      hasAccount: 'Already have an account?',
      loginSuccess: 'Login successful',
      logoutSuccess: 'Logout successful',
      loginError: 'Login failed. Please check your credentials.'
    },
    dashboard: {
      title: 'Dashboard',
      overview: 'Overview',
      statistics: 'Statistics'
    }
  },
  es: {
    common: {
      welcome: 'Bienvenido',
      login: 'Iniciar sesión',
      logout: 'Cerrar sesión',
      register: 'Registrarse',
      email: 'Correo electrónico',
      password: 'Contraseña',
      submit: 'Enviar',
      cancel: 'Cancelar',
      save: 'Guardar',
      delete: 'Eliminar',
      edit: 'Editar',
      search: 'Buscar',
      loading: 'Cargando...',
      error: 'Error',
      success: 'Éxito'
    },
    nav: {
      home: 'Inicio',
      dashboard: 'Panel',
      profile: 'Perfil',
      settings: 'Configuración'
    },
    auth: {
      loginTitle: 'Inicia sesión en tu cuenta',
      registerTitle: 'Crear una nueva cuenta',
      emailPlaceholder: 'Ingresa tu correo electrónico',
      passwordPlaceholder: 'Ingresa tu contraseña',
      rememberMe: 'Recuérdame',
      forgotPassword: '¿Olvidaste tu contraseña?',
      noAccount: '¿No tienes una cuenta?',
      hasAccount: '¿Ya tienes una cuenta?',
      loginSuccess: 'Inicio de sesión exitoso',
      logoutSuccess: 'Sesión cerrada exitosamente',
      loginError: 'Error al iniciar sesión. Verifica tus credenciales.'
    },
    dashboard: {
      title: 'Panel',
      overview: 'Resumen',
      statistics: 'Estadísticas'
    }
  }
}

const i18n = createI18n({
  legacy: false,
  locale: localStorage.getItem('locale') || 'en',
  fallbackLocale: 'en',
  messages
})

export default i18n
