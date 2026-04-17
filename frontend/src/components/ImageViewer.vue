<template>
  <teleport to="body">
    <transition name="fade">
      <div v-if="visible" class="image-viewer-overlay" @click.self="handleClose">
        <div class="image-viewer-container">
          <!-- 工具栏 -->
          <div class="image-viewer-toolbar">
            <t-button theme="default" variant="text" size="large" @click="handleClose" class="toolbar-btn">
              <template #icon>
                <t-icon name="close" />
              </template>
              关闭
            </t-button>
            <div class="image-counter">
              {{ currentIndex + 1 }} / {{ images.length }}
            </div>
          </div>

          <!-- 主图区域 -->
          <div class="image-viewer-content">
            <button
              v-if="images.length > 1"
              class="nav-button prev"
              @click="handlePrev"
            >
              <t-icon name="chevron-left" size="32px" />
            </button>

            <div class="image-wrapper" :style="{ transform: `scale(${scale}) translate(${translate.x}px, ${translate.y}px)` }">
              <img
                :src="currentImageUrl"
                :alt="`图片 ${currentIndex + 1}`"
                @wheel.prevent="handleWheel"
                @mousedown="handleMouseDown"
                @touchstart="handleTouchStart"
                @touchmove="handleTouchMove"
                @touchend="handleTouchEnd"
              />
            </div>

            <button
              v-if="images.length > 1"
              class="nav-button next"
              @click="handleNext"
            >
              <t-icon name="chevron-right" size="32px" />
            </button>
          </div>

          <!-- 缩略图列表 -->
          <div v-if="images.length > 1" class="image-viewer-thumbnails">
            <div
              v-for="(img, idx) in images"
              :key="idx"
              class="thumbnail"
              :class="{ active: idx === currentIndex }"
              @click="currentIndex = idx"
            >
              <img :src="img" :alt="`缩略图 ${idx + 1}`" />
            </div>
          </div>

          <!-- 缩放控制 -->
          <div class="zoom-controls">
            <button class="zoom-btn" @click="zoomOut" :disabled="scale <= 0.25">
              <t-icon name="remove-circle" size="28px" />
            </button>
            <span class="zoom-level">{{ Math.round(scale * 100) }}%</span>
            <button class="zoom-btn" @click="zoomIn" :disabled="scale >= 5">
              <t-icon name="add-circle" size="28px" />
            </button>
            <button class="zoom-btn reset" @click="resetZoom">
              重置
            </button>
          </div>
        </div>
      </div>
    </transition>
  </teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'

interface Props {
  visible: boolean
  images: string[]
  initialIndex?: number
}

const props = withDefaults(defineProps<Props>(), {
  initialIndex: 0
})

const emit = defineEmits<{
  'update:visible': [value: boolean]
}>()

const currentIndex = ref(props.initialIndex)
const scale = ref(1)
const isDragging = ref(false)
const dragStart = ref({ x: 0, y: 0 })
const translate = ref({ x: 0, y: 0 })

// 触摸相关
const isTouching = ref(false)
const lastTouchDistance = ref(0)
const touchStartTranslate = ref({ x: 0, y: 0 })

// 当前图片 URL
const currentImageUrl = computed(() => props.images[currentIndex.value])

// 监听 visible 变化，重置状态
watch(() => props.visible, (newVal) => {
  if (newVal) {
    currentIndex.value = props.initialIndex
    resetZoom()
  }
})

// 关闭查看器
const handleClose = () => {
  emit('update:visible', false)
}

// 上一张
const handlePrev = () => {
  if (currentIndex.value > 0) {
    currentIndex.value--
  } else {
    currentIndex.value = props.images.length - 1 // 循环到最后一张
  }
  resetZoom()
}

// 下一张
const handleNext = () => {
  if (currentIndex.value < props.images.length - 1) {
    currentIndex.value++
  } else {
    currentIndex.value = 0 // 循环到第一张
  }
  resetZoom()
}

// 放大
const zoomIn = () => {
  if (scale.value < 5) {
    scale.value = Math.min(scale.value + 0.25, 5)
  }
}

// 缩小
const zoomOut = () => {
  if (scale.value > 0.25) {
    scale.value = Math.max(scale.value - 0.25, 0.25)
  }
}

// 重置缩放
const resetZoom = () => {
  scale.value = 1
  translate.value = { x: 0, y: 0 }
}

// 鼠标滚轮缩放
const handleWheel = (e: WheelEvent) => {
  if (e.deltaY < 0) {
    zoomIn()
  } else {
    zoomOut()
  }
}

// 鼠标按下
const handleMouseDown = (e: MouseEvent) => {
  if (scale.value > 1) {
    isDragging.value = true
    dragStart.value = { x: e.clientX - translate.value.x, y: e.clientY - translate.value.y }
    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
  }
}

// 鼠标移动
const handleMouseMove = (e: MouseEvent) => {
  if (isDragging.value) {
    translate.value = {
      x: e.clientX - dragStart.value.x,
      y: e.clientY - dragStart.value.y
    }
  }
}

// 鼠标抬起
const handleMouseUp = () => {
  isDragging.value = false
  document.removeEventListener('mousemove', handleMouseMove)
  document.removeEventListener('mouseup', handleMouseUp)
}

// 触摸开始
const handleTouchStart = (e: TouchEvent) => {
  if (e.touches.length === 2) {
    // 双指缩放
    isTouching.value = true
    lastTouchDistance.value = getTouchDistance(e.touches)
  } else if (e.touches.length === 1 && scale.value > 1) {
    // 单指拖动
    isDragging.value = true
    touchStartTranslate.value = { ...translate.value }
    dragStart.value = { x: e.touches[0].clientX - translate.value.x, y: e.touches[0].clientY - translate.value.y }
  }
}

// 触摸移动
const handleTouchMove = (e: TouchEvent) => {
  if (e.touches.length === 2 && isTouching.value) {
    // 双指缩放
    const distance = getTouchDistance(e.touches)
    const delta = distance - lastTouchDistance.value
    if (delta > 0) {
      zoomIn()
    } else if (delta < 0) {
      zoomOut()
    }
    lastTouchDistance.value = distance
  } else if (e.touches.length === 1 && isDragging.value) {
    // 单指拖动
    translate.value = {
      x: e.touches[0].clientX - dragStart.value.x,
      y: e.touches[0].clientY - dragStart.value.y
    }
  }
}

// 触摸结束
const handleTouchEnd = () => {
  isTouching.value = false
  isDragging.value = false
}

// 计算两指之间的距离
const getTouchDistance = (touches: TouchList): number => {
  const dx = touches[0].clientX - touches[1].clientX
  const dy = touches[0].clientY - touches[1].clientY
  return Math.sqrt(dx * dx + dy * dy)
}

// 键盘事件
const handleKeydown = (e: KeyboardEvent) => {
  if (!props.visible) return

  switch (e.key) {
    case 'Escape':
      handleClose()
      break
    case 'ArrowLeft':
      handlePrev()
      break
    case 'ArrowRight':
      handleNext()
      break
    case '+':
    case '=':
      zoomIn()
      break
    case '-':
      zoomOut()
      break
    case '0':
      resetZoom()
      break
  }
}

// 挂载时添加键盘监听
onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

// 组件卸载时移除监听
onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<style scoped>
.image-viewer-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.92);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
}

.image-viewer-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  position: relative;
}

.image-viewer-toolbar {
  position: absolute;
  top: var(--space-xl);
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: var(--space-xl);
  background: rgba(255, 255, 255, 0.12);
  backdrop-filter: blur(12px);
  padding: var(--space-md) var(--space-xl);
  border-radius: 30px;
  z-index: 10;
}

.toolbar-btn {
  color: #fff;
  height: var(--touch-target);
  min-width: 80px;
}

.toolbar-btn :deep(.t-button__text) {
  color: #fff;
}

.image-counter {
  color: #fff;
  font-size: var(--font-size-lg);
  font-weight: 500;
  min-width: 60px;
  text-align: center;
}

.image-viewer-content {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

.nav-button {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: 5;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(8px);
  border: 2px solid rgba(255, 255, 255, 0.3);
  color: #fff;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  -webkit-tap-highlight-color: transparent;
}

.nav-button:hover {
  background: rgba(255, 255, 255, 0.25);
  border-color: rgba(255, 255, 255, 0.5);
  transform: translateY(-50%) scale(1.05);
}

.nav-button:active {
  transform: translateY(-50%) scale(0.95);
}

.nav-button.prev {
  left: var(--space-xl);
}

.nav-button.next {
  right: var(--space-xl);
}

.image-wrapper {
  max-width: 90%;
  max-height: 80%;
  transition: transform 0.15s ease;
  cursor: grab;
  touch-action: none;
}

.image-wrapper:active {
  cursor: grabbing;
}

.image-wrapper img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  display: block;
  border-radius: var(--radius-lg);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
}

.image-viewer-thumbnails {
  position: absolute;
  bottom: var(--space-xl);
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: var(--space-md);
  padding: var(--space-md);
  background: rgba(255, 255, 255, 0.12);
  backdrop-filter: blur(12px);
  border-radius: var(--radius-xl);
  max-width: 90%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.thumbnail {
  width: 72px;
  height: 72px;
  border-radius: var(--radius-lg);
  overflow: hidden;
  cursor: pointer;
  border: 3px solid transparent;
  transition: all 0.2s ease;
  flex-shrink: 0;
  opacity: 0.6;
}

.thumbnail:hover {
  opacity: 0.85;
  border-color: rgba(255, 255, 255, 0.5);
}

.thumbnail.active {
  opacity: 1;
  border-color: #fff;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.zoom-controls {
  position: absolute;
  bottom: var(--space-xl);
  right: var(--space-xl);
  display: flex;
  align-items: center;
  gap: var(--space-md);
  background: rgba(255, 255, 255, 0.12);
  backdrop-filter: blur(12px);
  padding: var(--space-md) var(--space-lg);
  border-radius: 30px;
  z-index: 5;
}

.zoom-btn {
  width: 48px;
  height: 48px;
  border: none;
  background: transparent;
  color: #fff;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all 0.2s ease;
  -webkit-tap-highlight-color: transparent;
}

.zoom-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.15);
}

.zoom-btn:active:not(:disabled) {
  background: rgba(255, 255, 255, 0.25);
  transform: scale(0.95);
}

.zoom-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.zoom-btn.reset {
  width: auto;
  padding: 0 var(--space-md);
  font-size: var(--font-size-md);
  font-weight: 500;
}

.zoom-level {
  color: #fff;
  font-size: var(--font-size-lg);
  font-weight: 500;
  min-width: 60px;
  text-align: center;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* 平板端适配 */
@media (max-width: 768px) {
  .nav-button {
    width: 52px;
    height: 52px;
  }
  
  .nav-button.prev {
    left: var(--space-md);
  }
  
  .nav-button.next {
    right: var(--space-md);
  }
  
  .thumbnail {
    width: 56px;
    height: 56px;
  }
  
  .zoom-controls {
    bottom: var(--space-md);
    right: var(--space-md);
  }
  
  .zoom-btn {
    width: 44px;
    height: 44px;
  }
}
</style>
