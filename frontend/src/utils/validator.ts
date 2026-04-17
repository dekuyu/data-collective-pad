import type { InspectionItem } from '@/types'

export interface ValidationResult {
  isValid: boolean
  status: 'OK' | 'NG' | 'SKIP'
  errorMessage?: string
}

export function validateInput(
  value: string,
  item: InspectionItem
): ValidationResult {
  if (value === '/' || value.trim() === '') {
    return { isValid: true, status: 'SKIP' }
  }

  if (item.inspectionType === 'number') {
    const num = parseFloat(value)

    if (isNaN(num)) {
      return { isValid: false, status: 'NG', errorMessage: '请输入有效数字' }
    }

    if (item.upperLimit !== undefined && num > item.upperLimit) {
      return { isValid: false, status: 'NG', errorMessage: `超过上限 ${item.upperLimit}` }
    }

    if (item.lowerLimit !== undefined && num < item.lowerLimit) {
      return { isValid: false, status: 'NG', errorMessage: `低于下限 ${item.lowerLimit}` }
    }
  }

  return { isValid: true, status: 'OK' }
}

export function getStatusColor(status: 'OK' | 'NG' | 'SKIP'): string {
  switch (status) {
    case 'OK':
      return '#e8f5e9'
    case 'NG':
      return '#ffebee'
    case 'SKIP':
      return '#f5f5f5'
    default:
      return 'transparent'
  }
}
