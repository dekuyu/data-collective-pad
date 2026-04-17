import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig(({ mode }) => ({
  base: './',  // 使用相对路径，支持本地文件打开
  plugins: [vue()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },
  server: {
    port: 5173,
    // 使用代理解决跨域问题
    proxy: {
      '/api': {
        target: 'http://192.168.0.137:8242',
        changeOrigin: true,
        rewrite: (path) => path,
        secure: false,
        // 配置代理日志
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq, req) => {
            console.log('[Proxy] 发送请求:', req.method, req.url, '-> http://192.168.0.204:8246' + req.url)
          })
          proxy.on('proxyRes', (proxyRes, req) => {
            console.log('[Proxy] 收到响应:', req.url, '状态码:', proxyRes.statusCode)
          })
          proxy.on('error', (err) => {
            console.error('[Proxy] 代理错误:', err.message)
          })
        }
      }
    }
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          tdesign: ['tdesign-vue-next'],
          tabulator: ['tabulator-tables']
        },
        // 确保资源引用正确
        entryFileNames: 'assets/[name]-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]'
      }
    },
    target: 'esnext',
    minify: 'esbuild',
    cssMinify: true,
    chunkSizeWarningLimit: 2000,
    // 预加载主要入口
    modulePreloadPolyfill: true
  },
  // 优化资源加载
  optimizeDeps: {
    include: ['tdesign-vue-next', 'vue', 'pinia', 'vue-router', 'axios']
  }
}))
