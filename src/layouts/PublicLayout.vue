<template>
  <div class="public-layout">
    <header class="public-header">
      <div class="container">
        <div class="header-content">
          <h1 class="logo">{{ appTitle }}</h1>
          <nav class="nav">
            <router-link to="/">{{ $t('nav.home') }}</router-link>
            <router-link v-if="!isLoggedIn" to="/login">{{ $t('common.login') }}</router-link>
            <router-link v-if="!isLoggedIn" to="/register">{{ $t('common.register') }}</router-link>
            <router-link v-if="isLoggedIn" to="/dashboard">{{ $t('nav.dashboard') }}</router-link>
          </nav>
        </div>
      </div>
    </header>
    
    <main class="main-content">
      <slot />
    </main>
    
    <footer class="public-footer">
      <div class="container">
        <p>&copy; 2024 {{ appTitle }}. All rights reserved.</p>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const appTitle = import.meta.env.VITE_APP_TITLE
const isLoggedIn = computed(() => authStore.isLoggedIn)
</script>

<style scoped>
.public-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.public-header {
  background: #fff;
  border-bottom: 1px solid #e5e7eb;
  padding: 1rem 0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo {
  font-size: 1.5rem;
  font-weight: bold;
  color: #409eff;
  margin: 0;
}

.nav {
  display: flex;
  gap: 1.5rem;
}

.nav a {
  color: #606266;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.3s;
}

.nav a:hover,
.nav a.router-link-active {
  color: #409eff;
}

.main-content {
  flex: 1;
  padding: 2rem 0;
}

.public-footer {
  background: #f5f7fa;
  padding: 2rem 0;
  text-align: center;
  color: #909399;
  border-top: 1px solid #e5e7eb;
}
</style>
