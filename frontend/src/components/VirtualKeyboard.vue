<template>
  <transition name="keyboard-slide">
    <div 
      v-if="visible" 
      class="virtual-keyboard-wrapper" 
      :class="`keyboard-type-${type}`"
      :style="keyboardStyle"
      @mousedown.prevent
    >
      <div class="virtual-keyboard">
        <!-- 数字键盘 -->
        <template v-if="type === 'number'">
          <div class="keyboard-row">
            <button class="key-btn" @click="handleKeyClick('7')">7</button>
            <button class="key-btn" @click="handleKeyClick('8')">8</button>
            <button class="key-btn" @click="handleKeyClick('9')">9</button>
          </div>
          <div class="keyboard-row">
            <button class="key-btn" @click="handleKeyClick('4')">4</button>
            <button class="key-btn" @click="handleKeyClick('5')">5</button>
            <button class="key-btn" @click="handleKeyClick('6')">6</button>
          </div>
          <div class="keyboard-row">
            <button class="key-btn" @click="handleKeyClick('1')">1</button>
            <button class="key-btn" @click="handleKeyClick('2')">2</button>
            <button class="key-btn" @click="handleKeyClick('3')">3</button>
          </div>
          <div class="keyboard-row">
            <button class="key-btn" :class="{ disabled: hasDecimalPoint }" @click="handleKeyClick('.')">
              <span class="key-dot">.</span>
            </button>
            <button class="key-btn" @click="handleKeyClick('0')">0</button>
            <button class="key-btn key-backspace" @click="handleBackspace">
              <t-icon name="backspace" size="28px" />
            </button>
          </div>
          <div class="keyboard-row keyboard-actions">
            <button class="key-btn key-clear" @click="handleClear">
              <t-icon name="delete" size="24px" />
              <span>清除</span>
            </button>
            <button class="key-btn key-confirm" @click="handleConfirm">
              <t-icon name="check-circle-filled" size="28px" />
              <span>确定</span>
            </button>
          </div>
        </template>

        <!-- 拼音键盘（预留） -->
        <template v-else-if="type === 'pinyin'">
          <div class="keyboard-placeholder">
            <t-icon name="keyboard" size="40px" />
            <p>拼音键盘开发中...</p>
          </div>
        </template>

        <!-- 手写键盘（预留） -->
        <template v-else-if="type === 'handwriting'">
          <div class="keyboard-placeholder">
            <t-icon name="edit-1" size="40px" />
            <p>手写键盘开发中...</p>
          </div>
        </template>
      </div>
    </div>
  </transition>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'

interface Props {
  visible: boolean
  type?: 'number' | 'pinyin' | 'handwriting'
  modelValue?: string
  maxLength?: number
  decimalPlaces?: number
  position?: { top?: number; left?: number; bottom?: number }
}

interface Emits {
  (e: 'update:visible', value: boolean): void
  (e: 'update:modelValue', value: string): void
  (e: 'confirm', value: string): void
  (e: 'clear'): void
}

const props = withDefaults(defineProps<Props>(), {
  type: 'number',
  modelValue: '',
  maxLength: 10,
  decimalPlaces: 2,
  position: () => ({ bottom: 20 })
})

const emit = defineEmits<Emits>()

// 内部输入值
const inputValue = ref(props.modelValue)

// 监听外部值变化
watch(() => props.modelValue, (newVal) => {
  inputValue.value = newVal
})

// 计算是否已包含小数点
const hasDecimalPoint = computed(() => inputValue.value.includes('.'))

// 计算键盘容器的样式
const keyboardStyle = computed(() => {
  const style: Record<string, string> = {}
  
  if (props.position) {
    if (props.position.top !== undefined) {
      style.top = `${props.position.top}px`
      style.bottom = 'auto'
    } else if (props.position.bottom !== undefined) {
      style.bottom = `${props.position.bottom}px`
    }
    
    if (props.position.left !== undefined) {
      style.left = `${props.position.left}px`
      style.transform = 'translateX(-50%)'
    }
  }
  
  return style
})

// 按键点击处理
const handleKeyClick = (key: string) => {
  // 限制小数点
  if (key === '.' && hasDecimalPoint.value) return
  
  // 限制小数点后位数
  if (hasDecimalPoint.value) {
    const parts = inputValue.value.split('.')
    if (parts[1] && parts[1].length >= props.decimalPlaces) return
  }
  
  // 限制总长度
  if (inputValue.value.length >= props.maxLength && key !== '.') return
  
  inputValue.value += key
  emit('update:modelValue', inputValue.value)
}

// 退格处理
const handleBackspace = () => {
  inputValue.value = inputValue.value.slice(0, -1)
  emit('update:modelValue', inputValue.value)
}

// 清除处理
const handleClear = () => {
  inputValue.value = ''
  emit('update:modelValue', inputValue.value)
  emit('clear')
}

// 确认处理
const handleConfirm = () => {
  emit('confirm', inputValue.value)
  emit('update:visible', false)
}

// 重置输入值
const reset = () => {
  inputValue.value = ''
}

// 暴露方法给父组件
defineExpose({
  reset,
  clear: handleClear,
  backspace: handleBackspace
})
</script>

<style scoped>
.virtual-keyboard-wrapper {
  position: fixed;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 9999;
  background: #ffffff;
  border-radius: 20px;
  padding: 20px;
  box-shadow: 0 -4px 32px rgba(26, 54, 93, 0.15), 
              0 8px 40px rgba(0, 0, 0, 0.12);
  max-width: 520px;
  width: 94%;
}

.virtual-keyboard {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.keyboard-row {
  display: flex;
  gap: 12px;
}

.keyboard-actions {
  gap: 12px;
  margin-top: 4px;
}

.key-btn {
  flex: 1;
  height: 68px;
  font-size: 28px;
  font-weight: 600;
  border: none;
  background: #f7fafc;
  color: #1a202c;
  border-radius: 14px;
  cursor: pointer;
  transition: all 0.15s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
  min-width: 0;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.06);
}

.key-btn:active {
  transform: scale(0.95);
  background: #edf2f7;
}

.key-btn:hover {
  background: #edf2f7;
}

/* 数字键悬停效果 */
.key-btn:not(.disabled):hover {
  background: #edf2f7;
  box-shadow: 0 4px 12px rgba(26, 54, 93, 0.12);
}

/* 小数点键 */
.key-dot {
  font-size: 36px;
  line-height: 1;
}

/* 退格键 */
.key-backspace {
  background: linear-gradient(135deg, #fffaf0 0%, #fef3e2 100%);
  color: #c05621;
}

.key-backspace:hover {
  background: linear-gradient(135deg, #fef3e2 0%, #ffe7ba 100%);
}

.key-backspace .t-icon {
  transition: transform 0.1s ease;
}

.key-backspace:active .t-icon {
  transform: scale(0.9);
}

/* 清除键 */
.key-clear {
  flex: 1.2;
  background: linear-gradient(135deg, #fff5f5 0%, #fee2e2 100%);
  color: #c53030;
  font-size: 18px;
}

.key-clear:hover {
  background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
}

.key-clear span {
  font-weight: 600;
}

/* 确定键 */
.key-confirm {
  flex: 1.8;
  background: linear-gradient(135deg, #1a365d 0%, #2c5282 100%);
  color: #ffffff;
  font-size: 20px;
  box-shadow: 0 4px 16px rgba(26, 54, 93, 0.35);
}

.key-confirm:hover {
  background: linear-gradient(135deg, #2c5282 0%, #3182ce 100%);
  box-shadow: 0 6px 24px rgba(26, 54, 93, 0.4);
}

.key-confirm:active {
  transform: scale(0.98);
}

.key-confirm span {
  font-weight: 600;
}

/* 禁用状态 */
.key-btn.disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

/* 占位提示 */
.keyboard-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 24px;
  color: #a0aec0;
  gap: 16px;
}

.keyboard-placeholder p {
  margin: 0;
  font-size: 16px;
}

/* 滑入滑出动画 */
.keyboard-slide-enter-active,
.keyboard-slide-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.keyboard-slide-enter-from,
.keyboard-slide-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(30px);
}

.keyboard-slide-enter-to,
.keyboard-slide-leave-from {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
}

/* ========== 平板端响应式 ========== */

@media screen and (max-width: 600px) {
  .virtual-keyboard-wrapper {
    bottom: 16px;
    padding: 16px;
    border-radius: 16px;
    width: 96%;
  }

  .keyboard-row {
    gap: 10px;
  }

  .keyboard-actions {
    gap: 10px;
  }

  .key-btn {
    height: 60px;
    font-size: 24px;
    border-radius: 12px;
  }

  .key-clear {
    font-size: 16px;
  }

  .key-confirm {
    font-size: 18px;
  }

  .key-dot {
    font-size: 32px;
  }
}

@media screen and (max-height: 600px) and (orientation: landscape) {
  .virtual-keyboard-wrapper {
    bottom: 12px;
    padding: 14px;
    width: 80%;
    max-width: 480px;
  }

  .key-btn {
    height: 52px;
    font-size: 22px;
    border-radius: 10px;
  }

  .keyboard-row {
    gap: 8px;
  }

  .keyboard-actions {
    gap: 8px;
  }
}

@media screen and (min-width: 1024px) {
  .virtual-keyboard-wrapper {
    max-width: 560px;
    padding: 24px;
  }

  .key-btn {
    height: 72px;
    font-size: 30px;
  }
}
</style>
