import axios from 'axios'
import type { AxiosInstance } from 'axios'
import { MessagePlugin } from 'tdesign-vue-next'
import type { ApiResponse } from '@/types'

/**
 * 获取后端服务器基础 URL
 * 优先从 localStorage 读取用户配置的服务器地址
 */
export const getBaseURL = (): string => {
  const savedUrl = localStorage.getItem('serverUrl')
  console.log('savedUrl--', savedUrl)

  // 在开发环境中，使用相对路径，通过 Vite 代理解决跨域问题
  // @ts-ignore
  if (import.meta.env?.DEV) {
    // 总是使用 Vite 代理，不管是否设置了服务器地址
    console.log('[DEV] 使用 Vite 代理模式')
    return ''
  }

  // 生产环境逻辑
  if (savedUrl && savedUrl.trim()) {
    const url = savedUrl.trim()

    // 如果 URL 不包含协议前缀，添加 http://
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      return `http://${url}`
    }
    // 确保 URL 不以 / 结尾
    return url.replace(/\/$/, '')
  }

  // 默认使用完整的后端服务器地址
  return 'http://192.168.0.204:8246'
}

// 创建 Axios 实例（不设置固定 baseURL，在拦截器中动态设置）
const instance: AxiosInstance = axios.create({
  timeout: 8000, // 请求超时时间 8 秒
  headers: {
    'Content-Type': 'application/json'
  }
})

// 添加请求拦截器：动态设置 baseURL 和添加认证 token
instance.interceptors.request.use(
  (config) => {
    // 动态获取最新的服务器地址
    config.baseURL = getBaseURL()
    console.log('[Request] baseURL:', config.baseURL, 'url:', config.url)

    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    console.error('Request Error:', error)
    return Promise.reject(error)
  }
)

// 添加响应拦截器：统一处理响应数据和错误
instance.interceptors.response.use(
  (response) => {
    // 如果是 blob 类型响应，直接返回
    if (response.config.responseType === 'blob') {
      return response.data
    }

    const res: ApiResponse = response.data

    // 如果后端返回错误码，显示错误消息
    if (res.code !== 0) {
      // 检查是否是 token 失效相关的错误
      if (res.message && (res.message.includes('token') || res.message.includes('登录') || res.message.includes('认证'))) {
        MessagePlugin.error('登录已过期，请重新登录')
        // 清除所有本地缓存
        localStorage.clear()
        // 重定向到登录页（Hash 模式）
        window.location.href = '/#/login'
        return Promise.reject(new Error(res.message))
      }

      MessagePlugin.error(res.message || '请求失败')
      return Promise.reject(new Error(res.message || '请求失败'))
    }

    // 返回数据部分（去掉 code、message 等包装）
    return res.data
  },
  (error) => {
    console.error('Response Error:', error)
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      response: error.response?.data,
      status: error.response?.status,
      request: error.request
    })

    // 根据不同的 HTTP 状态码显示相应的错误信息
    if (error.response) {
      const status = error.response.status

      switch (status) {
        case 401:
          MessagePlugin.error('登录已过期，请重新登录')
          localStorage.removeItem('token')
          window.location.href = '/#/login'
          break
        case 403:
          MessagePlugin.error('没有权限访问')
          break
        case 404:
          MessagePlugin.error('请求的资源不存在')
          break
        case 500:
          MessagePlugin.error('服务器错误')
          break
        default:
          MessagePlugin.error(error.response.data?.message || '请求失败')
      }
    } else if (error.request) {
      console.error('No response received. Request was made but no response:', error.request)
      MessagePlugin.error('网络错误，请检查网络连接')
    } else {
      console.error('Request config error:', error.message)
      MessagePlugin.error('请求配置错误')
    }

    return Promise.reject(error)
  }
)

export default instance
