<template>
  <PublicLayout>
    <div class="not-found">
      <div class="not-found-content">
        <h1>404</h1>
        <h2>Page Not Found</h2>
        <p>The page you are looking for does not exist.</p>
        <el-button type="primary" size="large" @click="goHome">
          Go to Home
        </el-button>
      </div>
    </div>
  </PublicLayout>
</template>

<script setup>
import { useRouter } from 'vue-router'
import PublicLayout from '@/layouts/PublicLayout.vue'

const router = useRouter()

const goHome = () => {
  router.push('/')
}
</script>

<style scoped>
.not-found {
  min-height: 60vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.not-found-content {
  text-align: center;
  padding: 2rem;
}

.not-found-content h1 {
  font-size: 6rem;
  color: #409eff;
  margin: 0;
  line-height: 1;
}

.not-found-content h2 {
  font-size: 2rem;
  color: #303133;
  margin: 1rem 0;
}

.not-found-content p {
  font-size: 1.125rem;
  color: #606266;
  margin-bottom: 2rem;
}
</style>
