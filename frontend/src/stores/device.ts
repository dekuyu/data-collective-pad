import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Device, User } from '@/types'

/**
 * 设备和用户状态管理 Store
 * 使用 Pinia 管理全局应用状态
 */
export const useDeviceStore = defineStore('device', () => {
  // 当前选中的设备信息
  const device = ref<Device | null>(null)
  // 当前登录的用户信息
  const user = ref<User | null>(null)
  // 用户登录状态
  const isLoggedIn = ref(!!localStorage.getItem('token'))

  /**
   * 设置当前设备
   */
  function setDevice(dev: Device) {
    device.value = dev
  }

  /**
   * 设置当前用户
   */
  function setUser(u: User) {
    user.value = u
  }

  /**
   * 设置登录状态
   */
  function setLoggedIn(status: boolean) {
    isLoggedIn.value = status
  }

  /**
   * 用户登出，清除所有状态
   */
  function logout() {
    device.value = null
    user.value = null
    isLoggedIn.value = false
    localStorage.removeItem('token')
  }

  return {
    device,
    user,
    isLoggedIn,
    setDevice,
    setUser,
    setLoggedIn,
    logout
  }
})
