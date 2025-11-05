<template>
  <PublicLayout>
    <div class="auth-page">
      <div class="auth-container">
        <el-card class="auth-card">
          <template #header>
            <h2>{{ $t('auth.registerTitle') }}</h2>
          </template>
          
          <el-form
            ref="formRef"
            :model="form"
            :rules="rules"
            @submit.prevent="handleSubmit"
            label-position="top"
          >
            <el-form-item :label="$t('common.email')" prop="email">
              <el-input
                v-model="form.email"
                type="email"
                :placeholder="$t('auth.emailPlaceholder')"
                size="large"
              >
                <template #prefix>
                  <el-icon><Message /></el-icon>
                </template>
              </el-input>
            </el-form-item>
            
            <el-form-item :label="$t('common.password')" prop="password">
              <el-input
                v-model="form.password"
                type="password"
                :placeholder="$t('auth.passwordPlaceholder')"
                size="large"
                show-password
              >
                <template #prefix>
                  <el-icon><Lock /></el-icon>
                </template>
              </el-input>
            </el-form-item>
            
            <el-form-item label="Confirm Password" prop="confirmPassword">
              <el-input
                v-model="form.confirmPassword"
                type="password"
                placeholder="Confirm your password"
                size="large"
                show-password
              >
                <template #prefix>
                  <el-icon><Lock /></el-icon>
                </template>
              </el-input>
            </el-form-item>
            
            <el-form-item>
              <el-button
                type="primary"
                size="large"
                native-type="submit"
                :loading="loading"
                style="width: 100%"
              >
                {{ $t('common.register') }}
              </el-button>
            </el-form-item>
          </el-form>
          
          <div class="auth-footer">
            <span>{{ $t('auth.hasAccount') }}</span>
            <el-link type="primary" @click="goToLogin">
              {{ $t('common.login') }}
            </el-link>
          </div>
        </el-card>
      </div>
    </div>
  </PublicLayout>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { ElMessage } from 'element-plus'
import { Message, Lock } from '@element-plus/icons-vue'
import PublicLayout from '@/layouts/PublicLayout.vue'

const router = useRouter()
const authStore = useAuthStore()

const formRef = ref()
const form = ref({
  email: '',
  password: '',
  confirmPassword: ''
})

const validatePasswordConfirm = (rule, value, callback) => {
  if (value !== form.value.password) {
    callback(new Error('Passwords do not match'))
  } else {
    callback()
  }
}

const rules = {
  email: [
    { required: true, message: 'Please input email', trigger: 'blur' },
    { type: 'email', message: 'Please input valid email', trigger: 'blur' }
  ],
  password: [
    { required: true, message: 'Please input password', trigger: 'blur' },
    { min: 6, message: 'Password must be at least 6 characters', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: 'Please confirm password', trigger: 'blur' },
    { validator: validatePasswordConfirm, trigger: 'blur' }
  ]
}

const loading = computed(() => authStore.loading)

const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        await authStore.register({
          email: form.value.email,
          password: form.value.password
        })
        
        ElMessage.success('Registration successful! Please login.')
        router.push('/login')
      } catch (error) {
        ElMessage.error(error.response?.data?.message || 'Registration failed')
      }
    }
  })
}

const goToLogin = () => {
  router.push('/login')
}
</script>

<style scoped>
.auth-page {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 60vh;
  padding: 2rem 0;
}

.auth-container {
  width: 100%;
  max-width: 400px;
  padding: 0 1rem;
}

.auth-card {
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.auth-card :deep(.el-card__header) {
  text-align: center;
  background: #f5f7fa;
  border-bottom: 1px solid #e5e7eb;
}

.auth-card h2 {
  margin: 0;
  color: #303133;
  font-size: 1.5rem;
}

.auth-footer {
  text-align: center;
  padding-top: 1rem;
  border-top: 1px solid #e5e7eb;
  color: #606266;
  display: flex;
  justify-content: center;
  gap: 0.5rem;
}
</style>
