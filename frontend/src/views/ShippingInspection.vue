<template>
  <div class="shipping-inspection-container">
    <div class="page-header">
      <div class="header-title">
        <div class="title-row">
          <div class="title-icon shipping">
            <t-icon name="logout" size="24px" />
          </div>
          <div class="title-content">
            <h1>出货检查</h1>
            <p class="header-subtitle">出库检验任务列表</p>
          </div>
        </div>
      </div>
    </div>

    <div class="empty-state">
      <div class="empty-icon-wrapper">
        <t-icon name="send" size="80px" class="empty-icon" />
      </div>
      <h2 class="empty-title">出货检查模块</h2>
      <p class="empty-description">该模块正在开发中...</p>
      <div class="empty-features">
        <div class="feature-item">
          <t-icon name="check-circle" />
          <span>出货检验</span>
        </div>
        <div class="feature-item">
          <t-icon name="check-circle" />
          <span>包装确认</span>
        </div>
        <div class="feature-item">
          <t-icon name="check-circle" />
          <span>物流追踪</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
</script>

<style scoped>
.shipping-inspection-container {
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
  box-shadow: 0 4px 16px rgba(82, 196, 26, 0.3);
}

.title-icon.shipping {
  background: linear-gradient(135deg, #52c41a 0%, #389e0d 100%);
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
  background: linear-gradient(135deg, #f6ffed 0%, #d9f7be 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24px;
}

.empty-icon {
  color: #52c41a;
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
  color: #52c41a;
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
