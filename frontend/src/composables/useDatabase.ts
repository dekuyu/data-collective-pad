import DatabaseService from '@/services/DatabaseService'

/**
 * 数据库操作 composable
 * 封装本地数据库的常用操作，提供更简洁的 API
 */
export function useDatabase() {
  /**
   * 初始化数据库
   * 在应用启动时调用
   */
  const initDatabase = async () => {
    try {
      await DatabaseService.init()
    } catch (error) {
      console.error('Failed to initialize database:', error)
    }
  }

  /**
   * 获取指定设备和月份的点检记录
   */
  const getRecords = async (deviceId: number, yearMonth: string) => {
    try {
      return await DatabaseService.getRecords(deviceId, yearMonth)
    } catch (error) {
      console.error('Failed to get records:', error)
      return []
    }
  }

  /**
   * 保存单条点检记录到本地数据库
   */
  const saveRecord = async (record: any) => {
    try {
      await DatabaseService.saveRecord(record)
    } catch (error) {
      console.error('Failed to save record:', error)
    }
  }

  /**
   * 获取所有未同步到服务器的记录
   */
  const getUnsyncedRecords = async () => {
    try {
      return await DatabaseService.getUnsyncedRecords()
    } catch (error) {
      console.error('Failed to get unsynced records:', error)
      return []
    }
  }

  /**
   * 将指定记录标记为已同步
   */
  const markAsSynced = async (recordIds: number[]) => {
    try {
      await DatabaseService.markAsSynced(recordIds)
    } catch (error) {
      console.error('Failed to mark records as synced:', error)
    }
  }

  return {
    initDatabase,
    getRecords,
    saveRecord,
    getUnsyncedRecords,
    markAsSynced
  }
}
