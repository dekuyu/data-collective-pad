import { Capacitor } from '@capacitor/core'
import type { InspectionTemplate, InspectionRecord } from '@/types'

/**
 * Web 环境下的内存数据库
 * 在 Web 环境中使用 localStorage 模拟数据库
 */
const webDB = {
  templates: [] as any[],
  records: [] as any[]
}

/**
 * 从 localStorage 加载数据
 */
const loadFromStorage = () => {
  try {
    const templatesData = localStorage.getItem('webdb_templates')
    const recordsData = localStorage.getItem('webdb_records')
    if (templatesData) {
      webDB.templates = JSON.parse(templatesData)
    }
    if (recordsData) {
      webDB.records = JSON.parse(recordsData)
    }
  } catch (error) {
    console.error('Failed to load from localStorage:', error)
  }
}

/**
 * 保存数据到 localStorage
 */
const saveToStorage = () => {
  try {
    localStorage.setItem('webdb_templates', JSON.stringify(webDB.templates))
    localStorage.setItem('webdb_records', JSON.stringify(webDB.records))
  } catch (error) {
    console.error('Failed to save to localStorage:', error)
  }
}

// 数据库连接实例
let db: any = null
// 是否在 Web 环境运行
let isWeb = false

/**
 * 数据库服务
 * 提供本地数据存储功能，支持移动端 SQLite 和 Web localStorage 两种模式
 */
const DatabaseService = {
  /**
   * 初始化数据库
   * 根据 platform 自动选择使用 SQLite 或 localStorage
   */
  async init(): Promise<void> {
    try {
      isWeb = Capacitor.getPlatform() === 'web'

      // Web 环境使用 localStorage
      if (isWeb) {
        loadFromStorage()
        return
      }

      // 移动端使用 SQLite
      const { CapacitorSQLite } = await import('capacitor-sqlite')

      const isConn = (await CapacitorSQLite.isConnection('devicecheck_db', false)).result

      if (isConn) {
        db = await CapacitorSQLite.retrieveConnection('devicecheck_db', false)
      } else {
        db = await CapacitorSQLite.createConnection('devicecheck_db', false, 'no-encryption', 1, false)
      }

      await CapacitorSQLite.open(db)
    } catch (error) {
      console.error('Database init error:', error)
      // 发生错误时降级到 Web 模式
      isWeb = true
    }
  },

  /**
   * 创建数据库表
   * 仅在移动端 SQLite 环境下需要
   */
  async createTables(): Promise<void> {
    // Web 环境下无需创建表
    if (isWeb) return

    if (!db) throw new Error('Database not initialized')

    // 创建本地模板表
    await db.execute(`
      CREATE TABLE IF NOT EXISTS local_templates (
        id TEXT PRIMARY KEY,
        device_id TEXT NOT NULL,
        version TEXT NOT NULL,
        items_json TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )
    `)

    // 创建本地记录表
    await db.execute(`
      CREATE TABLE IF NOT EXISTS local_records (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        device_id TEXT NOT NULL,
        item_id TEXT NOT NULL,
        date TEXT NOT NULL,
        value TEXT NOT NULL,
        status TEXT NOT NULL,
        is_synced INTEGER DEFAULT 0,
        local_photo_path TEXT,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now')),
        UNIQUE(device_id, item_id, date)
      )
    `)

    // 创建同步状态索引
    await db.execute(`
      CREATE INDEX IF NOT EXISTS idx_records_sync ON local_records(is_synced)
    `)

    // 创建设备和日期索引
    await db.execute(`
      CREATE INDEX IF NOT EXISTS idx_records_device_date ON local_records(device_id, date)
    `)
  },

  /**
   * 保存检查模板
   */
  async saveTemplate(template: InspectionTemplate): Promise<void> {
    // Web 环境保存到内存
    if (isWeb) {
      const idx = webDB.templates.findIndex(t => t.deviceId === template.deviceId)
      const data = {
        id: template.id,
        deviceId: template.deviceId,
        version: template.version,
        items: template.items,
        updatedAt: template.updatedAt
      }
      if (idx >= 0) {
        webDB.templates[idx] = data
      } else {
        webDB.templates.push(data)
      }
      saveToStorage()
      return
    }

    // 移动端保存到 SQLite
    if (!db) throw new Error('Database not initialized')

    await db.execute(`
      INSERT OR REPLACE INTO local_templates (id, device_id, version, items_json, updated_at)
      VALUES (?, ?, ?, ?, ?)
    `, [
      template.id,
      template.deviceId,
      template.version,
      JSON.stringify(template.items),
      template.updatedAt
    ])
  },

  /**
   * 获取指定设备的检查模板
   */
  async getTemplate(deviceId: number): Promise<InspectionTemplate | null> {
    // Web 环境从内存查询
    if (isWeb) {
      const template = webDB.templates.find(t => t.deviceId === deviceId)
      return template || null
    }

    // 移动端从 SQLite 查询
    if (!db) throw new Error('Database not initialized')

    const result = await db.query(`
      SELECT * FROM local_templates WHERE device_id = ?
    `, [deviceId])

    if (result.values && result.values.length > 0) {
      const row = result.values[0] as any
      return {
        id: row.id,
        deviceId: row.device_id,
        version: row.version,
        items: JSON.parse(row.items_json),
        updatedAt: row.updated_at
      }
    }

    return null
  },

  /**
   * 保存点检记录
   */
  async saveRecord(record: InspectionRecord): Promise<void> {
    // Web 环境保存到内存
    if (isWeb) {
      const idx = webDB.records.findIndex(
        r => r.deviceId === record.deviceId &&
             r.itemId === record.itemId &&
             r.date === record.date
      )
      const data = { ...record }
      if (idx >= 0) {
        webDB.records[idx] = data
      } else {
        webDB.records.push(data)
      }
      saveToStorage()
      return
    }

    // 移动端保存到 SQLite
    if (!db) throw new Error('Database not initialized')

    await db.execute(`
      INSERT OR REPLACE INTO local_records
      (device_id, item_id, date, value, status, is_synced, local_photo_path, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      record.deviceId,
      record.itemId,
      record.date,
      record.value,
      record.status,
      record.isSynced,
      record.localPhotoPath || null,
      new Date().toISOString()
    ])
  },

  /**
   * 获取指定设备和月份的点检记录
   */
  async getRecords(deviceId: number, yearMonth: string): Promise<InspectionRecord[]> {
    // Web 环境从内存过滤
    if (isWeb) {
      return webDB.records.filter(
        r => r.deviceId === deviceId && r.date.startsWith(yearMonth)
      )
    }

    // 移动端从 SQLite 查询
    if (!db) throw new Error('Database not initialized')

    const result = await db.query(`
      SELECT * FROM local_records
      WHERE device_id = ? AND substr(date, 1, 7) = ?
      ORDER BY date, item_id
    `, [deviceId, yearMonth])

    return (result.values || []).map((row: any) => ({
      id: row.id,
      deviceId: row.device_id,
      itemId: row.item_id,
      date: row.date,
      value: row.value,
      status: row.status,
      isSynced: row.is_synced,
      localPhotoPath: row.local_photo_path,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    }))
  },

  /**
   * 获取所有未同步的记录
   */
  async getUnsyncedRecords(): Promise<InspectionRecord[]> {
    // Web 环境从内存过滤
    if (isWeb) {
      return webDB.records.filter(r => !r.isSynced)
    }

    // 移动端从 SQLite 查询
    if (!db) throw new Error('Database not initialized')

    const result = await db.query(`
      SELECT * FROM local_records WHERE is_synced = 0
    `, [])

    return (result.values || []).map((row: any) => ({
      id: row.id,
      deviceId: row.device_id,
      itemId: row.item_id,
      date: row.date,
      value: row.value,
      status: row.status,
      isSynced: row.is_synced,
      localPhotoPath: row.local_photo_path,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    }))
  },

  /**
   * 将指定记录标记为已同步
   */
  async markAsSynced(recordIds: number[]): Promise<void> {
    // Web 环境更新内存数据
    if (isWeb) {
      webDB.records.forEach(r => {
        if (recordIds.includes(r.id)) {
          r.isSynced = 1
        }
      })
      saveToStorage()
      return
    }

    // 移动端更新 SQLite 数据
    if (!db) throw new Error('Database not initialized')

    const placeholders = recordIds.map(() => '?').join(',')
    await db.execute(`
      UPDATE local_records SET is_synced = 1 WHERE id IN (${placeholders})
    `, recordIds)
  },

  /**
   * 关闭数据库连接
   */
  async close(): Promise<void> {
    // Web 环境无需关闭
    if (isWeb) return

    // 移动端关闭 SQLite 连接
    if (db) {
      const { CapacitorSQLite } = await import('capacitor-sqlite')
      await CapacitorSQLite.closeConnection('devicecheck_db', false)
      db = null
    }
  }
}

export default DatabaseService
