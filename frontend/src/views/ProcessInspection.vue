<template>
  <div class="process-inspection-container">
    <t-layout class="full-height">
      <!-- 侧边栏 -->
      <t-aside class="sidebar">
        <div class="logo">
          <t-icon name="app" size="32px" class="logo-icon" />
          <h2>数据录入</h2>
        </div>
        <t-menu v-model="activeMenu" class="menu">
          <t-menu-item value="receiving" @click="navigateTo('/receiving-inspection')">
            <template #icon>
              <t-icon name="login" />
            </template>
            受入检查
          </t-menu-item>
          <t-menu-item value="process" @click="navigateTo('/process-inspection')">
            <template #icon>
              <t-icon name="setting" />
            </template>
            工程检查
          </t-menu-item>
          <t-menu-item value="shipping" @click="navigateTo('/shipping-inspection')">
            <template #icon>
              <t-icon name="logout" />
            </template>
            出货检查
          </t-menu-item>
        </t-menu>
      </t-aside>

      <!-- 主内容区 -->
      <t-content class="content">
        <div class="header">
          <div class="header-left">
            <t-icon name="construct" size="24px" class="header-icon" />
            <h1>工程检查任务列表</h1>
          </div>
          <t-button theme="default" variant="outline" size="large" @click="handleBack" class="logout-btn">
            <template #icon><t-icon name="logout" /></template>
            退出登录
          </t-button>
        </div>

        <div class="empty-state">
          <div class="empty-icon-wrapper">
            <t-icon name="construction" size="80px" class="empty-icon" />
          </div>
          <h2 class="empty-title">工程检查模块</h2>
          <p class="empty-description">该模块正在开发中...</p>
          <div class="empty-features">
            <div class="feature-item">
              <t-icon name="check-circle" />
              <span>工序巡检</span>
            </div>
            <div class="feature-item">
              <t-icon name="check-circle" />
              <span>质量管控</span>
            </div>
            <div class="feature-item">
              <t-icon name="check-circle" />
              <span>数据统计</span>
            </div>
          </div>
        </div>
      </t-content>
    </t-layout>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const activeMenu = ref('process')

const navigateTo = (path: string) => {
  router.push(path)
}

const handleBack = () => {
  router.push('/login')
}
</script>

<style scoped>
.process-inspection-container {
  min-height: 100vh;
  background: var(--bg-page);
}

.full-height {
  min-height: 100vh;
  overflow: hidden;
}

.sidebar {
  width: var(--sidebar-width);
  background: var(--bg-sidebar);
  flex-shrink: 0;
  border-right: 1px solid var(--border-color);
}

.logo {
  height: var(--header-height);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-md);
  border-bottom: 1px solid var(--border-color);
  padding: 0 var(--space-lg);
}

.logo-icon {
  color: var(--status-primary);
}

.logo h2 {
  font-size: var(--font-size-xl);
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.menu {
  border-right: none;
  padding: var(--space-md) 0;
}

.content {
  display: flex;
  flex-direction: column;
  background: var(--bg-page);
  padding: var(--space-xl);
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-xl);
  background: var(--bg-white);
  padding: var(--space-lg) var(--space-xl);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-card);
}

.header-left {
  display: flex;
  align-items: center;
  gap: var(--space-md);
}

.header-icon {
  color: var(--status-primary);
}

.header h1 {
  margin: 0;
  font-size: var(--font-size-2xl);
  font-weight: 600;
  color: var(--text-primary);
}

.logout-btn {
  height: var(--touch-target);
}

.empty-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: var(--bg-white);
  border-radius: var(--radius-xl);
  padding: var(--space-3xl);
  box-shadow: var(--shadow-card);
}

.empty-icon-wrapper {
  width: 160px;
  height: 160px;
  border-radius: 50%;
  background: var(--status-primary-bg);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: var(--space-xl);
}

.empty-icon {
  color: var(--status-primary);
}

.empty-title {
  font-size: var(--font-size-2xl);
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 var(--space-md) 0;
}

.empty-description {
  font-size: var(--font-size-lg);
  color: var(--text-secondary);
  margin: 0 0 var(--space-xl) 0;
}

.empty-features {
  display: flex;
  gap: var(--space-xl);
  flex-wrap: wrap;
  justify-content: center;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-md) var(--space-xl);
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
  color: var(--text-secondary);
  font-size: var(--font-size-md);
}

.feature-item .t-icon {
  color: var(--status-primary);
}

/* 平板端适配 */
@media (max-width: 900px) {
  .sidebar {
    width: var(--sidebar-collapsed);
  }
  
  .logo h2 {
    display: none;
  }
  
  .header {
    flex-direction: column;
    gap: var(--space-lg);
    align-items: flex-start;
  }
  
  .logout-btn {
    width: 100%;
  }
  
  .empty-icon-wrapper {
    width: 120px;
    height: 120px;
  }
  
  .empty-icon {
    font-size: 60px;
  }
}
</style>
