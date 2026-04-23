<template>
  <div class="receiving-inspection-container">
    <!-- 固定头部 -->
    <div class="page-header">
      <div class="header-title">
        <div class="title-row">
          <div class="title-icon receiving">
            <t-icon name="login" size="24px" />
          </div>
          <div class="title-content">
            <h1>受入检查</h1>
            <p class="header-subtitle">入库检验任务列表</p>
          </div>
        </div>
        <div class="header-stats" v-if="total > 0">
          <span class="stat-badge">
            <t-icon name="list" size="14px" />
            {{ total }} 个任务
          </span>
        </div>
      </div>
    </div>

    <!-- 可滚动内容区域 -->
    <div class="scrollable-content">
    <!-- 任务卡片网格 -->
    <div class="task-grid" v-if="taskList.length > 0">
      <div v-for="task in taskList" :key="task.id" class="task-card" @click="goToInspection(task)">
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

    <!-- 加载更多状态 -->
    <div v-if="loadingMore" class="loading-more">
      <t-loading size="small" text="加载更多..." />
    </div>

    <!-- 没有更多数据 -->
    <div v-if="!loading && !loadingMore && taskList.length > 0 && !hasMore" class="no-more-data">
      已加载全部 {{ total }} 条数据
    </div>
    </div>

    <!-- 详情模态框 -->
    <t-dialog v-model:visible="detailVisible" header="任务详情" width="680px" :footer="false" class="detail-dialog">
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
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import request from '@/utils/request'
import { MessagePlugin } from 'tdesign-vue-next'

const router = useRouter()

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

const PAGE_SIZE = 16
const loading = ref(false)
const loadingMore = ref(false)
const total = ref(0)
const currentPage = ref(1)
const taskList = ref<LotItem[]>([])
const hasMore = ref(true)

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
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// @ts-ignore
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

const fetchLotsList = async (isLoadMore = false) => {
  const params: LotsListReq = {
    page: isLoadMore ? currentPage.value + 1 : 1,
    size: PAGE_SIZE,
    startWorkDate: '',
    endWorkDate: '',
    type: 1,
    status: [1, 4]
  }

  if (isLoadMore) {
    loadingMore.value = true
  } else {
    loading.value = true
  }

  try {
    const res = await request.post('/api/v2/lots/list', params) as LotsListRes
    const newList = res.list || []
    if (isLoadMore) {
      taskList.value = [...taskList.value, ...newList]
      currentPage.value++
    } else {
      taskList.value = newList
      currentPage.value = 1
    }
    total.value = res.total || 0
    hasMore.value = taskList.value.length < total.value
  } catch (e) {
    if (!isLoadMore) {
      taskList.value = []
      total.value = 0
    }
    MessagePlugin.error('获取受入检查任务失败')
    console.error('fetchLotsList failed:', e)
  } finally {
    loading.value = false
    loadingMore.value = false
  }
}

// 监听滚动加载更多
const scrollHandler = () => {
  const scrollEl = document.querySelector('.scrollable-content')
  if (!scrollEl) return
  const { scrollTop, scrollHeight, clientHeight } = scrollEl
  if (scrollTop + clientHeight >= scrollHeight - 100 && !loadingMore.value && hasMore.value) {
    fetchLotsList(true)
  }
}

onMounted(() => {
  fetchLotsList()
  const scrollEl = document.querySelector('.scrollable-content')
  if (scrollEl) {
    scrollEl.addEventListener('scroll', scrollHandler)
  }
})

onUnmounted(() => {
  const scrollEl = document.querySelector('.scrollable-content')
  if (scrollEl) {
    scrollEl.removeEventListener('scroll', scrollHandler)
  }
})
</script>

<style scoped>
.receiving-inspection-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--bg-page, #f5f7fa);
  padding: 16px;
  overflow: hidden;
}

/* ========== 页面头部（固定） ========== */
.page-header {
  flex-shrink: 0;
  margin-bottom: 16px;
}

/* ========== 可滚动内容区域 ========== */
.scrollable-content {
  flex: 1;
  overflow-y: auto;
  min-height: 0;
}

.header-title {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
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
  box-shadow: 0 4px 16px rgba(24, 144, 255, 0.3);
}

.title-icon.receiving {
  background: linear-gradient(135deg, #1890ff 0%, #096dd9 100%);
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

.header-stats {
  flex-shrink: 0;
}

.stat-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  background: var(--bg-white, #fff);
  border-radius: 20px;
  font-size: 13px;
  color: var(--text-secondary, #666);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

/* ========== 任务卡片网格 ========== */
.task-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 16px;
  padding-bottom: 16px;
}

.task-card {
  background: var(--bg-white, #fff);
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  cursor: pointer;
  transition: all 0.25s ease;
  overflow: hidden;
  border: 2px solid transparent;
  display: flex;
  flex-direction: column;
}

.task-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.12);
  border-color: rgba(24, 144, 255, 0.3);
}

.task-card:active {
  transform: translateY(-2px);
}

.task-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: linear-gradient(135deg, #f8fafc 0%, #edf2f7 100%);
  border-bottom: 1px solid var(--border-color, #e2e8f0);
}

.task-id {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-secondary, #666);
}

.task-id .t-icon {
  color: var(--text-hint, #999);
}

.status-tag {
  font-weight: 600 !important;
}

.task-card-body {
  padding: 20px;
  flex: 1;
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
  color: #1890ff;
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
  color: var(--text-hint, #999);
  font-weight: 500;
}

.info-value {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary, #1a365d);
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
  border-top: 1px solid var(--border-color, #e2e8f0);
}

.task-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--text-hint, #999);
}

.task-action {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 600;
  color: #1890ff;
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
  min-height: 300px;
  text-align: center;
}

/* ========== 加载更多 ========== */
.loading-more {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
}

.no-more-data {
  text-align: center;
  padding: 20px;
  color: var(--text-hint, #999);
  font-size: 13px;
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
  color: var(--text-secondary, #666);
  margin: 0 0 8px;
}

.empty-hint {
  font-size: 15px;
  color: var(--text-hint, #999);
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
  color: var(--text-primary, #1a365d);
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
  border-top: 1px solid var(--border-color, #e2e8f0);
}

.enter-btn {
  min-width: 160px;
  height: 52px !important;
  font-size: 16px !important;
  font-weight: 600 !important;
  border-radius: 12px !important;
  background: linear-gradient(135deg, #1890ff 0%, #096dd9 100%) !important;
  border: none !important;
  box-shadow: 0 4px 16px rgba(24, 144, 255, 0.3) !important;
}

.enter-btn:hover {
  box-shadow: 0 6px 24px rgba(24, 144, 255, 0.4) !important;
}

/* ========== 响应式 ========== */
@media screen and (max-width: 768px) {
  .task-grid {
    grid-template-columns: 1fr;
    gap: 14px;
  }

  .header-title {
    flex-direction: column;
    gap: 12px;
  }

  .title-content h1 {
    font-size: 20px;
  }
}
</style>
