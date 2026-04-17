<template>
  <div class="demo-container">
    <h2>动态输入组件演示</h2>

    <div class="demo-section">
      <h3>数字输入 (Number)</h3>
      <DynamicInputPanel
        :config="numberConfig"
        :model-value="numberValue"
        @update:modelValue="numberValue = $event"
        @confirm="onConfirm('number', $event)"
        @cancel="onCancel('number')"
      />
      <p class="result">当前值: {{ numberValue }}</p>
    </div>

    <div class="demo-section">
      <h3>布尔选择 (Boolean)</h3>
      <DynamicInputPanel
        :config="booleanConfig"
        :model-value="booleanValue"
        @update:modelValue="booleanValue = $event"
        @confirm="onConfirm('boolean', $event)"
        @cancel="onCancel('boolean')"
      />
      <p class="result">当前值: {{ booleanValue }}</p>
    </div>

    <div class="demo-section">
      <h3>枚举选择 (Enum)</h3>
      <DynamicInputPanel
        :config="enumConfig"
        :model-value="enumValue"
        @update:modelValue="enumValue = $event"
        @confirm="onConfirm('enum', $event)"
        @cancel="onCancel('enum')"
      />
      <p class="result">当前值: {{ enumValue }}</p>
    </div>

    <div class="demo-section">
      <h3>文本输入 (Text)</h3>
      <DynamicInputPanel
        :config="textConfig"
        :model-value="textValue"
        @update:modelValue="textValue = $event"
        @confirm="onConfirm('text', $event)"
        @cancel="onCancel('text')"
      />
      <p class="result">当前值: {{ textValue }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { DynamicInputPanel } from './index'
import { MessagePlugin } from 'tdesign-vue-next'
import type { InputConfig } from './types'

const numberValue = ref('')
const booleanValue = ref('')
const enumValue = ref('')
const textValue = ref('')

const numberConfig: InputConfig = {
  field_id: 'demo_number',
  label: '温度',
  input_type: 'number',
  default_value: '',
  placeholder: '请输入温度',
  required: true,
  config: {
    min: 0,
    max: 100,
    precision: 1,
    unit: '℃',
    layout: 'numpad',
    max_length: 0,
    input_mode: '',
  },
  rules: [
    { type: 'required', message: '温度不能为空' },
    { type: 'range', min: 0, max: 100, message: '温度超出范围(0-100)' },
  ],
}

const booleanConfig: InputConfig = {
  field_id: 'demo_boolean',
  label: '设备状态',
  input_type: 'boolean',
  default_value: '正常',
  placeholder: '',
  required: true,
  config: {
    precision: 0,
    unit: '',
    layout: '',
    options: [
      { label: '正常', value: '正常', color: 'success', icon: 'check' },
      { label: '异常', value: '异常', color: 'danger', icon: 'close' },
    ],
    max_length: 0,
    input_mode: '',
  },
  rules: [
    { type: 'required', message: '请选择设备状态' },
  ],
}

const enumConfig: InputConfig = {
  field_id: 'demo_enum',
  label: '清洁度',
  input_type: 'enum',
  default_value: '干净',
  placeholder: '',
  required: true,
  config: {
    precision: 0,
    unit: '',
    layout: '',
    options: [
      { label: '干净', value: '干净', color: 'success', icon: 'check' },
      { label: '一般', value: '一般', color: 'warning', icon: 'minus' },
      { label: '较脏', value: '较脏', color: 'danger', icon: 'error' },
    ],
    max_length: 0,
    input_mode: '',
  },
  rules: [
    { type: 'required', message: '请选择清洁度' },
  ],
}

const textConfig: InputConfig = {
  field_id: 'demo_text',
  label: '备注信息',
  input_type: 'text',
  default_value: '',
  placeholder: '请输入备注',
  required: true,
  config: {
    precision: 0,
    unit: '',
    layout: '',
    max_length: 100,
    input_mode: 'text',
  },
  rules: [
    { type: 'required', message: '备注不能为空' },
  ],
}

const onConfirm = (type: string, value: any) => {
  console.log(`${type} 确认:`, value)
  MessagePlugin.success(`${type} 已保存: ${value}`)
}

const onCancel = (type: string) => {
  console.log(`${type} 取消`)
  MessagePlugin.info(`${type} 已取消`)
}
</script>

<style scoped>
.demo-container {
  padding: 24px;
  max-width: 800px;
  margin: 0 auto;
}

h2 {
  text-align: center;
  margin-bottom: 32px;
  color: #333;
}

.demo-section {
  background: white;
  border-radius: 8px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

h3 {
  margin-bottom: 16px;
  color: #333;
}

.result {
  margin-top: 12px;
  padding: 12px;
  background: #f5f5f5;
  border-radius: 4px;
  color: #666;
}
</style>
