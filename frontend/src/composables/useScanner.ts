import { BarcodeScanner } from '@capacitor-community/barcode-scanner'
import { MessagePlugin } from 'tdesign-vue-next'
import { Camera } from '@capacitor/camera'

/**
 * 扫码功能 composable
 * 封装相机权限请求和条形码扫描功能
 */
export function useScanner() {
  /**
   * 请求相机权限
   * @returns 是否成功获得权限
   */
  const requestCameraPermission = async (): Promise<boolean> => {
    try {
      // 首先检查相机权限状态
      const status = await BarcodeScanner.checkPermission({ force: true })

      if (status.granted) {
        return true
      }

      // 如果被拒绝，尝试请求权限
      if (status.denied) {
        const cStatus = await Camera.checkPermissions()

        if (cStatus.camera === 'prompt') {
          // 显示权限请求对话框
          const requestStatus = await Camera.requestPermissions({ permissions: ['camera'] })
          return requestStatus.camera === 'granted'
        } else if (cStatus.camera === 'denied') {
          // 权限被永久拒绝，提示用户去设置中开启
          MessagePlugin.error('请在应用设置中开启相机权限')
          return false
        }
      }

      return false
    } catch (error) {
      console.error('权限请求失败:', error)
      return false
    }
  }

  /**
   * 启动扫码功能
   * @returns 扫描到的条码内容
   */
  const scan = async (): Promise<string> => {
    try {
      // 请求相机权限
      const hasPermission = await requestCameraPermission()

      if (!hasPermission) {
        throw new Error('Camera permission denied')
      }

      // 添加扫描激活样式
      document.querySelector('body')?.classList.add('scanner-active')

      // 启动扫描器
      const result = await BarcodeScanner.startScan()

      // 移除扫描激活样式
      document.querySelector('body')?.classList.remove('scanner-active')

      if (result.hasContent) {
        return result.content
      }

      throw new Error('No barcode found')
    } catch (error) {
      // 确保在出错时移除样式
      document.querySelector('body')?.classList.remove('scanner-active')
      console.error('扫码失败:', error)

      const errorMsg = (error as any).message || '扫码失败'
      if (errorMsg.includes('permission') || errorMsg.includes('Permission')) {
        MessagePlugin.error('相机权限被拒绝，请在设置中开启')
      } else {
        MessagePlugin.error('扫码失败')
      }

      throw error
    }
  }

  return {
    scan
  }
}
