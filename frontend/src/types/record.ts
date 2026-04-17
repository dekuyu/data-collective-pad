export interface InspectionRecord {
  id?: number
  deviceId: number
  itemId: number
  date: string
  value: string
  status: 'OK' | 'NG' | 'SKIP'
  isSynced: number
  localPhotoPath?: string
  createdAt?: string
  updatedAt?: string
}

export interface RecordSyncPayload {
  deviceId: number
  itemId: number
  date: string
  value: string
  status: string
  localPhotoPath?: string
}
