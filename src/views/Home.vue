<template>
  <PublicLayout>
    <div class="home-page">
      <div class="container">
        <div class="hero">
          <h1>{{ $t('common.welcome') }}</h1>
          <p>A modern frontend application with Vue 3, Vite, and Element Plus</p>
          
          <div class="actions">
            <el-button v-if="!isLoggedIn" type="primary" size="large" @click="goToLogin">
              {{ $t('common.login') }}
            </el-button>
            <el-button v-if="!isLoggedIn" size="large" @click="goToRegister">
              {{ $t('common.register') }}
            </el-button>
            <el-button v-if="isLoggedIn" type="primary" size="large" @click="goToDashboard">
              {{ $t('nav.dashboard') }}
            </el-button>
          </div>
        </div>
        
        <div class="features">
          <div class="feature">
            <el-icon class="feature-icon" :size="40"><Folder /></el-icon>
            <h3>Vue 3 + Vite</h3>
            <p>Lightning-fast development with the latest Vue 3 Composition API and Vite build tool</p>
          </div>
          
          <div class="feature">
            <el-icon class="feature-icon" :size="40"><Lock /></el-icon>
            <h3>Authentication</h3>
            <p>Built-in authentication system with route guards and token management</p>
          </div>
          
          <div class="feature">
            <el-icon class="feature-icon" :size="40"><Setting /></el-icon>
            <h3>State Management</h3>
            <p>Centralized state management with Pinia for better data flow</p>
          </div>
          
          <div class="feature">
            <el-icon class="feature-icon" :size="40"><Grid /></el-icon>
            <h3>UI Components</h3>
            <p>Beautiful and responsive UI components from Element Plus library</p>
          </div>
        </div>
      </div>
    </div>
  </PublicLayout>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import PublicLayout from '@/layouts/PublicLayout.vue'
import { Folder, Lock, Setting, Grid } from '@element-plus/icons-vue'

const router = useRouter()
const authStore = useAuthStore()

const isLoggedIn = computed(() => authStore.isLoggedIn)

const goToLogin = () => router.push('/login')
const goToRegister = () => router.push('/register')
const goToDashboard = () => router.push('/dashboard')
</script>

<style scoped>
.home-page {
  min-height: 60vh;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
}

.hero {
  text-align: center;
  padding: 4rem 0;
}

.hero h1 {
  font-size: 3rem;
  margin-bottom: 1rem;
  color: #303133;
}

.hero p {
  font-size: 1.25rem;
  color: #606266;
  margin-bottom: 2rem;
}

.actions {
  display: flex;
  justify-content: center;
  gap: 1rem;
}

.features {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
  padding: 2rem 0;
}

.feature {
  text-align: center;
  padding: 2rem;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s, box-shadow 0.3s;
}

.feature:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

.feature-icon {
  color: #409eff;
  margin-bottom: 1rem;
}

.feature h3 {
  font-size: 1.25rem;
  margin-bottom: 0.5rem;
  color: #303133;
}

.feature p {
  color: #606266;
  line-height: 1.6;
}
</style>
