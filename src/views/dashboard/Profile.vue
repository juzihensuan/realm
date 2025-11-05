<template>
  <div class="profile-page">
    <el-card>
      <template #header>
        <h2>{{ $t('nav.profile') }}</h2>
      </template>
      
      <div class="profile-content">
        <div class="profile-avatar">
          <el-avatar :size="120" :icon="UserFilled" />
          <el-button type="primary" style="margin-top: 1rem">
            Change Avatar
          </el-button>
        </div>
        
        <div class="profile-info">
          <el-form label-position="top" :model="profileForm">
            <el-row :gutter="20">
              <el-col :xs="24" :md="12">
                <el-form-item label="Name">
                  <el-input v-model="profileForm.name" />
                </el-form-item>
              </el-col>
              
              <el-col :xs="24" :md="12">
                <el-form-item label="Email">
                  <el-input v-model="profileForm.email" type="email" />
                </el-form-item>
              </el-col>
              
              <el-col :xs="24" :md="12">
                <el-form-item label="Phone">
                  <el-input v-model="profileForm.phone" />
                </el-form-item>
              </el-col>
              
              <el-col :xs="24" :md="12">
                <el-form-item label="Role">
                  <el-input v-model="profileForm.role" disabled />
                </el-form-item>
              </el-col>
              
              <el-col :xs="24">
                <el-form-item label="Bio">
                  <el-input
                    v-model="profileForm.bio"
                    type="textarea"
                    :rows="4"
                    placeholder="Tell us about yourself"
                  />
                </el-form-item>
              </el-col>
            </el-row>
            
            <el-form-item>
              <el-button type="primary" @click="handleSave">
                {{ $t('common.save') }}
              </el-button>
              <el-button @click="handleCancel">
                {{ $t('common.cancel') }}
              </el-button>
            </el-form-item>
          </el-form>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { ElMessage } from 'element-plus'
import { UserFilled } from '@element-plus/icons-vue'

const authStore = useAuthStore()

const profileForm = ref({
  name: '',
  email: '',
  phone: '',
  role: '',
  bio: ''
})

onMounted(() => {
  const user = authStore.currentUser
  if (user) {
    profileForm.value = {
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      role: user.role || 'User',
      bio: user.bio || ''
    }
  }
})

const handleSave = () => {
  ElMessage.success('Profile updated successfully')
}

const handleCancel = () => {
  ElMessage.info('Changes cancelled')
}
</script>

<style scoped>
.profile-page {
  max-width: 1000px;
}

.profile-content {
  display: flex;
  gap: 2rem;
  flex-wrap: wrap;
}

.profile-avatar {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 200px;
}

.profile-info {
  flex: 1;
  min-width: 300px;
}

:deep(.el-card__header h2) {
  margin: 0;
  font-size: 1.5rem;
  color: #303133;
}
</style>
