<template>
  <div class="boolean-buttons">
    <button
      v-for="opt in config.options || []"
      :key="opt.value"
      :class="['toggle-btn', `btn-${opt.color}`, { active: modelValue === opt.value }]"
      @click="handleSelect(opt.value)"
      @touchstart.passive="handleTouchStart"
      @touchend.passive="handleTouchEnd"
    >
      <t-icon v-if="opt.icon" :name="getIconName(opt.icon)" />
      {{ opt.label }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import type { OptionItem } from '../types'

const props = defineProps<{
  config: { options: OptionItem[] | null }
  modelValue: string
}>()

const emit = defineEmits(['update:modelValue', 'confirm'])

const handleSelect = (val: string) => {
  emit('update:modelValue', val)
  emit('confirm', val) // 选中即确认，适合点检场景
}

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

const getIconName = (icon: string): string => {
  const iconMap: Record<string, string> = {
    'check': 'check-circle',
    'close': 'close-circle',
    'warning': 'info-circle',
    'error': 'error-circle',
    'arrow-up': 'arrow-up',
    'arrow-down': 'arrow-down',
    'minus': 'minus-circle',
  }
  return iconMap[icon] || icon
}

onMounted(() => {
  // 如果有默认值且没有选中，自动选中第一个
  if (!props.modelValue && props.config.options && props.config.options.length > 0) {
    emit('update:modelValue', props.config.options[0].value)
  }
})
</script>

<style scoped>
.boolean-buttons {
  display: flex;
  gap: var(--space-lg);
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;
  padding: var(--space-md) 0;
}

.toggle-btn {
  padding: var(--space-xl) var(--space-2xl);
  font-size: var(--font-size-xl);
  font-weight: 600;
  border: 3px solid var(--border-color);
  border-radius: var(--radius-xl);
  background: var(--bg-white);
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: var(--space-md);
  min-width: 160px;
  min-height: var(--touch-target-xl);
  justify-content: center;
  -webkit-tap-highlight-color: transparent;
  user-select: none;
}

.toggle-btn:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-lg);
}

.toggle-btn:active,
.toggle-btn.touch-active {
  transform: translateY(0);
  box-shadow: var(--shadow-sm);
}

.btn-success {
  border-color: var(--status-success-border);
}

.btn-success.active {
  background: var(--status-success);
  color: white;
  border-color: var(--status-success);
  box-shadow: var(--shadow-success);
}

.btn-success:hover:not(.active) {
  background: var(--status-success-bg);
}

.btn-danger {
  border-color: var(--status-danger-border);
}

.btn-danger.active {
  background: var(--status-danger);
  color: white;
  border-color: var(--status-danger);
  box-shadow: var(--shadow-danger);
}

.btn-danger:hover:not(.active) {
  background: var(--status-danger-bg);
}

.btn-warning {
  border-color: var(--status-warning-border);
}

.btn-warning.active {
  background: var(--status-warning);
  color: white;
  border-color: var(--status-warning);
  box-shadow: var(--shadow-warning);
}

.btn-warning:hover:not(.active) {
  background: var(--status-warning-bg);
}

.btn-default.active {
  background: var(--status-primary);
  color: white;
  border-color: var(--status-primary);
  box-shadow: var(--shadow-primary);
}

.btn-default:hover:not(.active) {
  background: var(--bg-secondary);
}

/* 平板端适配 */
@media (min-width: 768px) {
  .boolean-buttons {
    gap: var(--space-xl);
  }
  
  .toggle-btn {
    padding: var(--space-2xl) var(--space-3xl);
    font-size: var(--font-size-2xl);
    min-width: 180px;
    min-height: 80px;
  }
}
</style>
