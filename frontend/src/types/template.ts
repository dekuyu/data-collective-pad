export interface InspectionTemplate {
  id: number
  deviceId: number
  version: string
  items: InspectionItem[]
  updatedAt: string
}

export interface InspectionItem {
  id: number
  item_code?: string  // 后端返回的检查项编码，用于获取输入配置
  item_type?: string  // 后端返回的检查项类型
  standard_value?: string  // 后端返回的标准值
  category: string
  name: string
  unit: string
  standardValue?: string
  upperLimit?: number
  lowerLimit?: number
  inspectionType: 'number' | 'text' | 'select'
  options?: string[]
  isRequired: boolean
}
