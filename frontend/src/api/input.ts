import request from '@/utils/request'
import type { InputConfig } from '@/components/DynamicInput/types'

export interface GetInputConfigReq {
  field_id: string
}

export interface GetInputConfigRes {
  code: number
  message: string
  data: InputConfig
}

/**
 * 获取输入控件配置
 */
export const getInputConfig = (fieldId: string): Promise<InputConfig> => {
  return request.get('/api/v1/input/config', {
    params: { field_id: fieldId }
  })
}
