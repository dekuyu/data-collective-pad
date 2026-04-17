<template>
  <t-config-provider>
    <!-- 路由视图，用于显示当前路由对应的组件 -->
    <router-view />
  </t-config-provider>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useDatabase } from './composables/useDatabase'

const { initDatabase } = useDatabase()

// 应用挂载时初始化本地数据库
onMounted(async () => {
  try {
    await initDatabase()
  } catch (error) {
    console.error('Failed to initialize database:', error)
  }
})
</script>

<style>
/* 全局样式重置 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  -webkit-tap-highlight-color: transparent;
}

/* 设置 HTML、body 和 #app 占满全屏，禁止滚动 */
html, body, #app {
  width: 100%;
  height: 100%;
  overflow: hidden;
}

/* ========== TDesign 组件全局样式覆盖 ========== */

/* 全局按钮 - 平板端优化 */
.t-button {
  height: 48px !important;
  font-size: 15px !important;
  padding: 0 24px !important;
  border-radius: 10px !important;
  font-weight: 500 !important;
  transition: all 0.2s ease !important;
}

.t-button:active {
  transform: scale(0.98) !important;
}

.t-button--size-medium {
  height: 52px !important;
  padding: 0 28px !important;
  font-size: 16px !important;
}

.t-button--size-large {
  height: 56px !important;
  padding: 0 32px !important;
  font-size: 17px !important;
}

/* 弹窗中的按钮 */
.t-dialog .t-button {
  min-width: 120px;
  height: 52px !important;
  font-size: 16px !important;
  border-radius: 10px !important;
}

/* 模态框关闭图标 */
.t-dialog__close-btn {
  font-size: 24px !important;
  width: 48px !important;
  height: 48px !important;
  line-height: 48px !important;
  right: 16px !important;
  top: 16px !important;
  border-radius: 50% !important;
  transition: all 0.2s ease !important;
}

.t-dialog__close-btn:hover {
  background: #f0f4f8 !important;
}

.t-dialog__close-btn .t-icon {
  font-size: 24px !important;
  width: 24px !important;
  height: 24px !important;
}

/* 弹窗标题 */
.t-dialog__header {
  font-size: 20px !important;
  font-weight: 600 !important;
  padding: 24px 24px 16px !important;
}

/* 弹窗内容 */
.t-dialog__body {
  font-size: 16px !important;
  padding: 24px 32px !important;
}

/* 弹窗容器 */
.t-dialog {
  border-radius: 16px !important;
  overflow: hidden;
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.15) !important;
}

.t-dialog__wrap {
  border-radius: 16px !important;
}

/* 输入框 */
.t-input {
  font-size: 16px !important;
  height: 52px !important;
  border-radius: 10px !important;
  border: 2px solid #e2e8f0 !important;
  transition: all 0.2s ease !important;
}

.t-input:hover {
  border-color: #cbd5e0 !important;
}

.t-input:focus {
  border-color: #1a365d !important;
  box-shadow: 0 0 0 3px rgba(26, 54, 93, 0.1) !important;
}

.t-input--size-medium {
  height: 56px !important;
}

.t-input--size-large {
  height: 60px !important;
}

.t-input__inner {
  height: 100% !important;
  font-size: 16px !important;
}

/* 下拉选择框 */
.t-select {
  font-size: 16px !important;
  height: 52px !important;
  border-radius: 10px !important;
}

.t-select--bordered {
  border: 2px solid #e2e8f0 !important;
}

.t-select:hover .t-select__wrap {
  border-color: #cbd5e0 !important;
}

/* 级联选择器 */
.t-cascader {
  font-size: 16px !important;
  height: 52px !important;
  border-radius: 10px !important;
}

/* 单选/复选框 */
.t-radio {
  font-size: 16px !important;
}

.t-checkbox {
  font-size: 16px !important;
}

.t-radio-button {
  height: 48px !important;
  padding: 0 24px !important;
  font-size: 16px !important;
}

/* 警告提示 */
.t-alert {
  font-size: 15px !important;
  padding: 16px 20px !important;
  border-radius: 10px !important;
}

/* 加载提示 */
.t-loading {
  font-size: 16px !important;
}

/* 标签 */
.t-tag {
  font-size: 14px !important;
  padding: 6px 14px !important;
  border-radius: 6px !important;
}

/* 数字输入框 */
.t-input-number {
  height: 52px !important;
  font-size: 16px !important;
  border-radius: 10px !important;
}

/* 菜单 */
.t-menu {
  font-size: 15px !important;
}

.t-menu-item {
  height: 52px !important;
  padding: 0 20px !important;
  border-radius: 8px !important;
  margin: 4px 8px !important;
}

.t-menu-item:hover {
  background: rgba(26, 54, 93, 0.05) !important;
}

.t-menu-item--active {
  background: rgba(26, 54, 93, 0.1) !important;
  color: #1a365d !important;
  font-weight: 600 !important;
}

/* 卡片 */
.t-card {
  border-radius: 14px !important;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06) !important;
  transition: all 0.25s ease !important;
}

.t-card:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1) !important;
}

.t-card__header {
  padding: 20px 24px !important;
  border-bottom: 1px solid #e2e8f0 !important;
}

.t-card__body {
  padding: 20px 24px !important;
}

/* 表格 */
.t-table {
  font-size: 15px !important;
}

.t-table th {
  font-size: 14px !important;
  font-weight: 600 !important;
  background: #f7fafc !important;
  padding: 14px 16px !important;
}

.t-table td {
  padding: 14px 16px !important;
}

/* ========== 平板端触摸优化 ========== */

@media (hover: none) and (pointer: coarse) {
  /* 触摸设备 */
  .t-button:active {
    opacity: 0.9 !important;
  }

  /* 增大触摸反馈区域 */
  .t-select,
  .t-cascader,
  .t-input {
    min-height: 52px !important;
  }

  /* 移除输入框的点击高亮 */
  .t-input__inner {
    -webkit-tap-highlight-color: transparent;
  }
}

/* ========== 响应式字体大小 ========== */

@media screen and (max-width: 600px) {
  .t-button {
    height: 46px !important;
    font-size: 14px !important;
    padding: 0 20px !important;
  }

  .t-button--size-large {
    height: 50px !important;
    font-size: 15px !important;
  }

  .t-input {
    height: 48px !important;
    font-size: 15px !important;
  }

  .t-dialog__header {
    font-size: 18px !important;
  }

  .t-dialog__body {
    font-size: 15px !important;
    padding: 20px !important;
  }
}

/* ========== 滚动条样式 ========== */

::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: #cbd5e0;
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: #a0aec0;
}

/* ========== 焦点状态 ========== */

:focus-visible {
  outline: 2px solid #1a365d;
  outline-offset: 2px;
}

/* ========== 平滑滚动 ========== */

html {
  scroll-behavior: smooth;
}
</style>
