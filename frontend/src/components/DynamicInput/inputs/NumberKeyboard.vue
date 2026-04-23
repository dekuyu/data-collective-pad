<template>
  <div class="number-keyboard">
    <!-- 显示屏 -->
    <div class="display">
      <span class="value">{{ displayValue || '0' }}</span>
      <span class="unit" v-if="config?.unit">{{ config.unit }}</span>
      <span class="range-hint" v-if="hasRange">
        {{ rangeText }}
      </span>
    </div>

    <!-- 键盘区 -->
    <div class="keys-grid">
      <button
        v-for="key in keys"
        :key="key.label"
        :class="['key-btn', key.class]"
        @click="handleKeyClick(key)"
        @touchstart.passive="handleTouchStart"
        @touchend.passive="handleTouchEnd"
        :disabled="isKeyDisabled()"
      >
        {{ key.label }}
      </button>
    </div>

    <!-- 快捷按钮区 -->
    <div class="quick-actions" v-if="quickActions.length > 0">
      <button
        v-for="action in quickActions"
        :key="action.label"
        :class="['quick-btn', action.class]"
        @click="handleQuickAction(action)"
      >
        {{ action.label }}
      </button>
    </div>

    <!-- 操作栏 -->
    <div class="actions">
      <button class="btn-cancel" @click="$emit('cancel')">取消</button>
      <button class="btn-confirm" @click="confirm" :disabled="!isValid">确定</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { MessagePlugin } from 'tdesign-vue-next'
import type { ConfigDetail } from '../types'

const props = defineProps<{
  config?: ConfigDetail
  modelValue: number | string
}>()

const emit = defineEmits(['update:modelValue', 'confirm', 'cancel'])

const displayValue = ref(String(props.modelValue || ''))

// 监听外部值变化
watch(() => props.modelValue, (newVal) => {
  displayValue.value = String(newVal || '')
})

// 计算属性
const hasRange = computed(() => {
  return props.config?.min !== undefined || props.config?.max !== undefined
})

const rangeText = computed(() => {
  const min = props.config?.min
  const max = props.config?.max
  if (min !== undefined && max !== undefined) {
    return `范围: ${min} - ${max} ${props.config?.unit || ''}`
  } else if (min !== undefined) {
    return `最小: ${min} ${props.config?.unit || ''}`
  } else if (max !== undefined) {
    return `最大: ${max} ${props.config?.unit || ''}`
  }
  return ''
})

const isValid = computed(() => {
  if (!displayValue.value) return false
  const val = parseFloat(displayValue.value)
  if (isNaN(val)) return false

  if (props.config?.min !== undefined && val < props.config.min) {
    return false
  }
  if (props.config?.max !== undefined && val > props.config.max) {
    return false
  }
  return true
})

const quickActions = computed(() => {
  const actions = []
  const min = props.config?.min
  const max = props.config?.max

  if (min !== undefined && max !== undefined) {
    // 添加中间值
    const mid = (min + max) / 2
    actions.push({ label: mid.toFixed(props.config?.precision || 0), value: mid, class: 'quick-success' })
  }
  if (min !== undefined) {
    actions.push({ label: `最小值`, value: min, class: 'quick-min' })
  }
  if (max !== undefined) {
    actions.push({ label: `最大值`, value: max, class: 'quick-max' })
  }

  return actions
})

// 键盘布局配置
const keys = [
  { label: '7', value: '7' },
  { label: '8', value: '8' },
  { label: '9', value: '9' },
  { label: '4', value: '4' },
  { label: '5', value: '5' },
  { label: '6', value: '6' },
  { label: '1', value: '1' },
  { label: '2', value: '2' },
  { label: '3', value: '3' },
  { label: '.', value: '.' },
  { label: '0', value: '0' },
  { label: '⌫', value: 'back', class: 'danger' },
]

const handleTouchStart = (e: TouchEvent) => {
  const target = e.target as HTMLElement
  if (target) {
    target.classList.add('touch-active')
  }
}

const handleTouchEnd = (e: TouchEvent) => {
  const target = e.target as HTMLElement
  if (target) {
    target.classList.remove('touch-active')
  }
}

const handleKeyClick = (key: any) => {
  if (key.value === 'back') {
    displayValue.value = displayValue.value.slice(0, -1)
  } else {
    // 小数点判断
    if (key.value === '.' && displayValue.value.includes('.')) return
    // 防止多个小数点
    if (key.value === '.' && (!displayValue.value || displayValue.value === '-')) return

    displayValue.value += key.value
  }
}

const isKeyDisabled = () => {
  return false // 可以根据需要禁用某些按键
}

const handleQuickAction = (action: any) => {
  displayValue.value = String(action.value)
}

const confirm = () => {
  let val = parseFloat(displayValue.value)

  if (isNaN(val)) {
    MessagePlugin.error('请输入有效的数字')
    return
  }

  // 范围校验
  if (props.config?.min !== undefined && val < props.config.min) {
    MessagePlugin.warning(`不能小于 ${props.config.min}`)
    return
  }
  if (props.config?.max !== undefined && val > props.config.max) {
    MessagePlugin.warning(`不能大于 ${props.config.max}`)
    return
  }

  // 精度处理
  const precision = props.config?.precision || 0
  val = parseFloat(val.toFixed(precision))

  emit('update:modelValue', val)
  emit('confirm', val)
}

onMounted(() => {
  displayValue.value = String(props.modelValue || '')
})
</script>

<style scoped>
.number-keyboard {
  background: var(--bg-card);
  border-radius: var(--radius-xl);
  padding: var(--space-lg);
}

.display {
  background: var(--bg-white);
  border-radius: var(--radius-lg);
  padding: var(--space-lg);
  margin-bottom: var(--space-lg);
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-sm);
  box-shadow: var(--shadow-sm);
}

.value {
  font-size: 40px;
  font-weight: 600;
  color: var(--text-primary);
  flex: 1;
  min-height: 48px;
  display: flex;
  align-items: center;
}

.unit {
  font-size: var(--font-size-xl);
  color: var(--text-secondary);
  margin-left: var(--space-sm);
}

.range-hint {
  font-size: var(--font-size-sm);
  color: var(--text-hint);
  background: var(--bg-secondary);
  padding: 6px var(--space-md);
  border-radius: var(--radius-md);
  white-space: nowrap;
}

.keys-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-md);
  margin-bottom: var(--space-md);
}

.key-btn {
  height: var(--touch-target-lg);
  font-size: 24px;
  font-weight: 600;
  border: none;
  background: var(--bg-white);
  border-radius: var(--radius-lg);
  cursor: pointer;
  transition: all 0.15s ease;
  box-shadow: var(--shadow-md);
  -webkit-tap-highlight-color: transparent;
  user-select: none;
}

.key-btn:hover:not(:disabled) {
  background: var(--bg-secondary);
  transform: translateY(-2px);
}

.key-btn:active:not(:disabled),
.key-btn.touch-active {
  transform: translateY(1px);
  box-shadow: var(--shadow-sm);
  background: var(--bg-tertiary);
}

.key-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.key-btn.danger {
  background: var(--status-danger-bg);
  color: var(--status-danger);
}

.key-btn.danger:active {
  background: #fdecee;
}

.quick-actions {
  display: flex;
  gap: var(--space-md);
  margin-bottom: var(--space-md);
  flex-wrap: wrap;
}

.quick-btn {
  flex: 1;
  min-width: 100px;
  padding: var(--space-md) var(--space-lg);
  border: 2px solid;
  border-radius: var(--radius-lg);
  font-size: var(--font-size-lg);
  cursor: pointer;
  transition: all 0.2s ease;
  font-weight: 500;
  -webkit-tap-highlight-color: transparent;
}

.quick-btn:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
}

.quick-success {
  background: var(--status-success-bg);
  color: var(--status-success);
  border-color: var(--status-success-border);
}

.quick-min {
  background: var(--status-primary-bg);
  color: var(--status-primary);
  border-color: var(--status-primary-border);
}

.quick-max {
  background: var(--status-warning-bg);
  color: var(--status-warning);
  border-color: var(--status-warning-border);
}

.actions {
  display: flex;
  gap: var(--space-md);
}

.btn-cancel,
.btn-confirm {
  flex: 1;
  padding: var(--space-lg);
  border: none;
  border-radius: var(--radius-lg);
  font-size: var(--font-size-lg);
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  height: var(--touch-target-lg);
  -webkit-tap-highlight-color: transparent;
}

.btn-cancel {
  background: var(--bg-secondary);
  color: var(--text-secondary);
}

.btn-cancel:hover {
  background: var(--bg-tertiary);
}

.btn-confirm {
  background: var(--status-primary);
  color: white;
}

.btn-confirm:hover:not(:disabled) {
  background: var(--status-primary-dark);
}

.btn-confirm:disabled {
  background: var(--bg-disabled);
  cursor: not-allowed;
}
</style>
