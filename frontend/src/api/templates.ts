import request from '@/utils/request'
import type { InspectionTemplate } from '@/types'

export function getCurrentTemplate(deviceId: number): Promise<InspectionTemplate> {
  return request.get('/api/v1/templates/current', { params: { device_id: deviceId } })
}

export function syncTemplates(deviceIds: string[]): Promise<InspectionTemplate[]> {
  return request.post('/api/v1/templates/sync', { deviceIds })
}
