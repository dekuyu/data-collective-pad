<template>
  <t-config-provider>
    <!-- 登录页面独立展示 -->
    <div v-if="isLoginPage" class="login-layout">
      <router-view />
    </div>
    
    <!-- 带 TabBar 的主布局 -->
    <div v-else class="main-layout">
      <div :class="['main-content', { 'hide-tabbar': hideTabBar }]">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </div>
      
      <!-- 悬浮 TabBar 容器 -->
      <div v-if="!hideTabBar" class="tabbar-container">
        <!-- 底部 TabBar -->
        <div class="tabbar">
          <!-- 粒子效果 -->
          <div class="tabbar-particles">
            <div class="particle"></div>
            <div class="particle"></div>
            <div class="particle"></div>
            <div class="particle"></div>
            <div class="particle"></div>
            <div class="particle"></div>
            <div class="particle"></div>
            <div class="particle"></div>
            <div class="particle"></div>
            <div class="particle"></div>
            <div class="light-dot"></div>
            <div class="light-dot"></div>
            <div class="light-dot"></div>
            <div class="light-dot"></div>
            <div class="light-dot"></div>
          </div>
          
          <div 
            v-for="tab in tabs" 
            :key="tab.path"
            :class="['tabbar-item', { active: currentPath === tab.path }]"
            @click="handleTabClick(tab.path)"
          >
            <div class="tabbar-icon">
              <t-icon :name="tab.icon" :size="currentPath === tab.path ? 28 : 24" />
            </div>
            <span class="tabbar-text">{{ tab.label }}</span>
            <div class="tabbar-indicator" v-if="currentPath === tab.path"></div>
          </div>
          
          <!-- 用户/退出按钮 -->
          <div 
            :class="['tabbar-item', 'tabbar-user', { active: showUserMenu }]"
            @click="toggleUserMenu"
          >
            <div class="tabbar-icon">
              <t-icon name="user-circle" :size="currentPath === '/home' && !showUserMenu ? 24 : 28" />
            </div>
            <span class="tabbar-text">我的</span>
            <div class="tabbar-indicator" v-if="showUserMenu"></div>
            
            <!-- 用户弹出菜单 -->
            <Transition name="menu-float">
              <div v-if="showUserMenu" class="user-menu" @click.stop>
                <div class="user-menu-header">
                  <div class="user-avatar">
                    <t-icon name="user" size="28" />
                  </div>
                  <div class="user-info">
                    <div class="user-name">{{ currentUser?.name || '用户' }}</div>
                    <div class="user-role">{{ currentUser?.role || '操作员' }}</div>
                  </div>
                </div>
                <div class="user-menu-divider"></div>
                <div class="user-menu-item" @click.stop="handleLogout">
                  <t-icon name="poweroff" size="18" />
                  <span>退出登录</span>
                </div>
              </div>
            </Transition>
          </div>
        </div>
        <!-- 遮罩层 -->
        <div 
          v-if="showUserMenu" 
          class="menu-overlay" 
          @click="closeUserMenu"
        ></div>
      </div>
    </div>
  </t-config-provider>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useDeviceStore } from '@/stores/device'
import { useDatabase } from './composables/useDatabase'
import { DialogPlugin } from 'tdesign-vue-next'

const router = useRouter()
const route = useRoute()
const deviceStore = useDeviceStore()
const { initDatabase } = useDatabase()

// 用户菜单展开状态
const showUserMenu = ref(false)

// TabBar 配置 - 与首页图标保持一致
const tabs = [
  { path: '/home', label: '首页', icon: 'home' },
  { path: '/receiving-inspection', label: '受入检查', icon: 'login' },
  { path: '/shipping-inspection', label: '出货检查', icon: 'logout' },
  { path: '/process-inspection', label: '工程检查', icon: 'setting' }
]

// 当前路径
const currentPath = ref(route.path)

// 判断是否为登录页面
const isLoginPage = computed(() => {
  return route.path === '/login'
})

// 判断是否隐藏 TabBar
const hideTabBar = computed(() => {
  return route.meta.hideTabBar === true
})

// 当前用户信息
const currentUser = computed(() => {
  const user = deviceStore.user
  return user ? {
    ...user,
    role: (user as any).role || '操作员'
  } : null
})

// Tab 点击处理
const handleTabClick = (path: string) => {
  if (currentPath.value !== path) {
    router.push(path)
  }
}

// 用户菜单切换
const toggleUserMenu = () => {
  showUserMenu.value = !showUserMenu.value
}

// 关闭用户菜单
const closeUserMenu = () => {
  showUserMenu.value = false
}

// 退出登录
const handleLogout = () => {
  closeUserMenu()
  const dialog = DialogPlugin.confirm({
    header: '退出登录',
    body: '确定要退出登录吗？',
    confirmBtn: '确认',
    cancelBtn: '取消',
    onConfirm: () => {
      dialog.destroy()
      deviceStore.logout()
      router.replace('/login')
    },
    onCancel: () => {
      dialog.destroy()
    }
  })
}

// 监听路由变化
watch(() => route.path, (newPath) => {
  currentPath.value = newPath
}, { immediate: true })

// 应用挂载时初始化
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

/* 设置 HTML、body 和 #app 占满全屏 */
html, body, #app {
  width: 100%;
  height: 100%;
  overflow: hidden;
}

/* ========== 登录页面布局 ========== */
.login-layout {
  width: 100%;
  height: 100%;
}

/* ========== 主布局 ========== */
.main-layout {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  /* 内容区背景渐变，让毛玻璃效果更明显 */
  background: linear-gradient(
    180deg,
    #f5f7fa 0%,
    #e8ecf1 50%,
    #dce1e8 100%
  );
}

.main-content {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  /* 内容区底部留出TabBar空间 */
  padding-bottom: 90px;
}

/* 隐藏TabBar时的内容区域样式 */
.main-content.hide-tabbar {
  padding-bottom: 0;
}

/* ========== TabBar 容器 - 悬浮卡片毛玻璃效果 ========== */
.tabbar-container {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  padding: 0 24px;
  padding-bottom: calc(12px + env(safe-area-inset-bottom));
  pointer-events: none;
  display: flex;
  justify-content: center;
}

.tabbar {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-around;
  padding: 8px 6px;
  /* 悬浮毛玻璃卡片效果 */
  background: rgba(255, 255, 255, 0.75);
  backdrop-filter: blur(40px) saturate(200%);
  -webkit-backdrop-filter: blur(40px) saturate(200%);
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.8);
  box-shadow: 
    0 12px 48px rgba(0, 0, 0, 0.18),
    0 4px 16px rgba(0, 0, 0, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.95),
    inset 0 -1px 0 rgba(0, 0, 0, 0.05);
  overflow: visible;
  pointer-events: auto;
  /* 限制最大宽度，悬浮效果 */
  max-width: 520px;
  width: 100%;
}

/* 顶部光泽效果 */
.tabbar::before {
  content: '';
  position: absolute;
  top: 1px;
  left: 12px;
  right: 12px;
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(255, 255, 255, 0.9) 20%,
    rgba(255, 255, 255, 1) 50%,
    rgba(255, 255, 255, 0.9) 80%,
    transparent 100%
  );
  pointer-events: none;
  border-radius: 1px;
}

/* TabBar 物品项 - 悬浮选中效果 */
.tabbar-item {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  max-width: 72px;
  cursor: pointer;
  padding: 8px 6px 6px;
  transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
  -webkit-tap-highlight-color: transparent;
  z-index: 1;
  border-radius: 14px;
}

.tabbar-item:active {
  transform: scale(0.92);
}

.tabbar-icon {
  width: 44px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary, #888);
  transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
  margin-bottom: 2px;
  border-radius: 12px;
}

.tabbar-item.active .tabbar-icon {
  color: var(--status-primary, #1a365d);
  transform: translateY(-2px) scale(1.1);
  background: linear-gradient(135deg, rgba(26, 54, 93, 0.12) 0%, rgba(26, 54, 93, 0.08) 100%);
  box-shadow: 0 4px 12px rgba(26, 54, 93, 0.2);
}

.tabbar-text {
  font-size: 11px;
  font-weight: 500;
  color: var(--text-secondary, #888);
  transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
  white-space: nowrap;
  letter-spacing: 0.2px;
}

.tabbar-item.active .tabbar-text {
  color: var(--status-primary, #1a365d);
  font-weight: 700;
  transform: scale(1.05);
}

/* 选中状态指示器 - 圆点+光晕 */
.tabbar-indicator {
  position: absolute;
  bottom: 2px;
  width: 6px;
  height: 6px;
  background: var(--status-primary, #1a365d);
  border-radius: 50%;
  box-shadow: 
    0 0 8px rgba(26, 54, 93, 0.6),
    0 0 16px rgba(26, 54, 93, 0.4);
  animation: indicator-pulse 2s ease-in-out infinite;
}

@keyframes indicator-pulse {
  0%, 100% { 
    box-shadow: 0 0 8px rgba(26, 54, 93, 0.6), 0 0 16px rgba(26, 54, 93, 0.4);
    transform: scale(1);
  }
  50% { 
    box-shadow: 0 0 12px rgba(26, 54, 93, 0.8), 0 0 24px rgba(26, 54, 93, 0.5);
    transform: scale(1.15);
  }
}

/* TabBar 激活状态图标效果 */
.tabbar-item.active .tabbar-icon :deep(.t-icon) {
  filter: drop-shadow(0 2px 4px rgba(26, 54, 93, 0.25));
}

/* 粒子效果容器 */
.tabbar-particles {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  overflow: hidden;
  border-radius: 20px;
  z-index: 0;
}

/* 粒子样式 */
.particle {
  position: absolute;
  width: 3px;
  height: 3px;
  background: rgba(26, 54, 93, 0.3);
  border-radius: 50%;
  animation: float-particle 4s ease-in-out infinite;
}

.particle:nth-child(1) { left: 10%; top: 20%; animation-delay: 0s; animation-duration: 5s; }
.particle:nth-child(2) { left: 25%; top: 60%; animation-delay: 0.5s; animation-duration: 4.5s; }
.particle:nth-child(3) { left: 40%; top: 30%; animation-delay: 1s; animation-duration: 5.5s; }
.particle:nth-child(4) { left: 55%; top: 70%; animation-delay: 1.5s; animation-duration: 4s; }
.particle:nth-child(5) { left: 70%; top: 25%; animation-delay: 2s; animation-duration: 5.2s; }
.particle:nth-child(6) { left: 85%; top: 55%; animation-delay: 2.5s; animation-duration: 4.8s; }
.particle:nth-child(7) { left: 15%; top: 80%; animation-delay: 0.3s; animation-duration: 5.3s; }
.particle:nth-child(8) { left: 60%; top: 15%; animation-delay: 1.2s; animation-duration: 4.2s; }
.particle:nth-child(9) { left: 80%; top: 40%; animation-delay: 0.8s; animation-duration: 5.1s; }
.particle:nth-child(10) { left: 35%; top: 85%; animation-delay: 1.8s; animation-duration: 4.6s; }

@keyframes float-particle {
  0%, 100% { 
    transform: translate(0, 0) scale(1);
    opacity: 0.3;
  }
  25% { 
    transform: translate(8px, -12px) scale(1.2);
    opacity: 0.6;
  }
  50% { 
    transform: translate(-5px, -20px) scale(0.8);
    opacity: 0.4;
  }
  75% { 
    transform: translate(10px, -10px) scale(1.1);
    opacity: 0.5;
  }
}

/* 光点效果 */
.light-dot {
  position: absolute;
  width: 4px;
  height: 4px;
  background: radial-gradient(circle, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0) 100%);
  border-radius: 50%;
  animation: twinkle 3s ease-in-out infinite;
}

.light-dot:nth-child(11) { left: 8%; top: 15%; animation-delay: 0s; }
.light-dot:nth-child(12) { left: 30%; top: 45%; animation-delay: 0.7s; }
.light-dot:nth-child(13) { left: 50%; top: 25%; animation-delay: 1.4s; }
.light-dot:nth-child(14) { left: 72%; top: 65%; animation-delay: 2.1s; }
.light-dot:nth-child(15) { left: 90%; top: 35%; animation-delay: 0.4s; }

@keyframes twinkle {
  0%, 100% { 
    opacity: 0;
    transform: scale(0.5);
  }
  50% { 
    opacity: 1;
    transform: scale(1.5);
  }
}

/* ========== 用户菜单样式 - Mac风格 ========== */
.tabbar-user {
  position: relative;
}

.tabbar-user.active .tabbar-icon {
  color: var(--status-primary, #1a365d);
}

.tabbar-user.active .tabbar-text {
  color: var(--status-primary, #1a365d);
}

.tabbar-user.active {
  background: rgba(0, 0, 0, 0.05);
}

/* 用户弹出菜单 - Mac风格毛玻璃 */
.user-menu {
  position: absolute;
  bottom: calc(100% + 12px);
  right: 0;
  width: 220px;
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(40px) saturate(200%);
  -webkit-backdrop-filter: blur(40px) saturate(200%);
  border-radius: 12px;
  border: 0.5px solid rgba(255, 255, 255, 0.6);
  box-shadow: 
    0 16px 48px rgba(0, 0, 0, 0.2),
    0 4px 16px rgba(0, 0, 0, 0.1),
    inset 0 0.5px 0 rgba(255, 255, 255, 0.8);
  overflow: hidden;
  z-index: 1001;
}

.user-menu-header {
  display: flex;
  align-items: center;
  padding: 14px 16px;
  background: linear-gradient(135deg, rgba(26, 54, 93, 0.08) 0%, rgba(26, 54, 93, 0.03) 100%);
}

.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #1a365d 0%, #2d5a87 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  box-shadow: 0 2px 8px rgba(26, 54, 93, 0.25);
}

.user-info {
  margin-left: 12px;
  flex: 1;
}

.user-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary, #1a365d);
  margin-bottom: 2px;
}

.user-role {
  font-size: 12px;
  color: var(--text-secondary, #666666);
}

.user-menu-divider {
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(0, 0, 0, 0.08), transparent);
  margin: 0 12px;
}

.user-menu-item {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  cursor: pointer;
  transition: all 0.15s ease;
  color: var(--status-danger, #e54d42);
}

.user-menu-item:hover {
  background: rgba(229, 77, 66, 0.1);
}

.user-menu-item:active {
  background: rgba(229, 77, 66, 0.15);
}

.user-menu-item span {
  margin-left: 10px;
  font-size: 14px;
  font-weight: 500;
}

/* 菜单弹出动画 */
.menu-float-enter-active {
  transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.menu-float-leave-active {
  transition: all 0.15s ease-out;
}

.menu-float-enter-from {
  opacity: 0;
  transform: translateY(10px) scale(0.95);
}

.menu-float-leave-to {
  opacity: 0;
  transform: translateY(5px) scale(0.98);
}

/* 遮罩层 - Mac风格淡出 */
.menu-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.15);
  z-index: 999;
}

/* ========== 页面切换动画 ========== */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}

.fade-enter-from {
  opacity: 0.8;
  transform: translateX(10px);
}

.fade-leave-to {
  opacity: 0.8;
  transform: translateX(-10px);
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
  font-size: 32px !important;
  width: 56px !important;
  height: 56px !important;
  line-height: 56px !important;
  right: 16px !important;
  top: 16px !important;
  border-radius: 50% !important;
  transition: all 0.2s ease !important;
}

.t-dialog__close-btn:hover {
  background: rgba(0, 0, 0, 0.05) !important;
}

.t-dialog__close-btn .t-icon {
  font-size: 32px !important;
  width: 32px !important;
  height: 32px !important;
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
  border: 2px solid rgba(0, 0, 0, 0.1) !important;
  transition: all 0.2s ease !important;
}

.t-input:hover {
  border-color: rgba(0, 0, 0, 0.2) !important;
}

.t-input:focus {
  border-color: var(--status-primary, #1a365d) !important;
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
  border: 2px solid rgba(0, 0, 0, 0.1) !important;
}

/* 级联选择器 */
.t-cascader {
  font-size: 16px !important;
  height: 52px !important;
  border-radius: 10px !important;
}

/* 单选/复选框 */
.t-radio, .t-checkbox {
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
  border-bottom: 1px solid rgba(0, 0, 0, 0.06) !important;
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
  background: rgba(0, 0, 0, 0.15);
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 0, 0, 0.25);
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

/* ========== CSS 变量定义 ========== */
:root {
  /* 颜色变量 */
  --status-primary: #1a365d;
  --status-primary-dark: #122540;
  --status-primary-bg: #e6f0ff;
  --status-primary-border: #91c0ff;
  
  --status-success: #52c41a;
  --status-success-bg: #f6ffed;
  --status-success-border: #b7eb8f;
  
  --status-warning: #fa8c16;
  --status-warning-bg: #fff7e6;
  --status-warning-border: #ffd591;
  
  --status-danger: #f5222d;
  --status-danger-bg: #fff1f0;
  --status-danger-border: #ffccc7;
  
  --text-primary: #1a365d;
  --text-secondary: #666666;
  --text-hint: #999999;
  
  --bg-page: #f5f7fa;
  --bg-white: #ffffff;
  --bg-secondary: #f8fafc;
  --bg-tertiary: #f0f4f8;
  --bg-disabled: #e0e0e0;
  
  --border-color: #e2e8f0;
  
  /* 阴影 */
  --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.08);
  --shadow-md: 0 2px 8px rgba(0, 0, 0, 0.1);
  --shadow-lg: 0 4px 16px rgba(0, 0, 0, 0.12);
  --shadow-card: 0 2px 12px rgba(0, 0, 0, 0.06);
  
  /* 间距 */
  --space-xs: 4px;
  --space-sm: 8px;
  --space-md: 12px;
  --space-lg: 16px;
  --space-xl: 20px;
  --space-2xl: 24px;
  
  /* 圆角 */
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 14px;
  --radius-xl: 18px;
  
  /* 字体大小 */
  --font-size-sm: 13px;
  --font-size-md: 15px;
  --font-size-lg: 17px;
  --font-size-xl: 18px;
  --font-size-2xl: 20px;
  
  /* 触摸目标 */
  --touch-target: 48px;
  --touch-target-lg: 56px;
}

/* ========== 暗色模式支持（可选） ========== */
@media (prefers-color-scheme: dark) {
  :root {
    /* 如需支持暗色模式，可在此调整变量 */
  }
}
</style>
