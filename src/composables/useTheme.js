import { computed } from 'vue'
import { useThemeStore } from '@/stores/theme'

export function useTheme() {
  const themeStore = useThemeStore()

  const theme = computed(() => themeStore.currentTheme)
  const isDark = computed(() => themeStore.isDark)
  const sidebarCollapsed = computed(() => themeStore.sidebarCollapsed)

  const toggleTheme = () => {
    themeStore.toggleTheme()
  }

  const setTheme = (newTheme) => {
    themeStore.setTheme(newTheme)
  }

  const toggleSidebar = () => {
    themeStore.toggleSidebar()
  }

  return {
    theme,
    isDark,
    sidebarCollapsed,
    toggleTheme,
    setTheme,
    toggleSidebar
  }
}
