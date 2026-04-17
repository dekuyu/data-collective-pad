<template>
  <div class="header">
    <div class="header-left">
      <div class="device-info">
        <h1>{{ pageTitle }}</h1>
        <div class="meta-info">
          <span v-if="taskInfo" class="device-code">
            <t-icon name="document" size="16px" />
            任务ID: {{ taskInfo.id }}
          </span>
          <span v-if="taskInfo" class="device-code">
            <t-icon name="components" size="16px" />
            {{ taskInfo.partName }}({{ taskInfo.partNo }})
          </span>
          <span v-else class="device-code">
            <t-icon name="barcode" size="16px" />
            {{ deviceCode }}
          </span>
        </div>
      </div>
    </div>
    <div class="header-right">
      <t-button 
        theme="primary" 
        size="large" 
        :loading="submitting" 
        @click="$emit('submit')"
        class="submit-btn"
      >
        <template #icon>
          <t-icon name="check-circle" />
        </template>
        提交审批
      </t-button>
    </div>
  </div>
</template>

<script setup lang="ts">
// 录入页面头部：展示任务信息，并提供"提交审批"入口
interface TaskInfo {
  id: string | number
  partName: string
  partNo: string
}

defineProps<{
  pageTitle: string
  taskInfo?: TaskInfo | null
  deviceCode?: string
  submitting: boolean
}>()

defineEmits<{
  submit: []
}>()
</script>

<style scoped>
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  background: #ffffff;
  padding: 20px 28px;
  border-radius: 16px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
  flex-shrink: 0;
}

.header-left {
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
}

.device-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.device-info h1 {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  color: #1a202c;
  line-height: 1.3;
}

.meta-info {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.device-code {
  font-size: 14px;
  color: #718096;
  display: flex;
  align-items: center;
  gap: 6px;
}

.device-code .t-icon {
  color: #a0aec0;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

.submit-btn {
  min-width: 140px;
  height: 56px !important;
  font-size: 17px !important;
  font-weight: 600 !important;
  border-radius: 12px !important;
  background: linear-gradient(135deg, #1a365d 0%, #2c5282 100%) !important;
  border: none !important;
  box-shadow: 0 4px 16px rgba(26, 54, 93, 0.3) !important;
  transition: all 0.25s ease !important;
}

.submit-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 24px rgba(26, 54, 93, 0.4) !important;
}

.submit-btn:active {
  transform: translateY(0);
}

/* ========== 平板端响应式 ========== */

@media screen and (max-width: 900px) and (orientation: portrait) {
  .header {
    padding: 16px 20px;
    border-radius: 12px;
  }

  .device-info h1 {
    font-size: 20px;
  }

  .meta-info {
    gap: 12px;
  }

  .device-code {
    font-size: 13px;
  }

  .submit-btn {
    min-width: 120px;
    height: 48px !important;
    font-size: 15px !important;
  }
}

@media screen and (max-width: 600px) {
  .header {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
    padding: 16px;
  }

  .header-left {
    width: 100%;
  }

  .meta-info {
    flex-direction: column;
    gap: 6px;
  }

  .header-right {
    width: 100%;
  }

  .submit-btn {
    width: 100%;
    min-width: unset;
    height: 52px !important;
  }
}

@media screen and (max-height: 600px) and (orientation: landscape) {
  .header {
    padding: 12px 20px;
    margin-bottom: 12px;
  }

  .device-info h1 {
    font-size: 18px;
  }

  .meta-info {
    display: none;
  }

  .submit-btn {
    height: 44px !important;
    font-size: 14px !important;
    min-width: 100px;
  }
}
</style>
