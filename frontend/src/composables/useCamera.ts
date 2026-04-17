import { Camera, CameraResultType } from '@capacitor/camera'
import { MessagePlugin } from 'tdesign-vue-next'

/**
 * 相机功能 composable
 * 封装拍照功能
 */
export function useCamera() {
  /**
   * 拍照并返回 Base64 格式的图片数据
   * @returns 图片的 Base64 编码字符串
   */
  const takePhoto = async (): Promise<string> => {
    try {
      const image = await Camera.getPhoto({
        quality: 90, // 图片质量 0-100
        allowEditing: false, // 不允许编辑
        resultType: CameraResultType.Base64 // 返回 Base64 格式
      })
      return image.base64String || ''
    } catch (error) {
      console.error('拍照失败:', error)
      MessagePlugin.error('拍照失败')
      throw error
    }
  }

  return {
    takePhoto
  }
}
