<template>
  <div class="text-input">
    <!-- 输入显示区域 -->
    <div class="input-display" @click="focusInput">
      <div class="input-value">
        <span v-if="inputValue">{{ inputValue }}</span>
        <span v-else class="placeholder">{{ placeholder }}</span>
        <span class="cursor" :class="{ visible: showCursor }"></span>
      </div>
      <div class="char-count" v-if="config?.max_length">
        {{ (inputValue?.length || 0) }} / {{ config.max_length }}
      </div>
    </div>

    <!-- 输入法选择 -->
    <div class="input-method-selector">
      <button
        :class="['method-btn', { active: currentMethod === 'english' }]"
        @click="switchMethod('english')"
      >
        英文
      </button>
      <button
        :class="['method-btn', { active: currentMethod === 'pinyin' }]"
        @click="switchMethod('pinyin')"
      >
        拼音
      </button>
      <button
        :class="['method-btn', { active: currentMethod === 'handwriting' }]"
        @click="switchMethod('handwriting')"
      >
        手写
      </button>
    </div>

    <!-- 拼音输入法 - 候选词显示 -->
    <div class="pinyin-candidates" v-if="currentMethod === 'pinyin' && currentPinyin">
      <div class="candidate-row">
        <span class="candidate-label">{{ currentPinyin }}</span>
        <div class="candidate-list">
          <button
            v-for="(candidate, index) in currentCandidates"
            :key="`${currentPage}-${index}`"
            class="candidate-btn"
            @click="selectCandidate(candidate)"
          >
            {{ candidate }}
          </button>
        </div>
        <!-- 翻页和下拉按钮 -->
        <div class="candidate-actions" v-if="totalPages > 1">
          <button 
            class="page-btn" 
            :disabled="currentPage <= 1"
            @click="prevPage"
          >
            ◀
          </button>
          <span class="page-info">{{ currentPage }}/{{ totalPages }}</span>
          <button 
            class="page-btn" 
            :disabled="currentPage >= totalPages"
            @click="nextPage"
          >
            ▶
          </button>
          <button 
            class="dropdown-btn"
            @click="toggleDropdown"
          >
            <span :class="['dropdown-icon', { open: showDropdown }]">▼</span>
          </button>
        </div>
      </div>
      <!-- 下拉候选词面板 -->
      <div class="dropdown-panel" v-if="showDropdown && totalCandidates.length > 0">
        <div class="dropdown-list">
          <button
            v-for="(candidate, index) in totalCandidates"
            :key="index"
            class="dropdown-item"
            @click="selectFromDropdown(candidate)"
          >
            <span class="dropdown-num">{{ index + 1 }}</span>
            {{ candidate }}
          </button>
        </div>
      </div>
    </div>

    <!-- 手写输入法 -->
    <HandwritingInput
      v-if="currentMethod === 'handwriting'"
      ref="handwritingRef"
      v-model="handwritingValue"
      :ocr-api-url="ocrApiUrl"
      @select="handleHandwritingSelect"
      @confirm="handleConfirm"
    />

    <!-- 全键盘 -->
    <div class="keyboard" v-if="currentMethod !== 'handwriting'">
      <!-- 英文键盘 -->
      <div v-if="currentMethod === 'english'" class="keyboard-row" v-for="(row, rowIndex) in englishKeyboard" :key="rowIndex">
        <button
          v-for="key in row"
          :key="key.key"
          :class="['key-btn', `key-${key.type}`, { active: key.key === 'Shift' && shiftPressed }]"
          @click="handleKeyPress(key)"
          @touchstart.passive="handleTouchStart"
          @touchend.passive="handleTouchEnd"
        >
          {{ key.label }}
        </button>
      </div>

      <!-- 拼音键盘 -->
      <div v-if="currentMethod === 'pinyin'" class="keyboard-row" v-for="(row, rowIndex) in pinyinKeyboard" :key="rowIndex">
        <button
          v-for="key in row"
          :key="key.key"
          :class="['key-btn', `key-${key.type}`]"
          @click="handleKeyPress(key)"
          @touchstart.passive="handleTouchStart"
          @touchend.passive="handleTouchEnd"
        >
          {{ key.label }}
        </button>
      </div>

      <!-- 功能键行 -->
      <div class="keyboard-row function-row">
        <button class="key-btn key-special" @click="toggleShift">
          <t-icon :name="shiftPressed ? 'lock-on' : 'lock-off'" />
        </button>
        <button class="key-btn key-letter" @click="addChar('，')">，</button>
        <button class="key-btn key-letter" @click="addChar('。')">。</button>
        <button class="key-btn key-letter key-delete" @click="deleteChar">⌫</button>
        <button class="key-btn key-space" @click="handleSpace">空格</button>
        <button class="key-btn key-confirm" @click="handleConfirm">确定</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, computed } from 'vue'
import { MessagePlugin } from 'tdesign-vue-next'
import type { ConfigDetail } from '../types'
import { findCandidatesWithPaging, CANDIDATES_PER_PAGE } from '../pinyinDict'
import HandwritingInput from './HandwritingInput.vue'

const props = defineProps<{
  config?: ConfigDetail
  modelValue: string
  ocrApiUrl?: string
}>()

const emit = defineEmits(['update:modelValue', 'confirm', 'cancel'])

// 输入值
const inputValue = ref(props.modelValue || '')
const placeholder = computed(() => props.config?.placeholder || '请输入内容')

// 输入法模式
const currentMethod = ref<'english' | 'pinyin' | 'handwriting'>('english')
const showCursor = ref(false)
const shiftPressed = ref(false)

// 拼音输入相关
const currentPinyin = ref('')
const currentPage = ref(1)
const candidatesPerPage = CANDIDATES_PER_PAGE
const totalCandidates = ref<string[]>([])
const totalPages = ref(1)
const showDropdown = ref(false)

// 手写输入相关
const handwritingRef = ref<InstanceType<typeof HandwritingInput> | null>(null)
const handwritingValue = ref('')

// 计算当前页的候选词
const currentCandidates = computed(() => {
  const start = (currentPage.value - 1) * candidatesPerPage
  return totalCandidates.value.slice(start, start + candidatesPerPage)
})

// 光标闪烁
let cursorInterval: ReturnType<typeof setInterval>
onMounted(() => {
  cursorInterval = setInterval(() => {
    showCursor.value = !showCursor.value
  }, 500)
})

watch(() => props.modelValue, (newVal) => {
  inputValue.value = newVal || ''
})

watch(inputValue, (newVal) => {
  emit('update:modelValue', newVal)
})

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

const switchMethod = (method: 'english' | 'pinyin' | 'handwriting') => {
  currentMethod.value = method
  currentPinyin.value = ''
  totalCandidates.value = []
  currentPage.value = 1
  showDropdown.value = false

  // 切换到手写模式时清除画布
  if (method === 'handwriting' && handwritingRef.value) {
    handwritingRef.value.clearCanvas()
  }
}

const focusInput = () => {
  // 聚焦输入框
}

const addChar = (char: string) => {
  const maxLength = props.config?.max_length
  if (maxLength && inputValue.value.length >= maxLength) {
    MessagePlugin.warning('已达到最大字符长度')
    return
  }
  inputValue.value += char
}

const deleteChar = () => {
  // 如果有正在输入的拼音，先删除拼音
  if (currentPinyin.value) {
    currentPinyin.value = currentPinyin.value.slice(0, -1)
    updatePinyinCandidates()
  } else {
    inputValue.value = inputValue.value.slice(0, -1)
  }
}

const handleKeyPress = (key: { key: string; label: string; type: string }) => {
  if (key.type === 'shift') {
    return // shift 由单独的按钮处理
  }

  if (key.key === 'Backspace') {
    deleteChar()
  } else if (key.type === 'space') {
    handleSpace()
  } else {
    let char = key.label
    
    if (currentMethod.value === 'english') {
      char = shiftPressed.value ? char.toUpperCase() : char.toLowerCase()
      addChar(char)
    } else if (currentMethod.value === 'pinyin') {
      // 拼音输入模式
      char = char.toLowerCase()
      currentPinyin.value += char
      updatePinyinCandidates()
    }
  }
}

// 更新拼音候选词
const updatePinyinCandidates = () => {
  if (!currentPinyin.value) {
    totalCandidates.value = []
    totalPages.value = 1
    return
  }
  
  const result = findCandidatesWithPaging(currentPinyin.value, 1, candidatesPerPage)
  totalCandidates.value = result.candidates
  totalPages.value = result.totalPages
  
  // 如果候选词较多，获取全部用于翻页
  if (result.total > candidatesPerPage) {
    const allResult = findCandidatesWithPaging(currentPinyin.value, 1, result.total)
    totalCandidates.value = allResult.candidates
  }
  
  currentPage.value = 1
}

// 翻页
const prevPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--
  }
}

const nextPage = () => {
  if (currentPage.value < totalPages.value) {
    currentPage.value++
  }
}

// 选择候选词
const selectCandidate = (candidate: string) => {
  // 添加选中的候选词到输入值
  addChar(candidate)
  currentPinyin.value = ''
  totalCandidates.value = []
  currentPage.value = 1
  showDropdown.value = false
}

// 切换下拉面板
const toggleDropdown = () => {
  showDropdown.value = !showDropdown.value
}

// 从下拉面板选择候选词
const selectFromDropdown = (candidate: string) => {
  selectCandidate(candidate)
}

// 处理空格键
const handleSpace = () => {
  if (currentMethod.value === 'pinyin' && currentPinyin.value) {
    // 拼音模式下，如果有候选词，选择第一个
    if (currentCandidates.value.length > 0) {
      selectCandidate(currentCandidates.value[0])
    }
  } else {
    addChar(' ')
  }
}

const toggleShift = () => {
  shiftPressed.value = !shiftPressed.value
}

// 手写输入选择
const handleHandwritingSelect = (char: string) => {
  addChar(char)
}

const handleConfirm = () => {
  // 如果拼音还有未选择的输入，先选择第一个候选词
  if (currentPinyin.value && currentCandidates.value.length > 0) {
    selectCandidate(currentCandidates.value[0])
  }
  
  if (!inputValue.value) {
    MessagePlugin.warning('请输入内容')
    return
  }
  
  clearInterval(cursorInterval)
  emit('confirm', inputValue.value)
}

// 英文键盘布局
const englishKeyboard = [
  [
    { key: 'Q', label: 'Q', type: 'letter' },
    { key: 'W', label: 'W', type: 'letter' },
    { key: 'E', label: 'E', type: 'letter' },
    { key: 'R', label: 'R', type: 'letter' },
    { key: 'T', label: 'T', type: 'letter' },
    { key: 'Y', label: 'Y', type: 'letter' },
    { key: 'U', label: 'U', type: 'letter' },
    { key: 'I', label: 'I', type: 'letter' },
    { key: 'O', label: 'O', type: 'letter' },
    { key: 'P', label: 'P', type: 'letter' },
  ],
  [
    { key: 'A', label: 'A', type: 'letter' },
    { key: 'S', label: 'S', type: 'letter' },
    { key: 'D', label: 'D', type: 'letter' },
    { key: 'F', label: 'F', type: 'letter' },
    { key: 'G', label: 'G', type: 'letter' },
    { key: 'H', label: 'H', type: 'letter' },
    { key: 'J', label: 'J', type: 'letter' },
    { key: 'K', label: 'K', type: 'letter' },
    { key: 'L', label: 'L', type: 'letter' },
  ],
  [
    { key: 'Shift', label: 'Shift', type: 'shift' },
    { key: 'Z', label: 'Z', type: 'letter' },
    { key: 'X', label: 'X', type: 'letter' },
    { key: 'C', label: 'C', type: 'letter' },
    { key: 'V', label: 'V', type: 'letter' },
    { key: 'B', label: 'B', type: 'letter' },
    { key: 'N', label: 'N', type: 'letter' },
    { key: 'M', label: 'M', type: 'letter' },
    { key: 'Backspace', label: '⌫', type: 'special' },
  ],
]

// 拼音键盘布局
const pinyinKeyboard = [
  [
    { key: '1', label: '1', type: 'number' },
    { key: '2', label: '2', type: 'number' },
    { key: '3', label: '3', type: 'number' },
    { key: '4', label: '4', type: 'number' },
    { key: '5', label: '5', type: 'number' },
    { key: '6', label: '6', type: 'number' },
    { key: '7', label: '7', type: 'number' },
    { key: '8', label: '8', type: 'number' },
    { key: '9', label: '9', type: 'number' },
    { key: '0', label: '0', type: 'number' },
  ],
  [
    { key: 'q', label: 'q', type: 'letter' },
    { key: 'w', label: 'w', type: 'letter' },
    { key: 'e', label: 'e', type: 'letter' },
    { key: 'r', label: 'r', type: 'letter' },
    { key: 't', label: 't', type: 'letter' },
    { key: 'y', label: 'y', type: 'letter' },
    { key: 'u', label: 'u', type: 'letter' },
    { key: 'i', label: 'i', type: 'letter' },
    { key: 'o', label: 'o', type: 'letter' },
    { key: 'p', label: 'p', type: 'letter' },
  ],
  [
    { key: 'a', label: 'a', type: 'letter' },
    { key: 's', label: 's', type: 'letter' },
    { key: 'd', label: 'd', type: 'letter' },
    { key: 'f', label: 'f', type: 'letter' },
    { key: 'g', label: 'g', type: 'letter' },
    { key: 'h', label: 'h', type: 'letter' },
    { key: 'j', label: 'j', type: 'letter' },
    { key: 'k', label: 'k', type: 'letter' },
    { key: 'l', label: 'l', type: 'letter' },
  ],
  [
    { key: 'shift', label: '↑', type: 'special' },
    { key: 'z', label: 'z', type: 'letter' },
    { key: 'x', label: 'x', type: 'letter' },
    { key: 'c', label: 'c', type: 'letter' },
    { key: 'v', label: 'v', type: 'letter' },
    { key: 'b', label: 'b', type: 'letter' },
    { key: 'n', label: 'n', type: 'letter' },
    { key: 'm', label: 'm', type: 'letter' },
    { key: 'Backspace', label: '⌫', type: 'special' },
  ],
]
</script>

<style scoped>
.text-input {
  padding: var(--space-sm) 0;
  max-height: 100%;
  overflow-y: auto;
}

/* 输入显示区域 */
.input-display {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-lg);
  border: 2px solid var(--border-color);
  border-radius: var(--radius-lg);
  background: var(--bg-secondary);
  cursor: pointer;
  min-height: var(--touch-target);
  transition: all 0.2s ease;
}

.input-display:focus-within {
  border-color: var(--status-primary);
  background: var(--bg-white);
  box-shadow: var(--shadow-focus);
}

.input-value {
  flex: 1;
  font-size: var(--font-size-xl);
  line-height: 1.5;
  color: var(--text-primary);
  white-space: pre-wrap;
  word-break: break-all;
  min-height: 28px;
  display: flex;
  align-items: center;
}

.placeholder {
  color: var(--text-hint);
}

.cursor {
  display: inline-block;
  width: 2px;
  height: 28px;
  background: var(--status-primary);
  vertical-align: middle;
  margin-left: 2px;
  opacity: 0;
  transition: opacity 0.2s;
}

.cursor.visible {
  opacity: 1;
}

.char-count {
  font-size: var(--font-size-sm);
  color: var(--text-hint);
  margin-left: var(--space-lg);
  white-space: nowrap;
  flex-shrink: 0;
}

/* 输入法选择器 */
.input-method-selector {
  display: flex;
  gap: var(--space-sm);
  margin: var(--space-md) 0;
  padding: 0 var(--space-sm);
}

.method-btn {
  flex: 1;
  padding: var(--space-md);
  font-size: var(--font-size-md);
  font-weight: 500;
  border: 2px solid var(--border-color);
  border-radius: var(--radius-lg);
  background: var(--bg-white);
  cursor: pointer;
  transition: all 0.2s ease;
  min-height: var(--touch-target);
  -webkit-tap-highlight-color: transparent;
}

.method-btn:hover {
  border-color: var(--status-primary);
  background: var(--status-primary-bg);
}

.method-btn.active {
  background: var(--status-primary);
  color: white;
  border-color: var(--status-primary);
}

/* 拼音候选词 */
.pinyin-candidates {
  margin: var(--space-sm) 0;
  padding: var(--space-md);
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
}

.candidate-row {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  flex-wrap: wrap;
}

.candidate-label {
  font-size: var(--font-size-md);
  font-weight: 500;
  color: var(--status-primary);
  flex-shrink: 0;
  min-width: 50px;
  padding: var(--space-sm) var(--space-md);
  background: var(--status-primary-bg);
  border-radius: var(--radius-md);
}

.candidate-list {
  display: flex;
  flex-wrap: nowrap;
  gap: var(--space-sm);
  overflow-x: auto;
  flex: 1;
  padding: 2px 0;
  -webkit-overflow-scrolling: touch;
}

.candidate-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-sm) var(--space-lg);
  font-size: var(--font-size-lg);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  background: var(--bg-white);
  cursor: pointer;
  transition: all 0.2s ease;
  flex-shrink: 0;
  min-width: 60px;
  min-height: 44px;
  -webkit-tap-highlight-color: transparent;
}

.candidate-btn:hover {
  border-color: var(--status-primary);
  background: var(--status-primary-bg);
}

.candidate-actions {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.page-btn {
  width: 36px;
  height: 36px;
  padding: 0;
  font-size: var(--font-size-sm);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  background: var(--bg-white);
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  -webkit-tap-highlight-color: transparent;
}

.page-btn:hover:not(:disabled) {
  border-color: var(--status-primary);
  background: var(--status-primary-bg);
  color: var(--status-primary);
}

.page-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.page-info {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
  min-width: 40px;
  text-align: center;
}

.dropdown-btn {
  width: 36px;
  height: 36px;
  padding: 0;
  font-size: 12px;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  background: var(--bg-white);
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  -webkit-tap-highlight-color: transparent;
}

.dropdown-btn:hover {
  border-color: var(--status-primary);
  background: var(--status-primary-bg);
}

.dropdown-icon {
  transition: transform 0.2s ease;
}

.dropdown-icon.open {
  transform: rotate(180deg);
}

/* 下拉面板 */
.dropdown-panel {
  margin-top: var(--space-md);
  border-top: 1px solid var(--border-color);
  padding-top: var(--space-md);
}

.dropdown-list {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm);
  max-height: 140px;
  overflow-y: auto;
  padding: 4px;
  -webkit-overflow-scrolling: touch;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: var(--space-sm) var(--space-md);
  font-size: var(--font-size-md);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  background: var(--bg-white);
  cursor: pointer;
  transition: all 0.2s ease;
  -webkit-tap-highlight-color: transparent;
}

.dropdown-item:hover {
  border-color: var(--status-primary);
  background: var(--status-primary-bg);
}

.dropdown-num {
  font-size: 10px;
  color: var(--text-hint);
  background: var(--bg-secondary);
  padding: 2px 6px;
  border-radius: var(--radius-sm);
}

/* 键盘 */
.keyboard {
  margin-top: var(--space-md);
  padding: var(--space-md);
  background: var(--bg-secondary);
  border-radius: var(--radius-xl);
}

.keyboard-row {
  display: flex;
  gap: 6px;
  margin-bottom: 6px;
  justify-content: center;
}

.key-btn {
  min-width: 40px;
  height: var(--touch-target);
  padding: 0 var(--space-sm);
  font-size: var(--font-size-lg);
  font-weight: 500;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  background: var(--bg-white);
  cursor: pointer;
  transition: all 0.1s ease;
  box-shadow: var(--shadow-key);
  -webkit-tap-highlight-color: transparent;
  user-select: none;
  display: flex;
  align-items: center;
  justify-content: center;
}

.key-btn:hover {
  background: var(--bg-tertiary);
}

.key-btn:active,
.key-btn.touch-active {
  transform: translateY(2px);
  box-shadow: none;
  background: var(--bg-secondary);
}

.key-letter {
  flex: 1;
}

.key-number {
  width: 44px;
}

.key-space {
  flex: 3;
  min-width: 140px;
}

.key-confirm {
  flex: 1.5;
  min-width: 100px;
  background: var(--status-primary);
  color: white;
  border-color: var(--status-primary);
  font-weight: 600;
}

.key-confirm:hover {
  background: var(--status-primary-dark);
}

.key-special {
  min-width: 52px;
}

.key-special.active {
  background: var(--status-primary-bg);
  border-color: var(--status-primary);
}

.key-delete {
  color: var(--status-danger);
}

.function-row .key-btn {
  height: var(--touch-target);
}

/* 平板端适配 */
@media (min-width: 768px) {
  .keyboard {
    padding: var(--space-lg);
    border-radius: var(--radius-xl);
  }
  
  .keyboard-row {
    gap: 8px;
    margin-bottom: 8px;
  }
  
  .key-btn {
    height: 56px;
    font-size: var(--font-size-xl);
    min-width: 48px;
  }
  
  .key-letter {
    flex: 1;
  }
  
  .key-space {
    min-width: 180px;
  }
  
  .key-confirm {
    min-width: 120px;
    font-size: var(--font-size-lg);
  }
}
</style>
