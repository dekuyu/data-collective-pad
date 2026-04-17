export interface InputConfig {
  field_id: string
  label: string
  input_type: string
  default_value: string
  placeholder: string
  required: boolean
  config: ConfigDetail
  rules: ValidateRule[]
}

export interface ConfigDetail {
  min?: number
  max?: number
  precision: number
  unit: string
  layout: string
  options?: OptionItem[] | null
  max_length: number
  input_mode: string
  placeholder?: string
}

export interface OptionItem {
  label: string
  value: string
  color: 'success' | 'danger' | 'warning' | 'default'
  icon?: string
}

export interface ValidateRule {
  type: 'required' | 'range' | 'regex'
  message: string
  min?: number
  max?: number
  pattern?: string
}
