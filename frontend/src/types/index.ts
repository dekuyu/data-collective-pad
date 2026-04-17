/**
 * 设备信息接口
 */
export interface Device {
  id: number
  name: string // 设备名称
  code: string // 设备编码
  lineId: string // 所属产线 ID
  lineName: string // 所属产线名称
}

/**
 * 用户信息接口
 */
export interface User {
  id: string
  username: string // 用户名
  name: string // 显示名称
}

/**
 * API 统一响应格式
 */
export interface ApiResponse<T = any> {
  code: number // 响应码，0 表示成功
  message: string // 响应消息
  data: T // 响应数据
}

/**
 * 点检项接口
 */
export interface InspectionItem {
  id: number | string
  item_code?: string // 后端返回的检查项编码，用于获取输入配置
  item_type?: string // 后端返回的检查项类型
  standard_value?: string // 后端返回的标准值
  name: string // 检查项名称
  category: string // 检查项类别
  type: 'text' | 'number' | 'select' | 'photo' // 输入类型
  inspectionType: 'text' | 'number' | 'select' | 'photo' // 检查类型
  required: boolean // 是否必填
  options?: string[] // 选项（仅 select 类型）
  unit?: string // 单位
  standardValue?: string // 标准值
  upperLimit?: number // 上限
  lowerLimit?: number // 下限
}

/**
 * 点检模板接口
 */
export interface InspectionTemplate {
  id: string
  deviceId: string
  version: string // 版本号
  items: InspectionItem[] // 检查项列表
  updatedAt: string // 更新时间
}

/**
 * 点检记录接口
 */
export interface InspectionRecord {
  id?: number
  deviceId: number // 设备 ID
  itemId: number // 检查项 ID
  date: string // 日期（YYYY-MM-DD）
  value: string // 检查值
  status: 'pass' | 'fail' // 检查结果状态
  isSynced: number // 是否已同步（0: 未同步, 1: 已同步）
  localPhotoPath?: string // 本地照片路径
  createdAt?: string // 创建时间
  updatedAt?: string // 更新时间
}

export * from './record'

/**
 * 新的检测数据接口 - 根据后端返回结构定义
 */
export interface InspectionData {
  Info: {
    imgs: string[] // 缩略图列表
    data: InspectionItemData[] // 检测项数据列表
  }
}

/**
 * 检测项数据接口
 */
export interface InspectionItemData {
  standardId: number // 标准 ID
  no: string // 编号
  standardName: string // 检测项名称
  spec: string // 规格值
  specUp: string // 规格上限
  specDown: string // 规格下限
  validDown: string // 有效下限
  validUp: string // 有效上限
  specTarget: string // 目标规格
  devTypeId: number // 设备类型 ID
  devTypeName: string // 检查仪器名称
  devSn: string // 检查仪器编号
  dataNum: number // 检查频次（试料数量）
  testTime: string // 检查时间
  testerName: string // 检查人姓名
  testId: number // 测试 ID
  result: number // 结果（0: 未完成, 1: 完成）
  dataType: number // 数据类型
  data: TestDatum[] // 测定值数组
  dataImgs: string[] // 数据图片
  isFinished: boolean // 是否完成
  isRevised: boolean // 是否修订
  change: number // 变更
  changeName: string // 变更名称
  model: string // 型号
  method: string // 检查方法
}

/**
 * 测定值接口
 */
export interface TestDatum {
  dataId: number // 数据 ID
  name: string // 名称
  number: string // 测定值
  okng: number // OK/NG 状态（0: OK, 1: NG）
}
