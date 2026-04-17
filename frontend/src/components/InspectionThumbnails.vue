<template>
  <div v-if="images.length > 0" class="thumbnails-section">
    <div class="section-title">
      <h3>
        <t-icon name="image" size="20px" />
        略图
      </h3>
      <t-button theme="default" variant="text" size="medium" @click="$emit('open', 0)" class="view-all-btn">
        查看全部 ({{ images.length }})
        <template #suffix>
          <t-icon name="chevron-right" size="16px" />
        </template>
      </t-button>
    </div>
    <div class="thumbnails-grid">
      <div
        v-for="(img, idx) in displayImages"
        :key="idx"
        class="thumbnail-item"
        @click="$emit('open', idx)"
      >
        <img v-if="img.blobUrl" :src="img.blobUrl" :alt="`略图 ${idx + 1}`" />
        <div v-else class="thumbnail-loading">
          <t-loading size="small" />
        </div>
        <div class="thumbnail-overlay">
          <t-icon name="zoom-in" size="24px" />
        </div>
        <div class="thumbnail-badge" v-if="idx === 0">封面</div>
      </div>
      <div v-if="images.length > 6" class="thumbnail-item more" @click="$emit('open', 6)">
        <div class="more-content">
          <t-icon name="app" size="28px" />
          <span>+{{ images.length - 6 }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onUnmounted, computed } from 'vue'
import request from '@/utils/request'

const props = defineProps<{
  images: string[]
}>()

defineEmits<{
  open: [index: number]
}>()

interface DisplayImage {
  originalUrl: string
  blobUrl: string | null
}

const displayImages = ref<DisplayImage[]>([])
const loadedUrls = new Map<string, string>()

// 只显示前6张
const visibleImages = computed(() => props.images.slice(0, 6))

// 获取图片 blob URL
const loadImage = async (url: string): Promise<string> => {
  // 已经加载过
  if (loadedUrls.has(url)) {
    return loadedUrls.get(url)!
  }

  try {
    // 使用 axios 实例发送请求（带认证 header）
    const response = await request.get(url, {
      responseType: 'blob'
    })
    
    // 创建 blob URL
    const blobUrl = URL.createObjectURL(response as Blob)
    loadedUrls.set(url, blobUrl)
    return blobUrl
  } catch (error) {
    console.error('Failed to load image:', url, error)
    return ''
  }
}

// 监听图片列表变化
watch(
  () => props.images,
  async (newImages) => {
    // 清理旧的 blob URLs
    displayImages.value.forEach(img => {
      if (img.blobUrl && img.blobUrl.startsWith('blob:')) {
        URL.revokeObjectURL(img.blobUrl)
      }
    })
    
    // 初始化显示列表
    displayImages.value = newImages.slice(0, 6).map(url => ({
      originalUrl: url,
      blobUrl: loadedUrls.get(url) || null
    }))
    
    // 加载图片
    for (let i = 0; i < displayImages.value.length; i++) {
      const img = displayImages.value[i]
      if (!img.blobUrl) {
        const blobUrl = await loadImage(img.originalUrl)
        if (blobUrl) {
          displayImages.value[i] = { ...img, blobUrl }
        }
      }
    }
  },
  { immediate: true }
)

// 组件销毁时清理 blob URLs
onUnmounted(() => {
  loadedUrls.forEach((blobUrl) => {
    if (blobUrl.startsWith('blob:')) {
      URL.revokeObjectURL(blobUrl)
    }
  })
  loadedUrls.clear()
})
</script>

<style scoped>
.thumbnails-section {
  padding: 20px 24px;
  border-bottom: 1px solid #e2e8f0;
  background: #ffffff;
  border-radius: 16px;
  margin-bottom: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.section-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.section-title h3 {
  margin: 0;
  font-size: 17px;
  font-weight: 600;
  color: #1a202c;
  display: flex;
  align-items: center;
  gap: 8px;
}

.section-title .t-icon {
  color: #1a365d;
}

.view-all-btn {
  color: #1a365d !important;
  font-size: 14px !important;
  height: 40px !important;
  padding: 0 16px !important;
  border-radius: 8px !important;
  transition: all 0.2s ease !important;
}

.view-all-btn:hover {
  background: rgba(26, 54, 93, 0.08) !important;
}

.thumbnails-grid {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
}

.thumbnail-item {
  width: 88px;
  height: 88px;
  border-radius: 12px;
  overflow: hidden;
  position: relative;
  cursor: pointer;
  border: 2px solid #e2e8f0;
  transition: all 0.25s ease;
  background: #f7fafc;
}

.thumbnail-item:hover {
  border-color: #1a365d;
  transform: translateY(-3px);
  box-shadow: 0 6px 20px rgba(26, 54, 93, 0.15);
}

.thumbnail-item:active {
  transform: translateY(-1px);
}

.thumbnail-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.thumbnail-loading {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f7fafc;
}

.thumbnail-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(26, 54, 93, 0.5);
  opacity: 0;
  transition: opacity 0.2s;
  color: #ffffff;
}

.thumbnail-item:hover .thumbnail-overlay {
  opacity: 1;
}

.thumbnail-badge {
  position: absolute;
  bottom: 6px;
  left: 50%;
  transform: translateX(-50%);
  background: linear-gradient(135deg, #1a365d 0%, #2c5282 100%);
  color: #ffffff;
  font-size: 11px;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 10px;
  box-shadow: 0 2px 8px rgba(26, 54, 93, 0.3);
}

.thumbnail-item.more {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f7fafc;
  border: 2px dashed #cbd5e0;
  color: #718096;
}

.thumbnail-item.more:hover {
  border-color: #1a365d;
  background: rgba(26, 54, 93, 0.05);
}

.more-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.more-content span {
  font-size: 16px;
  font-weight: 600;
}

/* ========== 平板端响应式 ========== */

@media screen and (max-width: 900px) and (orientation: portrait) {
  .thumbnails-section {
    padding: 16px 20px;
    border-radius: 12px;
  }

  .section-title h3 {
    font-size: 16px;
  }

  .thumbnails-grid {
    gap: 12px;
  }

  .thumbnail-item {
    width: 76px;
    height: 76px;
    border-radius: 10px;
  }
}

@media screen and (max-width: 600px) {
  .thumbnails-section {
    padding: 14px 16px;
  }

  .section-title {
    margin-bottom: 12px;
  }

  .thumbnails-grid {
    gap: 10px;
  }

  .thumbnail-item {
    width: 68px;
    height: 68px;
    border-radius: 8px;
  }

  .thumbnail-badge {
    font-size: 10px;
    padding: 2px 8px;
  }
}

@media screen and (max-height: 600px) and (orientation: landscape) {
  .thumbnails-section {
    padding: 12px 20px;
  }

  .section-title {
    margin-bottom: 10px;
  }

  .thumbnails-grid {
    gap: 10px;
  }

  .thumbnail-item {
    width: 64px;
    height: 64px;
  }
}
</style>
