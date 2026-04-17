import axios from 'axios'
import { Filesystem, Directory } from '@capacitor/filesystem'
import { MessagePlugin } from 'tdesign-vue-next'

export interface DownloadExcelOptions {
  url: string
  params?: Record<string, any>
  filename: string
}

export async function downloadExcel(options: DownloadExcelOptions): Promise<string> {
  try {
    const { url, params = {}, filename } = options

    const response = await axios({
      method: 'GET',
      url,
      params,
      responseType: 'arraybuffer'
    })

    const base64Data = arrayBufferToBase64(response.data)

    const result = await Filesystem.writeFile({
      path: `Download/${filename}`,
      data: base64Data,
      directory: Directory.External,
      recursive: true
    })

    MessagePlugin.success(`文件已下载至: ${result.uri}`)

    return result.uri
  } catch (error) {
    console.error('下载失败:', error)
    MessagePlugin.error('文件下载失败，请重试')
    throw error
  }
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  let binary = ''
  const bytes = new Uint8Array(buffer)
  const len = bytes.byteLength
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary)
}
