# 工业点检系统 - 前端

## 技术栈

- Vue 3 (Composition API + TypeScript)
- Capacitor (跨平台容器)
- TDesign Vue Next (UI组件库)
- Tabulator (表格组件)
- capacitor-sqlite (本地数据库)

## 项目结构

```
frontend/
├── src/
│   ├── api/         # API接口
│   ├── components/  # 公共组件
│   ├── views/       # 页面视图
│   ├── stores/      # 状态管理
│   ├── services/    # 服务层
│   ├── utils/       # 工具函数
│   ├── types/       # TypeScript类型
│   ├── composables/ # 组合式函数
│   ├── router/      # 路由配置
│   ├── App.vue      # 根组件
│   └── main.ts      # 入口文件
├── capacitor.config.ts  # Capacitor配置
├── vite.config.ts      # Vite配置
└── package.json        # 依赖配置
```

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 开发模式

```bash
npm run dev
```

### 3. 构建

```bash
npm run build
```

### 4. Android平台

```bash
npm run android
```

## 功能模块

### 1. 登录模块
- TDesign表单验证
- Token认证

### 2. 设备选择
- 设备列表展示
- 搜索功能
- 二维码扫码

### 3. 点检录入
- Tabulator表格
- 数据校验
- 快捷输入（OK/NG/跳过）
- SQLite本地存储
- 离线支持

### 4. 报表导出
- Excel文件下载
- 保存到本地

## 核心技术点

### SQLite离线存储

```typescript
// 初始化数据库
await DatabaseService.init()

// 保存记录
await DatabaseService.saveRecord(record)

// 获取未同步记录
const records = await DatabaseService.getUnsyncedRecords()
```

### 扫码功能

```typescript
const { scan } = useScanner()
const code = await scan()
```

### 拍照功能

```typescript
const { takePhoto } = useCamera()
const photo = await takePhoto()
```

### Excel下载

```typescript
const options = downloadInspectionReport(deviceId, yearMonth)
await downloadExcel(options)
```
