<template>
  <el-container class="authenticated-layout">
    <el-aside :width="sidebarCollapsed ? '64px' : '200px'" class="sidebar">
      <div class="sidebar-header">
        <h2 v-if="!sidebarCollapsed">{{ appTitle }}</h2>
        <h2 v-else>App</h2>
      </div>
      
      <el-menu
        :default-active="activeMenu"
        :collapse="sidebarCollapsed"
        router
        class="sidebar-menu"
      >
        <el-menu-item index="/dashboard">
          <el-icon><HomeFilled /></el-icon>
          <template #title>{{ $t('nav.dashboard') }}</template>
        </el-menu-item>
        
        <el-menu-item index="/dashboard/profile">
          <el-icon><User /></el-icon>
          <template #title>{{ $t('nav.profile') }}</template>
        </el-menu-item>
        
        <el-menu-item index="/dashboard/settings">
          <el-icon><Setting /></el-icon>
          <template #title>{{ $t('nav.settings') }}</template>
        </el-menu-item>
      </el-menu>
      
      <div class="sidebar-footer">
        <el-button
          :icon="sidebarCollapsed ? Expand : Fold"
          circle
          @click="toggleSidebar"
        />
      </div>
    </el-aside>
    
    <el-container>
      <el-header class="app-header">
        <div class="header-left">
          <h3 class="page-title">{{ pageTitle }}</h3>
        </div>
        
        <div class="header-right">
          <el-dropdown>
            <span class="user-dropdown">
              <el-icon><User /></el-icon>
              <span v-if="currentUser">{{ currentUser.name || currentUser.email }}</span>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="handleLogout">
                  <el-icon><SwitchButton /></el-icon>
                  {{ $t('common.logout') }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>
      
      <el-main class="app-main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useThemeStore } from '@/stores/theme'
import { ElMessage } from 'element-plus'
import {
  HomeFilled,
  User,
  Setting,
  Expand,
  Fold,
  SwitchButton
} from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const themeStore = useThemeStore()

const appTitle = import.meta.env.VITE_APP_TITLE
const sidebarCollapsed = computed(() => themeStore.sidebarCollapsed)
const activeMenu = computed(() => route.path)
const currentUser = computed(() => authStore.currentUser)
const pageTitle = computed(() => {
  return route.meta.title || route.name
})

const toggleSidebar = () => {
  themeStore.toggleSidebar()
}

const handleLogout = async () => {
  try {
    await authStore.logout()
    ElMessage.success('Logged out successfully')
    router.push('/login')
  } catch (error) {
    ElMessage.error('Logout failed')
  }
}
</script>

<style scoped>
.authenticated-layout {
  height: 100vh;
}

.sidebar {
  background: #304156;
  color: #fff;
  display: flex;
  flex-direction: column;
  transition: width 0.3s;
}

.sidebar-header {
  padding: 1rem;
  text-align: center;
  border-bottom: 1px solid #445063;
}

.sidebar-header h2 {
  margin: 0;
  font-size: 1.25rem;
  color: #fff;
}

.sidebar-menu {
  flex: 1;
  border: none;
  background: transparent;
}

.sidebar-footer {
  padding: 1rem;
  text-align: center;
  border-top: 1px solid #445063;
}

.app-header {
  background: #fff;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 1.5rem;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
}

.header-left .page-title {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: #303133;
  text-transform: capitalize;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.user-dropdown {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  transition: background-color 0.3s;
}

.user-dropdown:hover {
  background-color: #f5f7fa;
}

.app-main {
  background: #f0f2f5;
  padding: 1.5rem;
}

:deep(.el-menu) {
  background-color: transparent;
  border: none;
}

:deep(.el-menu-item) {
  color: rgba(255, 255, 255, 0.7);
}

:deep(.el-menu-item:hover),
:deep(.el-menu-item.is-active) {
  background-color: #409eff !important;
  color: #fff;
}
</style>
