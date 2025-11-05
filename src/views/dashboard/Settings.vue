<template>
  <div class="settings-page">
    <el-card>
      <template #header>
        <h2>{{ $t('nav.settings') }}</h2>
      </template>
      
      <el-tabs v-model="activeTab">
        <el-tab-pane label="General" name="general">
          <el-form label-position="top">
            <el-form-item label="Language">
              <el-select v-model="language" @change="changeLanguage">
                <el-option label="English" value="en" />
                <el-option label="Español" value="es" />
              </el-select>
            </el-form-item>
            
            <el-form-item label="Theme">
              <el-radio-group v-model="theme" @change="changeTheme">
                <el-radio value="light">Light</el-radio>
                <el-radio value="dark">Dark</el-radio>
              </el-radio-group>
            </el-form-item>
            
            <el-form-item label="Notifications">
              <el-switch v-model="notifications" />
            </el-form-item>
          </el-form>
        </el-tab-pane>
        
        <el-tab-pane label="Security" name="security">
          <el-form label-position="top" :model="passwordForm">
            <el-form-item label="Current Password">
              <el-input
                v-model="passwordForm.currentPassword"
                type="password"
                show-password
              />
            </el-form-item>
            
            <el-form-item label="New Password">
              <el-input
                v-model="passwordForm.newPassword"
                type="password"
                show-password
              />
            </el-form-item>
            
            <el-form-item label="Confirm New Password">
              <el-input
                v-model="passwordForm.confirmPassword"
                type="password"
                show-password
              />
            </el-form-item>
            
            <el-form-item>
              <el-button type="primary" @click="changePassword">
                Change Password
              </el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
        
        <el-tab-pane label="Privacy" name="privacy">
          <el-form label-position="top">
            <el-form-item label="Profile Visibility">
              <el-radio-group v-model="profileVisibility">
                <el-radio value="public">Public</el-radio>
                <el-radio value="private">Private</el-radio>
                <el-radio value="friends">Friends Only</el-radio>
              </el-radio-group>
            </el-form-item>
            
            <el-form-item label="Show Email">
              <el-switch v-model="showEmail" />
            </el-form-item>
            
            <el-form-item label="Allow Messages">
              <el-switch v-model="allowMessages" />
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useThemeStore } from '@/stores/theme'
import { ElMessage } from 'element-plus'

const { locale } = useI18n()
const themeStore = useThemeStore()

const activeTab = ref('general')
const language = ref(localStorage.getItem('locale') || 'en')
const theme = ref(themeStore.currentTheme)
const notifications = ref(true)
const profileVisibility = ref('public')
const showEmail = ref(false)
const allowMessages = ref(true)

const passwordForm = ref({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const changeLanguage = (value) => {
  locale.value = value
  localStorage.setItem('locale', value)
  ElMessage.success('Language changed successfully')
}

const changeTheme = (value) => {
  themeStore.setTheme(value)
  ElMessage.success('Theme changed successfully')
}

const changePassword = () => {
  if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
    ElMessage.error('Passwords do not match')
    return
  }
  
  ElMessage.success('Password changed successfully')
  passwordForm.value = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  }
}
</script>

<style scoped>
.settings-page {
  max-width: 800px;
}

:deep(.el-card__header h2) {
  margin: 0;
  font-size: 1.5rem;
  color: #303133;
}

:deep(.el-form) {
  max-width: 500px;
}
</style>
