<template>
  <div class="receiving-inspection-container">
    <t-layout class="full-height">
      <!-- 侧边栏 -->
      <t-aside class="sidebar">
        <div class="logo">
          <div class="logo-brand">
            <div class="logo-icon-small">
              <t-icon name="chart-bar" size="20px" />
            </div>
            <h2>数据录入</h2>
          </div>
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
        
        <!-- 用户信息 -->
        <div class="user-info">
          <div class="user-avatar">
            <t-icon name="user" size="20px" />
          </div>
          <div class="user-detail">
            <span class="user-name">操作员</span>
            <t-button theme="danger" variant="text" size="small" @click="handleBack" class="logout-btn">
              <template #icon>
                <t-icon name="poweroff" size="14px" />
              </template>
              退出
            </t-button>
          </div>
        </div>
      </t-aside>

      <!-- 主内容区 -->
      <t-content class="content">
        <div class="page-header">
          <div class="header-title">
            <h1>受入检查任务列表</h1>
            <p class="header-subtitle">请选择任务进行检测数据录入</p>
          </div>
        </div>

        <!-- 任务卡片网格 -->
        <div class="task-grid">
          <div
            v-for="task in taskList"
            :key="task.id"
            class="task-card"
            @click="goToInspection(task)"
          >
            <div class="task-card-header">
              <div class="task-id">
                <t-icon name="tag" size="16px" />
                <span>任务 #{{ task.id }}</span>
              </div>
              <t-tag :theme="getStatusTheme(task.lotsStatus)" size="medium" class="status-tag">
                {{ task.statusName }}
              </t-tag>
            </div>
            
            <div class="task-card-body">
              <div class="task-info-row">
                <div class="info-icon">
                  <t-icon name="components" size="18px" />
                </div>
                <div class="info-content">
                  <span class="info-label">零件名称</span>
                  <span class="info-value">{{ task.partsName }}</span>
                </div>
              </div>
              
              <div class="task-info-row">
                <div class="info-icon">
                  <t-icon name="barcode" size="18px" />
                </div>
                <div class="info-content">
                  <span class="info-label">零件号</span>
                  <span class="info-value code">{{ task.partsSn }}</span>
                </div>
              </div>
              
              <div class="task-info-row">
                <div class="info-icon">
                  <t-icon name="layers" size="18px" />
                </div>
                <div class="info-content">
                  <span class="info-label">批次号</span>
                  <span class="info-value">{{ task.lotsSn || '-' }}</span>
                </div>
              </div>
            </div>
            
            <div class="task-card-footer">
              <div class="task-meta">
                <t-icon name="time" size="14px" />
                <span>{{ formatDate(task.createdAt) }}</span>
              </div>
              <div class="task-action">
                <span>进入录入</span>
                <t-icon name="chevron-right" size="18px" />
              </div>
            </div>
          </div>
        </div>

        <!-- 空状态 -->
        <div v-if="!loading && taskList.length === 0" class="empty-state">
          <div class="empty-icon">
            <t-icon name="clipboard" size="64px" />
          </div>
          <p class="empty-title">暂无待检查任务</p>
          <p class="empty-hint">当前没有需要录入的受入检查任务</p>
        </div>

        <!-- 加载状态 -->
        <div v-if="loading" class="loading-state">
          <t-loading size="large" text="加载任务列表..." />
        </div>
      </t-content>
    </t-layout>

    <!-- 详情模态框 -->
    <t-dialog
      v-model:visible="detailVisible"
      header="任务详情"
      width="680px"
      :footer="false"
      class="detail-dialog"
    >
      <div v-if="currentTask" class="detail-content">
        <t-descriptions :column="2" bordered class="detail-descriptions">
          <t-descriptions-item label="任务ID">
            <span class="desc-value code">#{{ currentTask.id }}</span>
          </t-descriptions-item>
          <t-descriptions-item label="批次状态">
            <t-tag :theme="getStatusTheme(currentTask.lotsStatus)" size="medium">
              {{ currentTask.statusName }}
            </t-tag>
          </t-descriptions-item>
          <t-descriptions-item label="零件名称" :span="2">
            <span class="desc-value large">{{ currentTask.partsName }}</span>
          </t-descriptions-item>
          <t-descriptions-item label="零件号" :span="2">
            <span class="desc-value code">{{ currentTask.partsSn }}</span>
          </t-descriptions-item>
          <t-descriptions-item label="批次号">
            {{ currentTask.lotsSn || '-' }}
          </t-descriptions-item>
          <t-descriptions-item label="社内批次号">
            {{ currentTask.innerSn || '-' }}
          </t-descriptions-item>
          <t-descriptions-item label="供应商批次号" :span="2">
            {{ currentTask.supplierSn || '-' }}
          </t-descriptions-item>
          <t-descriptions-item label="批次数">
            {{ currentTask.lotsNumber }}
          </t-descriptions-item>
          <t-descriptions-item label="检查目的">
            {{ currentTask.purpose || '-' }}
          </t-descriptions-item>
          <t-descriptions-item label="创建者">
            {{ currentTask.creator }}
          </t-descriptions-item>
          <t-descriptions-item label="创建时间">
            {{ currentTask.createdAt }}
          </t-descriptions-item>
        </t-descriptions>
        
        <div class="detail-actions">
          <t-button theme="default" variant="outline" @click="detailVisible = false" size="large">
            关闭
          </t-button>
          <t-button theme="primary" @click="goToInspection(currentTask)" size="large" class="enter-btn">
            <template #icon>
              <t-icon name="edit-1" />
            </template>
            进入录入页面
          </t-button>
        </div>
      </div>
    </t-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import request from '@/utils/request'
import { MessagePlugin } from 'tdesign-vue-next'
import { logout as apiLogout } from '@/api/index'

const router = useRouter()
const activeMenu = ref('receiving')

interface LotsListReq {
  page: number
  size: number
  startWorkDate: string
  endWorkDate: string
  type: number
  status: number[]
}

interface LotItem {
  id: number
  createdAt: string
  updatedAt: string
  createdBy: number
  updatedBy: number
  partsName: string
  partsSn: string
  lotsSn: string
  innerSn: string
  supplierSn: string
  lotsNumber: number
  purpose: string
  reason: string
  creatorId: number
  lotsStatus: number
  dutId: number
  examinerId: number
  examineTime: string | null
  creator: string
  statusName: string
  examinerName: string
  examineReason: string
  recognizerId: number
  recognizerName: string
  recognizerTime: string
  recognizerReason: number
  remark: string
}

interface LotsListRes {
  list: LotItem[]
  total: number
}

const loading = ref(false)
const total = ref(0)
const taskList = ref<LotItem[]>([])

const detailVisible = ref(false)
const currentTask = ref<LotItem | null>(null)

const getStatusTheme = (lotsStatus: number) => {
  if (lotsStatus === 1) return 'primary'
  if (lotsStatus === 4) return 'danger'
  return 'default'
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const navigateTo = (path: string) => {
  router.push(path)
}

const handleBack = async () => {
  try {
    await apiLogout()
  } catch (_) {}
  localStorage.removeItem('token')
  MessagePlugin.success('已退出登录')
  router.push('/login')
}

const showTaskDetail = (task: LotItem) => {
  currentTask.value = task
  detailVisible.value = true
}

const goToInspection = (task: LotItem) => {
  detailVisible.value = false
  router.push({
    path: '/inspection-new',
    query: { taskId: String(task.id), module: 'receiving', lotsStatus: String(task.lotsStatus) }
  })
}

const fetchLotsList = async () => {
  const params: LotsListReq = {
    page: 1,
    size: 50,
    startWorkDate: '',
    endWorkDate: '',
    type: 1,
    status: [1, 4]
  }

  loading.value = true
  try {
    const res = await request.post('/api/v2/lots/list', params) as LotsListRes
    taskList.value = res.list || []
    total.value = res.total || 0
  } catch (e) {
    taskList.value = []
    total.value = 0
    MessagePlugin.error('获取受入检查任务失败')
    console.error('fetchLotsList failed:', e)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchLotsList()
})
</script>

<style scoped>
.full-height {
  height: 100vh;
  overflow: hidden;
}

/* ========== 侧边栏 ========== */
.sidebar {
  width: 240px;
  background: #ffffff;
  flex-shrink: 0;
  border-right: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
}

.logo {
  height: 80px;
  display: flex;
  align-items: center;
  padding: 0 20px;
  border-bottom: 1px solid #e2e8f0;
  flex-shrink: 0;
}

.logo-brand {
  display: flex;
  align-items: center;
  gap: 14px;
}

.logo-icon-small {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #1a365d 0%, #2c5282 100%);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
}

.logo h2 {
  font-size: 17px;
  font-weight: 700;
  color: #1a202c;
  margin: 0;
}

.menu {
  flex: 1;
  border: none !important;
  padding: 16px 12px;
  overflow-y: auto;
}

.user-info {
  padding: 16px 20px;
  border-top: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-avatar {
  width: 44px;
  height: 44px;
  background: linear-gradient(135deg, #edf2f7 0%, #e2e8f0 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #718096;
}

.user-detail {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.user-name {
  font-size: 14px;
  font-weight: 600;
  color: #1a202c;
}

.logout-btn {
  font-size: 12px !important;
  padding: 0 !important;
  height: auto !important;
}

/* ========== 主内容区 ========== */
.content {
  display: flex;
  flex-direction: column;
  background: #f0f4f8;
  padding: 24px;
  overflow-y: auto;
}

.page-header {
  margin-bottom: 24px;
}

.header-title h1 {
  margin: 0 0 8px 0;
  font-size: 26px;
  font-weight: 700;
  color: #1a202c;
}

.header-subtitle {
  margin: 0;
  font-size: 15px;
  color: #718096;
}

/* ========== 任务卡片网格 ========== */
.task-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 20px;
}

.task-card {
  background: #ffffff;
  border-radius: 16px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
  cursor: pointer;
  transition: all 0.25s ease;
  overflow: hidden;
  border: 2px solid transparent;
}

.task-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.12);
  border-color: #1a365d;
}

.task-card:active {
  transform: translateY(-2px);
}

.task-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: linear-gradient(135deg, #f7fafc 0%, #edf2f7 100%);
  border-bottom: 1px solid #e2e8f0;
}

.task-id {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: #4a5568;
}

.task-id .t-icon {
  color: #718096;
}

.status-tag {
  font-weight: 600 !important;
}

.task-card-body {
  padding: 20px;
}

.task-info-row {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  margin-bottom: 16px;
}

.task-info-row:last-child {
  margin-bottom: 0;
}

.info-icon {
  width: 36px;
  height: 36px;
  background: linear-gradient(135deg, #ebf4ff 0%, #dbeafe 100%);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #1a365d;
  flex-shrink: 0;
}

.info-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.info-label {
  font-size: 12px;
  color: #718096;
  font-weight: 500;
}

.info-value {
  font-size: 15px;
  font-weight: 600;
  color: #1a202c;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.info-value.code {
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Fira Mono', monospace;
  font-size: 14px;
  color: #2c5282;
}

.task-card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 20px;
  background: #fafbfc;
  border-top: 1px solid #e2e8f0;
}

.task-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #a0aec0;
}

.task-action {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 600;
  color: #1a365d;
  transition: gap 0.2s ease;
}

.task-card:hover .task-action {
  gap: 10px;
}

/* ========== 空状态 ========== */
.empty-state,
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 0;
  text-align: center;
}

.empty-icon {
  width: 120px;
  height: 120px;
  background: linear-gradient(135deg, #f7fafc 0%, #edf2f7 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24px;
}

.empty-icon .t-icon {
  color: #cbd5e0;
}

.empty-title {
  font-size: 20px;
  font-weight: 700;
  color: #4a5568;
  margin: 0 0 8px;
}

.empty-hint {
  font-size: 15px;
  color: #a0aec0;
  margin: 0;
}

/* ========== 详情弹窗 ========== */
.detail-content {
  padding: 8px 0;
}

.detail-descriptions {
  margin-bottom: 24px;
}

.desc-value {
  font-weight: 600;
  color: #1a202c;
}

.desc-value.code {
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Fira Mono', monospace;
  color: #2c5282;
}

.desc-value.large {
  font-size: 17px;
}

.detail-actions {
  display: flex;
  justify-content: flex-end;
  gap: 16px;
  padding-top: 20px;
  border-top: 1px solid #e2e8f0;
}

.enter-btn {
  min-width: 160px;
  height: 52px !important;
  font-size: 16px !important;
  font-weight: 600 !important;
  border-radius: 12px !important;
  background: linear-gradient(135deg, #1a365d 0%, #2c5282 100%) !important;
  border: none !important;
  box-shadow: 0 4px 16px rgba(26, 54, 93, 0.3) !important;
}

.enter-btn:hover {
  box-shadow: 0 6px 24px rgba(26, 54, 93, 0.4) !important;
}

/* ========== 响应式 ========== */
@media screen and (max-width: 1200px) {
  .sidebar {
    width: 200px;
  }

  .task-grid {
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 16px;
  }
}

@media screen and (max-width: 992px) {
  .sidebar {
    width: 72px;
  }

  .logo-brand h2,
  .menu :deep(.t-menu__item-text),
  .user-detail {
    display: none;
  }

  .logo {
    justify-content: center;
    padding: 0;
  }

  .menu :deep(.t-menu__item) {
    justify-content: center;
    padding: 0 !important;
  }

  .menu :deep(.t-menu__item .t-icon) {
    margin: 0 !important;
  }

  .user-info {
    justify-content: center;
    padding: 16px;
  }

  .task-grid {
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  }
}

@media screen and (max-width: 768px) {
  .sidebar {
    position: absolute;
    z-index: 1000;
    height: 100%;
    transform: translateX(-100%);
    width: 260px !important;
    box-shadow: 4px 0 20px rgba(0, 0, 0, 0.15);
    transition: transform 0.3s ease;
  }

  .sidebar:not(.collapsed) {
    transform: translateX(0);
  }

  .content {
    padding: 16px;
  }

  .header-title h1 {
    font-size: 22px;
  }

  .task-grid {
    grid-template-columns: 1fr;
    gap: 14px;
  }

  .task-card-header {
    padding: 14px 16px;
  }

  .task-card-body {
    padding: 16px;
  }

  .task-card-footer {
    padding: 12px 16px;
  }
}

@media screen and (max-height: 600px) and (orientation: landscape) {
  .sidebar {
    width: 60px !important;
  }

  .logo-brand,
  .menu :deep(.t-menu__item-text),
  .user-detail {
    display: none;
  }

  .logo {
    justify-content: center;
  }

  .user-info {
    justify-content: center;
    padding: 12px;
  }

  .content {
    padding: 12px;
  }

  .page-header {
    margin-bottom: 16px;
  }

  .header-title h1 {
    font-size: 18px;
  }

  .task-grid {
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: 12px;
  }
}
</style>
