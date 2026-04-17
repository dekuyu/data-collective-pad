import { createApp } from 'vue'
import { createPinia } from 'pinia'
import TDesign from 'tdesign-vue-next'
import 'tdesign-vue-next/es/style/index.css'
import './styles/tablet-vars.css'
import App from './App.vue'
import router from './router'

// 创建 Vue 应用实例
const app = createApp(App)

// 安装 Pinia 状态管理
app.use(createPinia())
// 安装 Vue Router 路由管理
app.use(router)
// 安装 TDesign UI 组件库
app.use(TDesign)

// 挂载应用到 DOM
app.mount('#app')
