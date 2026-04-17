const KEY_SERVER_URL = 'serverUrl'
const KEY_TOKEN = 'token'

export const storageService = {
  // 设置服务器地址
  async setServerUrl(url: string): Promise<void> {
    try {
      localStorage.setItem(KEY_SERVER_URL, url)
    } catch (e) {
      console.error('storageService.setServerUrl failed:', e)
    }
  },

  // 获取服务器地址
  async getServerUrl(): Promise<string | null> {
    try {
      return localStorage.getItem(KEY_SERVER_URL)
    } catch (e) {
      console.error('storageService.getServerUrl failed:', e)
      return null
    }
  },

  // 删除服务器地址
  async removeServerUrl(): Promise<void> {
    try {
      localStorage.removeItem(KEY_SERVER_URL)
    } catch (e) {
      console.error('storageService.removeServerUrl failed:', e)
    }
  },

  // 设置 token
  async setToken(token: string): Promise<void> {
    try {
      localStorage.setItem(KEY_TOKEN, token)
    } catch (e) {
      console.error('storageService.setToken failed:', e)
    }
  },

  // 获取 token
  async getToken(): Promise<string | null> {
    try {
      return localStorage.getItem(KEY_TOKEN)
    } catch (e) {
      console.error('storageService.getToken failed:', e)
      return null
    }
  },

  // 删除 token
  async removeToken(): Promise<void> {
    try {
      localStorage.removeItem(KEY_TOKEN)
    } catch (e) {
      console.error('storageService.removeToken failed:', e)
    }
  },

  // 清空所有数据
  async clear(): Promise<void> {
    try {
      localStorage.clear()
    } catch (e) {
      console.error('storageService.clear failed:', e)
    }
  }
}

// 为了兼容现有代码，同时也提供同步版本的 localStorage 备份
export const localStorageBackup = {
  setItem(key: string, value: string) {
    try {
      localStorage.setItem(key, value)
    } catch (e) {
      console.warn('localStorage.setItem failed:', e)
    }
  },
  
  getItem(key: string): string | null {
    try {
      return localStorage.getItem(key)
    } catch (e) {
      console.warn('localStorage.getItem failed:', e)
      return null
    }
  },
  
  removeItem(key: string) {
    try {
      localStorage.removeItem(key)
    } catch (e) {
      console.warn('localStorage.removeItem failed:', e)
    }
  }
}
