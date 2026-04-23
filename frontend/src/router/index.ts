import { createRouter, createWebHashHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { useDeviceStore } from '@/stores/device'

// 定义路由配置
const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/home' // 根路径重定向到首页
  },
  {
    path: '/home',
    name: 'Home',
    component: () => import('@/views/HomePage.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue')
  },
  {
    path: '/inspection-new',
    name: 'InspectionNew',
    component: () => import('@/views/InspectionGridNew.vue'), // 检测录入页面（新版）
    meta: { requiresAuth: true, hideTabBar: true } // 需要登录认证，隐藏TabBar
  },
  {
    path: '/receiving-inspection',
    name: 'ReceivingInspection',
    component: () => import('@/views/ReceivingInspection.vue'), // 受入检查页面
    meta: { requiresAuth: true }
  },
  {
    path: '/shipping-inspection',
    name: 'ShippingInspection',
    component: () => import('@/views/ShippingInspection.vue'), // 出货检查页面
    meta: { requiresAuth: true }
  },
  {
    path: '/process-inspection',
    name: 'ProcessInspection',
    component: () => import('@/views/ProcessInspection.vue'), // 工程检查页面
    meta: { requiresAuth: true }
  }
]

// 创建路由实例
const router = createRouter({
  history: createWebHashHistory(), // 使用 Hash 模式，支持本地文件直接打开
  routes
})

// 全局路由守卫：验证登录状态
router.beforeEach((to, _from, next) => {
  const deviceStore = useDeviceStore()
  const hasToken = !!localStorage.getItem('token')
  if (deviceStore.isLoggedIn !== hasToken) {
    deviceStore.setLoggedIn(hasToken)
  }

  // 如果目标路由需要认证但用户未登录，重定向到登录页
  if (to.meta.requiresAuth && !hasToken) {
    next('/login')
  }
  // 如果用户已登录但访问登录页，重定向到受入检查页
  else if (to.path === '/login' && hasToken) {
    next('/receiving-inspection')
  }
  // 其他情况正常导航
  else {
    next()
  }
})

export default router
