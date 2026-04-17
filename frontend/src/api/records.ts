import request from '@/utils/request'
import type { RecordSyncPayload } from '@/types'

/**
 * 月度记录响应接口
 */
interface MonthlyRecordsResponse {
  records: ApiRecordInfo[]
}

/**
 * API 返回的记录信息
 */
interface ApiRecordInfo {
  item_id: number
  day: number
  value: string
  status: string
}

/**
 * 获取指定设备和月份的点检记录
 * @param deviceId 设备 ID
 * @param yearMonth 月份（YYYY-MM 格式）
 * @returns 月度记录数据
 */
export function getMonthlyRecords(deviceId: number, yearMonth: string): Promise<MonthlyRecordsResponse> {
  return request.get('/api/v1/records/monthly', { params: { deviceId, year_month: yearMonth } })
}

/**
 * 同步本地记录到服务器
 * @param records 待同步的记录列表
 */
export function syncRecords(records: RecordSyncPayload[]): Promise<void> {
  // 转换为后端期望的 snake_case 格式
  const recordsSnakeCase = records.map(r => ({
    device_id: String(r.deviceId),
    item_id: String(r.itemId),
    date: r.date,
    value: r.value,
    status: r.status,
    photo_path: r.localPhotoPath || ''
  }))
  return request.post('/api/v1/records/sync', { records: recordsSnakeCase })
}

/**
 * 上传照片
 * @param recordId 记录 ID
 * @param photoData Base64 格式的照片数据
 * @returns 照片 URL
 */
export function uploadPhoto(recordId: string, photoData: string): Promise<string> {
  return request.post('/api/v1/records/photo', { recordId, photoData })
}
