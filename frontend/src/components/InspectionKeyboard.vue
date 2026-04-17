<template>
  <div class="inspection-keyboard">
    <div class="keyboard-header">
      <div class="item-info">
        <span class="item-name">{{ item?.name }}</span>
        <span class="item-category">{{ item?.category }}</span>
      </div>
      <div class="current-value">
        当前值: <span class="value">{{ displayValue || '未输入' }}</span>
      </div>
    </div>

    <!-- 选择类型键盘 -->
    <div v-if="item?.inspectionType === 'select'" class="keyboard-grid select-keyboard">
      <t-button
        v-for="option in item?.options"
        :key="option"
        size="large"
        variant="outline"
        @click="handleSelect(option)"
        class="keyboard-btn"
      >
        {{ option }}
      </t-button>
    </div>

    <!-- 数字类型键盘 -->
    <div v-else-if="item?.inspectionType === 'number'" class="keyboard-grid number-keyboard">
      <button v-for="num in [7,8,9]" :key="num" class="keyboard-btn number-btn" @click="appendNumber(num)">{{ num }}</button>
      <button class="keyboard-btn danger-btn" @click="backspace">
        <t-icon name="delete" />
      </button>
      <button v-for="num in [4,5,6]" :key="num" class="keyboard-btn number-btn" @click="appendNumber(num)">{{ num }}</button>
      <button class="keyboard-btn danger-btn" @click="clearInput">清除</button>
      <button v-for="num in [1,2,3]" :key="num" class="keyboard-btn number-btn" @click="appendNumber(num)">{{ num }}</button>
      <button class="keyboard-btn symbol-btn" @click="appendNumber('-')">-</button>
      <button class="keyboard-btn number-btn wide" @click="appendNumber(0)">0</button>
      <button class="keyboard-btn symbol-btn" @click="appendNumber('.')">.</button>
      <t-button theme="primary" size="large" @click="handleConfirm" class="keyboard-btn confirm-btn">确定</t-button>
    </div>

    <!-- 文本类型键盘 -->
    <div v-else-if="item?.inspectionType === 'text'" class="keyboard-text">
      <t-textarea
        v-model="inputValue"
        placeholder="请输入检查内容"
        :autosize="{ minRows: 3, maxRows: 6 }"
        autofocus
        class="custom-textarea"
      />
      <div class="quick-actions">
        <t-button variant="outline" size="large" @click="inputValue = '正常'" class="quick-btn">正常</t-button>
        <t-button variant="outline" size="large" @click="inputValue = '异常'" class="quick-btn">异常</t-button>
        <t-button variant="outline" size="large" @click="inputValue = '良好'" class="quick-btn">良好</t-button>
        <t-button variant="outline" size="large" @click="inputValue = '完好'" class="quick-btn">完好</t-button>
      </div>
      <div class="text-actions">
        <t-button variant="outline" size="large" @click="handleCancel" class="action-btn">取消</t-button>
        <t-button theme="primary" size="large" @click="handleConfirm" class="action-btn">确定</t-button>
      </div>
    </div>

    <!-- 快捷操作按钮 -->
    <div class="quick-fill-actions">
      <button class="quick-fill-btn ok" @click="inputValue = 'OK'">OK</button>
      <button class="quick-fill-btn ng" @click="inputValue = 'NG'">NG</button>
      <button class="quick-fill-btn skip" @click="inputValue = '/'">跳过(/)</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { InspectionItem } from '@/types'

interface Props {
  item: InspectionItem | null
  currentValue?: string
}

interface Emits {
  (e: 'confirm', value: string): void
  (e: 'cancel'): void
}

const props = withDefaults(defineProps<Props>(), {
  currentValue: ''
})

const emit = defineEmits<Emits>()

const inputValue = ref(props.currentValue)

const displayValue = computed(() => inputValue.value)

const handleSelect = (option: string) => {
  inputValue.value = option
  emit('confirm', inputValue.value)
}

const appendNumber = (num: any) => {
  if (inputValue.value === '0') {
    inputValue.value = String(num)
  } else {
    inputValue.value += String(num)
  }
}

const backspace = () => {
  inputValue.value = inputValue.value.slice(0, -1)
}

const clearInput = () => {
  inputValue.value = ''
}

const handleConfirm = () => {
  emit('confirm', inputValue.value)
}

const handleCancel = () => {
  emit('cancel')
}
</script>

<style scoped>
.inspection-keyboard {
  padding: var(--space-lg) 0;
}

.keyboard-header {
  padding: var(--space-md) 0;
  border-bottom: 1px solid var(--border-color);
  margin-bottom: var(--space-lg);
}

.item-info {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  margin-bottom: var(--space-sm);
}

.item-name {
  font-size: var(--font-size-xl);
  font-weight: 600;
  color: var(--text-primary);
}

.item-category {
  font-size: var(--font-size-sm);
  padding: 4px var(--space-md);
  background: var(--status-primary-bg);
  color: var(--status-primary);
  border-radius: var(--radius-md);
  font-weight: 500;
}

.current-value {
  font-size: var(--font-size-md);
  color: var(--text-secondary);
}

.current-value .value {
  font-size: var(--font-size-2xl);
  font-weight: 600;
  color: var(--status-primary);
  margin-left: var(--space-md);
}

.keyboard-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-md);
  padding: var(--space-sm) 0;
}

.keyboard-btn {
  height: var(--touch-target-xl);
  font-size: var(--font-size-xl);
  border-radius: var(--radius-lg);
  transition: all 0.15s ease;
  cursor: pointer;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  -webkit-tap-highlight-color: transparent;
  user-select: none;
}

.number-btn {
  background: var(--bg-white);
  color: var(--text-primary);
  box-shadow: var(--shadow-md);
  font-weight: 600;
}

.number-btn:hover {
  background: var(--bg-secondary);
  transform: translateY(-2px);
}

.number-btn:active {
  transform: translateY(1px);
  box-shadow: var(--shadow-sm);
}

.danger-btn {
  background: var(--status-danger-bg);
  color: var(--status-danger);
  box-shadow: var(--shadow-md);
}

.danger-btn:hover {
  background: #fdecee;
}

.symbol-btn {
  background: var(--bg-secondary);
  color: var(--text-primary);
  box-shadow: var(--shadow-md);
}

.symbol-btn:hover {
  background: var(--bg-tertiary);
}

.confirm-btn {
  grid-column: span 4;
  height: var(--touch-target-xxl);
  font-size: var(--font-size-xl);
}

.select-keyboard .keyboard-btn {
  min-height: var(--touch-target-xl);
  font-size: var(--font-size-lg);
  background: var(--bg-white);
  border: 2px solid var(--border-color);
  color: var(--text-primary);
  box-shadow: var(--shadow-sm);
}

.select-keyboard .keyboard-btn:hover {
  border-color: var(--status-primary);
  background: var(--status-primary-bg);
}

.select-keyboard .keyboard-btn:active {
  background: var(--status-primary);
  color: white;
}

.keyboard-text {
  padding: var(--space-md) 0;
}

.custom-textarea {
  font-size: var(--font-size-lg);
}

.quick-actions {
  display: flex;
  gap: var(--space-md);
  margin: var(--space-lg) 0;
  flex-wrap: wrap;
}

.quick-btn {
  flex: 1;
  min-width: 100px;
  height: var(--touch-target);
}

.text-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-lg);
  margin-top: var(--space-lg);
  padding-top: var(--space-lg);
  border-top: 1px solid var(--border-color);
}

.action-btn {
  min-width: 120px;
  height: var(--touch-target);
}

.quick-fill-actions {
  display: flex;
  gap: var(--space-md);
  padding-top: var(--space-lg);
  border-top: 1px solid var(--border-color);
  margin-top: var(--space-lg);
}

.quick-fill-btn {
  flex: 1;
  padding: var(--space-md) var(--space-lg);
  border: none;
  border-radius: var(--radius-lg);
  font-size: var(--font-size-md);
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  -webkit-tap-highlight-color: transparent;
  min-height: var(--touch-target);
}

.quick-fill-btn.ok {
  background: var(--status-success-bg);
  color: var(--status-success);
  border: 2px solid var(--status-success-border);
}

.quick-fill-btn.ok:hover {
  background: var(--status-success);
  color: white;
}

.quick-fill-btn.ng {
  background: var(--status-danger-bg);
  color: var(--status-danger);
  border: 2px solid var(--status-danger-border);
}

.quick-fill-btn.ng:hover {
  background: var(--status-danger);
  color: white;
}

.quick-fill-btn.skip {
  background: var(--bg-secondary);
  color: var(--text-secondary);
  border: 2px solid var(--border-color);
}

.quick-fill-btn.skip:hover {
  background: var(--bg-tertiary);
}

/* 平板端适配 */
@media (min-width: 768px) {
  .keyboard-grid {
    gap: var(--space-lg);
  }
  
  .keyboard-btn {
    height: 64px;
    font-size: var(--font-size-2xl);
  }
  
  .confirm-btn {
    height: 72px;
  }
}
</style>
