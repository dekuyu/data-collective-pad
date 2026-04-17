<template>
  <div class="handwriting-input">
    <!-- 候选词显示区域 -->
    <div class="candidates-area" v-if="candidates.length > 0">
      <div class="candidates-header">
        <span class="candidates-title">候选词</span>
        <span class="candidates-count">{{ candidates.length }} 个</span>
      </div>
      <div class="candidates-list">
        <button
          v-for="(candidate, index) in candidates"
          :key="index"
          class="candidate-item"
          @click="selectCandidate(candidate)"
        >
          {{ candidate }}
        </button>
      </div>
    </div>

    <!-- 手写画布区域 -->
    <div class="canvas-container" ref="containerRef">
      <canvas
        ref="canvasRef"
        class="handwriting-canvas"
        @mousedown="startDrawing"
        @mousemove="draw"
        @mouseup="stopDrawing"
        @mouseleave="stopDrawing"
        @touchstart="handleTouchStart"
        @touchmove="handleTouchMove"
        @touchend="handleTouchEnd"
      ></canvas>
      <div class="canvas-hint" v-if="!hasDrawn">
        <span>请在此区域书写</span>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="action-buttons">
      <button class="btn btn-clear" @click="clearCanvas">
        <span>重写</span>
      </button>
      <button class="btn btn-confirm" @click="confirmDrawing">
        <span>确认</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, inject, type Ref, nextTick } from 'vue'

const props = defineProps<{
  modelValue?: string
  ocrApiUrl?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'select', value: string): void
  (e: 'confirm'): void
  (e: 'candidates', candidates: string[]): void
}>()

// Canvas 相关
const canvasRef = ref<HTMLCanvasElement | null>(null)
const containerRef = ref<HTMLDivElement | null>(null)
let ctx: CanvasRenderingContext2D | null = null
const isDrawing = ref(false)
const hasDrawn = ref(false)
const candidates = ref<string[]>([])

// 绘制配置
const strokeColor = '#333333'
const strokeWidth = 4

// 定时器 - 用于延迟识别
let recognizeTimer: ReturnType<typeof setTimeout> | null = null
const RECOGNIZE_DELAY = 800 // 停止书写后 800ms 自动识别

// 注入的 OCR API 地址（可选）
const injectedOcrApiUrl = inject<Ref<string> | undefined>('ocrApiUrl')

// 初始化画布
const initCanvas = () => {
  if (!canvasRef.value || !containerRef.value) return

  const canvas = canvasRef.value
  const container = containerRef.value
  const dpr = window.devicePixelRatio || 1
  
  // 获取容器尺寸
  const rect = container.getBoundingClientRect()
  const canvasWidth = rect.width
  const canvasHeight = 200
  
  // 设置画布尺寸
  canvas.width = canvasWidth * dpr
  canvas.height = canvasHeight * dpr
  canvas.style.width = `${canvasWidth}px`
  canvas.style.height = `${canvasHeight}px`
  
  // 获取上下文
  ctx = canvas.getContext('2d')
  if (!ctx) return
  
  // 设置画布样式
  ctx.scale(dpr, dpr)
  ctx.strokeStyle = strokeColor
  ctx.lineWidth = strokeWidth
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  
  // 设置背景
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, canvasWidth, canvasHeight)
}

// 获取坐标（处理触摸和鼠标事件）
const getPosition = (e: MouseEvent | TouchEvent) => {
  if (!canvasRef.value) return { x: 0, y: 0 }
  
  const rect = canvasRef.value.getBoundingClientRect()
  let clientX: number, clientY: number
  
  if ('touches' in e) {
    if (e.touches.length === 0) return { x: 0, y: 0 }
    clientX = e.touches[0].clientX
    clientY = e.touches[0].clientY
  } else {
    clientX = e.clientX
    clientY = e.clientY
  }
  
  return {
    x: clientX - rect.left,
    y: clientY - rect.top
  }
}

// 开始绘制
const startDrawing = (e: MouseEvent) => {
  e.preventDefault()
  isDrawing.value = true
  
  if (!ctx) return
  
  const pos = getPosition(e)
  ctx.beginPath()
  ctx.moveTo(pos.x, pos.y)
  
  // 清除识别定时器
  if (recognizeTimer) {
    clearTimeout(recognizeTimer)
    recognizeTimer = null
  }
}

// 绘制过程
const draw = (e: MouseEvent) => {
  if (!isDrawing.value || !ctx) return
  e.preventDefault()
  
  const pos = getPosition(e)
  ctx.lineTo(pos.x, pos.y)
  ctx.stroke()
  hasDrawn.value = true
}

// 停止绘制
const stopDrawing = (e?: MouseEvent) => {
  if (e) e.preventDefault()
  isDrawing.value = false
  
  // 设置延迟识别
  if (hasDrawn.value && !recognizeTimer) {
    recognizeTimer = setTimeout(() => {
      recognizeHandwriting()
    }, RECOGNIZE_DELAY)
  }
}

// 触摸事件处理
const handleTouchStart = (e: TouchEvent) => {
  e.preventDefault()
  isDrawing.value = true
  
  if (!ctx) return
  
  const pos = getPosition(e)
  ctx.beginPath()
  ctx.moveTo(pos.x, pos.y)
  
  if (recognizeTimer) {
    clearTimeout(recognizeTimer)
    recognizeTimer = null
  }
}

const handleTouchMove = (e: TouchEvent) => {
  if (!isDrawing.value || !ctx) return
  e.preventDefault()
  
  const pos = getPosition(e)
  ctx.lineTo(pos.x, pos.y)
  ctx.stroke()
  hasDrawn.value = true
}

const handleTouchEnd = (e: TouchEvent) => {
  e.preventDefault()
  isDrawing.value = false
  
  if (hasDrawn.value && !recognizeTimer) {
    recognizeTimer = setTimeout(() => {
      recognizeHandwriting()
    }, RECOGNIZE_DELAY)
  }
}

// 清除画布
const clearCanvas = () => {
  if (!ctx || !canvasRef.value) return
  
  const canvas = canvasRef.value
  const dpr = window.devicePixelRatio || 1
  const width = canvas.width / dpr
  const height = canvas.height / dpr
  
  ctx.clearRect(0, 0, width, height)
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, width, height)
  
  hasDrawn.value = false
  candidates.value = []
  
  if (recognizeTimer) {
    clearTimeout(recognizeTimer)
    recognizeTimer = null
  }
}

// 将画布内容转为 base64
const canvasToBase64 = (): string => {
  if (!canvasRef.value) return ''
  return canvasRef.value.toDataURL('image/png')
}

// 识别手写内容（调用后端 API 或使用模拟数据）
const recognizeHandwriting = async () => {
  if (!hasDrawn.value) return
  
  const base64Image = canvasToBase64()
  
  // 获取 API 地址
  const apiUrl = injectedOcrApiUrl?.value || props.ocrApiUrl
  
  if (apiUrl) {
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ signature: base64Image })
      })
      
      if (response.ok) {
        const result = await response.json()
        // 假设返回格式为 { data: string[] } 或 { data: string }
        if (Array.isArray(result.data)) {
          candidates.value = result.data
        } else if (typeof result.data === 'string') {
          candidates.value = result.data.split('')
        } else if (result.candidates) {
          candidates.value = result.candidates
        }
      }
    } catch (error) {
      console.error('OCR recognition error:', error)
      // 识别失败时使用模拟数据
      useMockRecognition()
    }
  } else {
    // 没有配置 API 时使用模拟数据
    useMockRecognition()
  }
  
  emit('candidates', candidates.value)
}

// 模拟识别结果（用于测试）
const useMockRecognition = () => {
  const mockCandidates = ['测', '试', '手', '写', '识', '别', '中', '文', '输', '入']
  candidates.value = mockCandidates.slice(0, 5 + Math.floor(Math.random() * 5))
}

// 选择候选词
const selectCandidate = (candidate: string) => {
  emit('update:modelValue', candidate)
  emit('select', candidate)
  clearCanvas()
}

// 确认当前输入
const confirmDrawing = () => {
  if (candidates.value.length > 0) {
    // 选择第一个候选词
    selectCandidate(candidates.value[0])
  }
  emit('confirm')
}

// 暴露方法供父组件调用
defineExpose({
  clearCanvas,
  recognizeHandwriting,
  canvasToBase64
})

// 生命周期
onMounted(() => {
  nextTick(() => {
    initCanvas()
  })
  
  // 监听窗口大小变化
  window.addEventListener('resize', initCanvas)
})

onUnmounted(() => {
  if (recognizeTimer) {
    clearTimeout(recognizeTimer)
  }
  window.removeEventListener('resize', initCanvas)
})

// 监听 modelValue 变化
watch(() => props.modelValue, (newVal) => {
  if (newVal) {
    clearCanvas()
  }
})
</script>

<style scoped>
.handwriting-input {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 8px 0;
}

/* 候选词区域 */
.candidates-area {
  background: #f5f5f5;
  border-radius: 8px;
  padding: 12px;
}

.candidates-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.candidates-title {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.candidates-count {
  font-size: 12px;
  color: #999;
}

.candidates-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.candidate-item {
  min-width: 48px;
  height: 44px;
  padding: 0 16px;
  font-size: 20px;
  font-weight: 500;
  border: 2px solid #e7e7e7;
  border-radius: 8px;
  background: white;
  cursor: pointer;
  transition: all 0.2s;
}

.candidate-item:hover {
  border-color: #0052d9;
  background: #f0f9ff;
}

.candidate-item:active {
  transform: scale(0.95);
}

/* 画布容器 */
.canvas-container {
  position: relative;
  border: 2px solid #e7e7e7;
  border-radius: 12px;
  overflow: hidden;
  background: white;
}

.handwriting-canvas {
  display: block;
  width: 100%;
  height: 200px;
  touch-action: none;
  cursor: crosshair;
}

.canvas-hint {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
  color: #ccc;
  font-size: 16px;
}

/* 操作按钮 */
.action-buttons {
  display: flex;
  gap: 12px;
  justify-content: center;
}

.btn {
  flex: 1;
  max-width: 200px;
  height: 48px;
  font-size: 16px;
  font-weight: 500;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-clear {
  background: #efefef;
  color: #333;
  border: 1px solid #d9d9d9;
}

.btn-clear:hover {
  background: #e0e0e0;
}

.btn-confirm {
  background: #0052d9;
  color: white;
}

.btn-confirm:hover {
  background: #0037a3;
}

.btn:active {
  transform: scale(0.98);
}
</style>
