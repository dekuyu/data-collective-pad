<template>
  <div class="dynamic-input-panel">
    <!-- 标题与标签 -->
    <div class="input-header" v-if="config">
      <div class="header-left">
        <span class="label">{{ config.label }}</span>
        <span class="required" v-if="config.required">*</span>
        <span class="unit" v-if="config.config?.unit">{{ config.config.unit }}</span>
      </div>
      <div class="header-right">
        <t-tag v-if="config.input_type" theme="primary" size="medium">
          {{ getTypeLabel(config.input_type) }}
        </t-tag>
      </div>
    </div>

    <!-- 动态组件渲染区 -->
    <div class="input-body">
      <component
        :is="currentComponent"
        v-model="inputValue"
        :config="config.config"
        :rules="config.rules"
        @confirm="handleConfirm"
        @cancel="handleCancel"
      />

      <!-- 操作按钮（针对需要手动确认的组件） -->
      <div class="input-actions" v-if="showActions">
        <t-button theme="default" variant="outline" size="large" class="action-btn" @click="handleCancel">
          取消
        </t-button>
        <t-button theme="primary" size="large" class="action-btn" @click="handleConfirm" :disabled="!canConfirm">
          确定
        </t-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import NumberKeyboard from './inputs/NumberKeyboard.vue'
import BooleanButtons from './inputs/BooleanButtons.vue'
import TextInput from './inputs/TextInput.vue'
import SelectDropdown from './inputs/SelectDropdown.vue'
import type { InputConfig } from './types'

const props = defineProps<{
  config: InputConfig // 从后端获取的配置对象
  modelValue?: string | number
}>()

const emit = defineEmits(['update:modelValue', 'confirm', 'cancel'])

// 组件映射表
const componentMap: Record<string, any> = {
  number: NumberKeyboard,
  boolean: BooleanButtons,
  text: TextInput,
  enum: SelectDropdown,
}

// 根据后端 input_type 动态选择组件
const currentComponent = computed(() => {
  const inputType = props.config.input_type as string
  const component = componentMap[inputType]
  return component || TextInput
})

// 双向绑定
const inputValue = ref(props.modelValue || props.config.default_value)

watch(inputValue, (newVal) => {
  emit('update:modelValue', newVal)
})

watch(() => props.modelValue, (newVal) => {
  inputValue.value = newVal || props.config.default_value
})

// 是否显示操作按钮（布尔按钮和下拉选择不需要）
const showActions = computed(() => {
  return ['text'].includes(props.config.input_type)
})

// 是否可以确认
const canConfirm = computed(() => {
  if (!props.config.required) return true
  return !!inputValue.value
})

const getTypeLabel = (type: string): string => {
  const labels: Record<string, string> = {
    number: '数字',
    boolean: '布尔',
    text: '文本',
    enum: '选择',
  }
  return labels[type] || type
}

const handleConfirm = () => {
  // 触发前端校验逻辑
  if (props.config.required && !inputValue.value) {
    return
  }

  emit('confirm', inputValue.value)
}

const handleCancel = () => {
  emit('cancel')
}
</script>

<style scoped>
.dynamic-input-panel {
  width: 100%;
  max-height: 70vh;
  overflow-y: auto;
}

.input-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-md) 0;
  border-bottom: 1px solid var(--border-color);
  margin-bottom: var(--space-md);
}

.header-left {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
}

.label {
  font-size: var(--font-size-xl);
  font-weight: 600;
  color: var(--text-primary);
}

.required {
  color: var(--status-danger);
  font-size: var(--font-size-xl);
  font-weight: bold;
}

.unit {
  font-size: var(--font-size-md);
  color: var(--text-secondary);
  padding: 4px var(--space-sm);
  background: var(--bg-secondary);
  border-radius: var(--radius-md);
}

.input-body {
  padding: var(--space-sm) 0;
}

.input-actions {
  display: flex;
  gap: var(--space-md);
  margin-top: var(--space-lg);
  padding-top: var(--space-lg);
  border-top: 1px solid var(--border-color);
  justify-content: flex-end;
}

.action-btn {
  min-width: 120px;
  height: var(--touch-target);
}
</style>
