import request from '@/utils/request'
import type { InspectionData, InspectionItemData, TestDatum } from '@/types'

/**
 * 获取检测数据
 * @param deviceId 设备 ID
 * @param date 日期 (YYYY-MM-DD)
 */
export function getInspectionData(deviceId: number, date: string): Promise<InspectionData> {
  return request.get('/api/v1/inspection/data', { params: { deviceId, date } })
}

/**
 * 获取批次检测录入数据（受入/出货/工程）
 * @param id pro_lots id
 * @param type 1=受入 2=出货 3=工程
 */
export function getProLotsInspectionData(id: number, type: number): Promise<InspectionData> {
  return request.get('/api/v2/pro_lots/data', { params: { id, type } })
}

export interface ProLotsAddDataItem {
  standardId: number
  dataList: TestDatum[]
}

export interface ProLotsAddDataReq {
  id: number
  type: number
  devId: number
  data: ProLotsAddDataItem[]
}

export function addProLotsData(data: ProLotsAddDataReq): Promise<null> {
  return request.put('/api/v2/pro_lots/add_data', data)
}

export interface ProLotsUpdateDataReq {
  id: number
  type: number
  devId: number
  standardId: number
  dataList: TestDatum[]
}

export function updateProLotsData(data: ProLotsUpdateDataReq): Promise<null> {
  return request.put('/api/v2/pro_lots/update_data', data)
}

export interface ProLotsCommitToExamineReq {
  id: number
  type: number
}

export function commitProLotsToExamine(data: ProLotsCommitToExamineReq): Promise<null> {
  return request.put('/api/v2/pro_lots/commit_to_examine', data)
}

/**
 * 提交检测数据
 * @param data 提交的数据
 */
export function submitInspectionData(data: {
  deviceId: number
  date: string
  items: InspectionItemData[]
}): Promise<void> {
  return request.post('/api/v1/inspection/submit', data)
}

/**
 * 更新单个检测项数据
 * @param itemId 检测项 ID
 * @param data 更新的数据
 */
export function updateInspectionItem(itemId: number, data: {
  data: TestDatum[]
  isFinished: boolean
}): Promise<void> {
  return request.put(`/api/v1/inspection/items/${itemId}`, data)
}

/**
 * 创建检测项
 * @param data 创建的数据
 */
export function createInspectionItem(data: {
  deviceId: number
  date: string
  no: string
  standardName: string
  spec: string
  specUp: string
  specDown: string
  method: string
  devTypeName: string
  dataNum: number
  devSn: string
  testTime: string
}): Promise<void> {
  return request.post('/api/v1/inspection/items', data)
}
