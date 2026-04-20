<template>
  <div class="process-inspection-container">
    <div class="page-header">
      <div class="header-title">
        <div class="title-row">
          <div class="title-icon process">
            <t-icon name="setting" size="24px" />
          </div>
          <div class="title-content">
            <h1>工程检查</h1>
            <p class="header-subtitle">工序巡检任务列表</p>
          </div>
        </div>
      </div>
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
  </div>
</template>

<script setup lang="ts">
</script>

<style scoped>
.process-inspection-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--bg-page, #f5f7fa);
  padding: 16px;
  overflow-y: auto;
}

/* ========== 页面头部 ========== */
.page-header {
  margin-bottom: 20px;
}

.header-title {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.title-row {
  display: flex;
  align-items: center;
  gap: 14px;
}

.title-icon {
  width: 56px;
  height: 56px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  box-shadow: 0 4px 16px rgba(114, 46, 209, 0.3);
}

.title-icon.process {
  background: linear-gradient(135deg, #722ed1 0%, #5318b2 100%);
}

.title-content h1 {
  margin: 0 0 4px 0;
  font-size: 24px;
  font-weight: 700;
  color: var(--text-primary, #1a365d);
}

.header-subtitle {
  margin: 0;
  font-size: 14px;
  color: var(--text-secondary, #666);
}

/* ========== 空状态 ========== */
.empty-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: var(--bg-white, #fff);
  border-radius: 20px;
  padding: 48px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.empty-icon-wrapper {
  width: 140px;
  height: 140px;
  border-radius: 50%;
  background: linear-gradient(135deg, #f9f0ff 0%, #e8d5ff 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24px;
}

.empty-icon {
  color: #722ed1;
}

.empty-title {
  font-size: 22px;
  font-weight: 700;
  color: var(--text-primary, #1a365d);
  margin: 0 0 12px;
}

.empty-description {
  font-size: 16px;
  color: var(--text-secondary, #666);
  margin: 0 0 28px;
}

.empty-features {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  justify-content: center;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  background: var(--bg-secondary, #f8fafc);
  border-radius: 12px;
  color: var(--text-secondary, #666);
  font-size: 14px;
}

.feature-item .t-icon {
  color: #722ed1;
}

/* ========== 响应式 ========== */
@media (max-width: 768px) {
  .title-content h1 {
    font-size: 20px;
  }
  
  .empty-state {
    padding: 32px 20px;
  }
  
  .empty-icon-wrapper {
    width: 100px;
    height: 100px;
  }
  
  .empty-icon {
    font-size: 48px !important;
  }
  
  .empty-features {
    flex-direction: column;
    gap: 12px;
  }
}
</style>
