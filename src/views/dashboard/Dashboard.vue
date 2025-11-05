<template>
  <div class="dashboard-page">
    <el-row :gutter="20">
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <el-icon class="stat-icon" :size="40"><User /></el-icon>
            <div class="stat-info">
              <h3>1,234</h3>
              <p>Total Users</p>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <el-icon class="stat-icon" :size="40"><Document /></el-icon>
            <div class="stat-info">
              <h3>5,678</h3>
              <p>Total Posts</p>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <el-icon class="stat-icon" :size="40"><DataLine /></el-icon>
            <div class="stat-info">
              <h3>89.2%</h3>
              <p>Engagement</p>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <el-icon class="stat-icon" :size="40"><TrendCharts /></el-icon>
            <div class="stat-info">
              <h3>$12,345</h3>
              <p>Revenue</p>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :xs="24" :md="16">
        <el-card>
          <template #header>
            <h3>{{ $t('dashboard.overview') }}</h3>
          </template>
          <div class="chart-placeholder">
            <p>Chart will be displayed here</p>
          </div>
        </el-card>
      </el-col>
      
      <el-col :xs="24" :md="8">
        <el-card>
          <template #header>
            <h3>Recent Activity</h3>
          </template>
          <el-timeline>
            <el-timeline-item timestamp="2024-11-05 10:30" placement="top">
              <p>User logged in</p>
            </el-timeline-item>
            <el-timeline-item timestamp="2024-11-05 09:15" placement="top">
              <p>New post created</p>
            </el-timeline-item>
            <el-timeline-item timestamp="2024-11-05 08:00" placement="top">
              <p>System backup completed</p>
            </el-timeline-item>
          </el-timeline>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { User, Document, DataLine, TrendCharts } from '@element-plus/icons-vue'
</script>

<style scoped>
.dashboard-page {
  width: 100%;
}

.stat-card {
  margin-bottom: 20px;
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.stat-icon {
  color: #409eff;
}

.stat-info h3 {
  margin: 0 0 0.25rem 0;
  font-size: 1.5rem;
  color: #303133;
}

.stat-info p {
  margin: 0;
  color: #909399;
  font-size: 0.875rem;
}

.chart-placeholder {
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
  border-radius: 4px;
  color: #909399;
}

:deep(.el-card__header h3) {
  margin: 0;
  font-size: 1.125rem;
  color: #303133;
}
</style>
