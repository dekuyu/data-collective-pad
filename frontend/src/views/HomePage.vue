<template>
  <div class="home-page">
    <!-- 顶部任务进度汇总看板 -->
    <div class="stats-section">
      <div class="stats-header">
        <t-icon name="chart-bar" size="24px" class="stats-icon" />
        <span class="stats-title">今日任务概览</span>
        <span class="stats-time">更新于 {{ lastUpdateTime }}</span>
      </div>
      
      <div class="stats-grid">
        <!-- 总体进度 -->
        <div class="stats-card total-card" @click="navigateTo('/receiving-inspection')">
          <div class="stats-card-header">
            <t-icon name="list" size="28px" style="color: #1a365d; background: white; padding: 6px; border-radius: 8px;" />
            <span class="card-label">今日任务</span>
          </div>
          <div class="stats-number">{{ stats.total }}</div>
          <div class="progress-bar">
            <div class="progress-fill total" :style="{ width: totalProgress + '%' }"></div>
          </div>
          <div class="progress-text">已完成 {{ stats.completed }} 项</div>
        </div>

        <!-- 受入检查 -->
        <div class="stats-card" @click="navigateTo('/receiving-inspection')">
          <div class="stats-card-header">
            <t-icon name="login" size="24px" class="card-icon receiving" />
            <span class="card-label">受入检查</span>
          </div>
          <div class="stats-number receiving">{{ stats.receiving.total }}</div>
          <div class="stats-detail">
            <span class="stat-item completed">
              <t-icon name="check-circle" size="14px" />
              {{ stats.receiving.completed }}
            </span>
            <span class="stat-item pending">
              <t-icon name="time" size="14px" />
              {{ stats.receiving.pending }}
            </span>
            <span class="stat-item error" v-if="stats.receiving.error > 0">
              <t-icon name="error-circle" size="14px" />
              {{ stats.receiving.error }}
            </span>
          </div>
        </div>

        <!-- 出货检查 -->
        <div class="stats-card" @click="navigateTo('/shipping-inspection')">
          <div class="stats-card-header">
            <t-icon name="logout" size="24px" class="card-icon shipping" />
            <span class="card-label">出货检查</span>
          </div>
          <div class="stats-number shipping">{{ stats.shipping.total }}</div>
          <div class="stats-detail">
            <span class="stat-item completed">
              <t-icon name="check-circle" size="14px" />
              {{ stats.shipping.completed }}
            </span>
            <span class="stat-item pending">
              <t-icon name="time" size="14px" />
              {{ stats.shipping.pending }}
            </span>
            <span class="stat-item error" v-if="stats.shipping.error > 0">
              <t-icon name="error-circle" size="14px" />
              {{ stats.shipping.error }}
            </span>
          </div>
        </div>

        <!-- 工程检查 -->
        <div class="stats-card" @click="navigateTo('/process-inspection')">
          <div class="stats-card-header">
            <t-icon name="setting" size="24px" class="card-icon process" />
            <span class="card-label">工程检查</span>
          </div>
          <div class="stats-number process">{{ stats.process.total }}</div>
          <div class="stats-detail">
            <span class="stat-item completed">
              <t-icon name="check-circle" size="14px" />
              {{ stats.process.completed }}
            </span>
            <span class="stat-item pending">
              <t-icon name="time" size="14px" />
              {{ stats.process.pending }}
            </span>
            <span class="stat-item error" v-if="stats.process.error > 0">
              <t-icon name="error-circle" size="14px" />
              {{ stats.process.error }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- 中间快捷功能入口 -->
    <div class="quick-access-section">
      <div class="section-header">
        <t-icon name="rocket" size="24px" class="section-icon" />
        <span class="section-title">快捷入口</span>
      </div>

      <!-- 三大模块快捷入口 -->
      <div class="module-entrance">
        <div class="module-card receiving" @click="navigateTo('/receiving-inspection')">
          <div class="module-icon-wrapper">
            <t-icon name="login" size="36px" />
          </div>
          <span class="module-name">受入检查</span>
          <span class="module-desc">入库检验</span>
        </div>

        <div class="module-card shipping" @click="navigateTo('/shipping-inspection')">
          <div class="module-icon-wrapper">
            <t-icon name="logout" size="36px" />
          </div>
          <span class="module-name">出货检查</span>
          <span class="module-desc">出库检验</span>
        </div>

        <div class="module-card process" @click="navigateTo('/process-inspection')">
          <div class="module-icon-wrapper">
            <t-icon name="setting" size="36px" />
          </div>
          <span class="module-name">工程检查</span>
          <span class="module-desc">工序巡检</span>
        </div>
      </div>

      <!-- 现场高频工具 -->
      <div class="tools-section">
        <div class="tools-header">
          <span class="tools-title">现场工具</span>
        </div>
        <div class="tools-grid">
          <div class="tool-card" @click="handleDeviceManagement">
            <div class="tool-icon-wrapper">
              <t-icon name="device" size="28px" />
            </div>
            <span class="tool-name">设备管理</span>
          </div>

          <div class="tool-card" @click="handleScanner">
            <div class="tool-icon-wrapper">
              <t-icon name="qrcode" size="28px" />
            </div>
            <span class="tool-name">扫码入口</span>
          </div>

          <div class="tool-card" :class="{ syncing: isSyncing }" @click="handleSync">
            <div class="tool-icon-wrapper">
              <t-icon :name="isSyncing ? 'loading' : 'refresh'" size="28px" :class="{ spinning: isSyncing }" />
            </div>
            <span class="tool-name">{{ isSyncing ? '同步中...' : '离线同步' }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { MessagePlugin } from 'tdesign-vue-next'

const router = useRouter()

// 同步状态
const isSyncing = ref(false)
const lastSyncTime = ref('刚刚')

// 更新时间
const lastUpdateTime = ref('')

// 统计数据
const stats = ref({
  total: 0,
  completed: 0,
  receiving: { total: 0, completed: 0, pending: 0, error: 0 },
  shipping: { total: 0, completed: 0, pending: 0, error: 0 },
  process: { total: 0, completed: 0, pending: 0, error: 0 }
})

// 总进度
const totalProgress = computed(() => {
  if (stats.value.total === 0) return 0
  return Math.round((stats.value.completed / stats.value.total) * 100)
})

// 更新格式化时间
const updateTimeDisplay = () => {
  const now = new Date()
  const hours = now.getHours().toString().padStart(2, '0')
  const minutes = now.getMinutes().toString().padStart(2, '0')
  lastUpdateTime.value = `${hours}:${minutes}`
}

// 加载统计数据
const loadStats = async () => {
  // 模拟数据，实际应从API获取
  try {
    // 这里应该调用实际的API获取统计数据
    // 暂时使用模拟数据
    stats.value = {
      total: 25,
      completed: 18,
      receiving: { total: 10, completed: 7, pending: 3, error: 0 },
      shipping: { total: 8, completed: 6, pending: 2, error: 0 },
      process: { total: 7, completed: 5, pending: 2, error: 0 }
    }
    updateTimeDisplay()
  } catch (error) {
    console.error('Failed to load stats:', error)
  }
}

// 导航
const navigateTo = (path: string) => {
  router.push(path)
}

// 设备管理
const handleDeviceManagement = () => {
  MessagePlugin.info('设备管理功能开发中...')
}

// 扫码入口
const handleScanner = () => {
  MessagePlugin.info('扫码功能开发中...')
}

// 离线同步
const handleSync = async () => {
  if (isSyncing.value) return
  
  isSyncing.value = true
  try {
    // 模拟同步
    await new Promise(resolve => setTimeout(resolve, 2000))
    lastSyncTime.value = '刚刚'
    MessagePlugin.success('数据同步成功')
  } catch (error) {
    MessagePlugin.error('同步失败，请重试')
  } finally {
    isSyncing.value = false
  }
}

onMounted(() => {
  loadStats()
  
  // 定时更新
  setInterval(updateTimeDisplay, 60000)
})
</script>

<style scoped>
.home-page {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--bg-page, #f5f7fa);
  padding: 16px;
  overflow-y: auto;
}

/* ========== 任务进度汇总看板 ========== */
.stats-section {
  background: var(--bg-white, #fff);
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.stats-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
}

.stats-icon {
  color: var(--status-primary, #1a365d);
}

.stats-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary, #1a365d);
  flex: 1;
}

.stats-time {
  font-size: 13px;
  color: var(--text-hint, #999);
}

.stats-grid {
  display: grid;
  grid-template-columns: 1.2fr 1fr 1fr 1fr;
  gap: 12px;
}

.stats-card {
  background: var(--bg-secondary, #f8fafc);
  border-radius: 12px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 2px solid transparent;
}

.stats-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.stats-card:active {
  transform: translateY(0);
}

.stats-card.total-card {
  background: linear-gradient(135deg, #1a365d 0%, #2d4a7c 100%);
  color: white;
}

.stats-card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.card-icon {
  padding: 6px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.2);
}



.card-icon.receiving { color: #1890ff; background: #e6f7ff; }
.card-icon.shipping { color: #52c41a; background: #f6ffed; }
.card-icon.process { color: #722ed1; background: #f9f0ff; }

.card-label {
  font-size: 14px;
  font-weight: 500;
  color: inherit;
  opacity: 0.9;
}

.total-card .card-label {
  color: rgba(255, 255, 255, 0.9);
}

.stats-number {
  font-size: 32px;
  font-weight: 700;
  color: var(--text-primary, #1a365d);
  line-height: 1.2;
}

.total-card .stats-number {
  color: white;
  font-size: 36px;
}

.stats-number.receiving { color: #1890ff; }
.stats-number.shipping { color: #52c41a; }
.stats-number.process { color: #722ed1; }

.stats-detail {
  display: flex;
  gap: 12px;
  margin-top: 8px;
  flex-wrap: wrap;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: var(--text-secondary, #666);
}

.stat-item.completed { color: #52c41a; }
.stat-item.pending { color: #fa8c16; }
.stat-item.error { color: #f5222d; }

.progress-bar {
  height: 8px;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 4px;
  margin-top: 12px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: white;
  border-radius: 4px;
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.85);
  margin-top: 6px;
}

/* ========== 快捷功能入口 ========== */
.quick-access-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-height: 0;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 4px;
}

.section-icon {
  color: var(--status-primary, #1a365d);
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary, #1a365d);
}

/* 模块入口 */
.module-entrance {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.module-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px 16px;
  background: var(--bg-white, #fff);
  border-radius: 16px;
  cursor: pointer;
  transition: all 0.25s ease;
  border: 2px solid transparent;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.module-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

.module-card:active {
  transform: translateY(-1px);
}

.module-card.receiving {
  border-color: #e6f7ff;
  background: linear-gradient(180deg, #f0f9ff 0%, #fff 100%);
}

.module-card.shipping {
  border-color: #f6ffed;
  background: linear-gradient(180deg, #fafff0 0%, #fff 100%);
}

.module-card.process {
  border-color: #f9f0ff;
  background: linear-gradient(180deg, #faf5ff 0%, #fff 100%);
}

.module-icon-wrapper {
  width: 72px;
  height: 72px;
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12px;
}

.module-card.receiving .module-icon-wrapper {
  background: #1890ff;
  color: white;
  box-shadow: 0 4px 16px rgba(24, 144, 255, 0.3);
}

.module-card.shipping .module-icon-wrapper {
  background: #52c41a;
  color: white;
  box-shadow: 0 4px 16px rgba(82, 196, 26, 0.3);
}

.module-card.process .module-icon-wrapper {
  background: #722ed1;
  color: white;
  box-shadow: 0 4px 16px rgba(114, 46, 209, 0.3);
}

.module-name {
  font-size: 17px;
  font-weight: 600;
  color: var(--text-primary, #1a365d);
  margin-bottom: 4px;
}

.module-desc {
  font-size: 13px;
  color: var(--text-hint, #999);
}

/* 现场工具 */
.tools-section {
  background: var(--bg-white, #fff);
  border-radius: 16px;
  padding: 16px 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.tools-header {
  margin-bottom: 12px;
}

.tools-title {
  font-size: 15px;
  font-weight: 500;
  color: var(--text-secondary, #666);
}

.tools-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.tool-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px 8px;
  background: var(--bg-secondary, #f8fafc);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 2px solid transparent;
}

.tool-card:hover {
  background: var(--bg-tertiary, #f0f4f8);
  border-color: var(--border-color, #e2e8f0);
}

.tool-card:active {
  transform: scale(0.98);
}

.tool-card.syncing {
  opacity: 0.7;
  pointer-events: none;
}

.tool-icon-wrapper {
  width: 52px;
  height: 52px;
  border-radius: 14px;
  background: var(--bg-white, #fff);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 8px;
  color: var(--status-primary, #1a365d);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.tool-name {
  font-size: 13px;
  color: var(--text-secondary, #666);
  text-align: center;
}

.spinning {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* ========== 响应式适配 ========== */
@media (max-width: 768px) {
  .home-page {
    padding: 12px;
  }
  
  .stats-grid {
    grid-template-columns: 1fr 1fr;
  }
  
  .stats-card.total-card {
    grid-column: span 2;
  }
  
  .module-entrance {
    gap: 10px;
  }
  
  .module-card {
    padding: 16px 10px;
  }
  
  .module-icon-wrapper {
    width: 56px;
    height: 56px;
    margin-bottom: 8px;
  }
  
  .module-icon-wrapper :deep(svg) {
    font-size: 28px !important;
  }
  
  .module-name {
    font-size: 15px;
  }
  
  .tools-grid {
    gap: 10px;
  }
  
  .tool-icon-wrapper {
    width: 44px;
    height: 44px;
  }
}

@media (max-width: 480px) {
  .stats-section {
    padding: 16px;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .stats-card.total-card {
    grid-column: span 1;
  }
  
  .module-entrance {
    grid-template-columns: 1fr;
  }
  
  .module-card {
    flex-direction: row;
    padding: 16px;
    gap: 16px;
  }
  
  .module-icon-wrapper {
    width: 56px;
    height: 56px;
    margin-bottom: 0;
    flex-shrink: 0;
  }
  
  .module-info {
    flex: 1;
    text-align: left;
  }
  
  .tools-grid {
    grid-template-columns: 1fr;
  }
  
  .tool-card {
    flex-direction: row;
    gap: 12px;
    padding: 12px 16px;
  }
  
  .tool-icon-wrapper {
    margin-bottom: 0;
    flex-shrink: 0;
  }
  
  .tool-name {
    text-align: left;
  }
}
</style>
