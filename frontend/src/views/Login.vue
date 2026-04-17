<template>
  <div class="login-container">
    <!-- 装饰性背景元素 -->
    <div class="bg-decoration">
      <div class="bg-shape shape-1"></div>
      <div class="bg-shape shape-2"></div>
      <div class="bg-shape shape-3"></div>
    </div>

    <div class="login-card">
      <!-- Logo 区域 -->
      <div class="login-header">
        <div class="logo-wrapper">
          <div class="logo-icon">
            <t-icon name="chart-bar" size="40px" />
          </div>
          <div class="logo-text">
            <h1 class="title">数据采集与SPC分析系统</h1>
            <p class="subtitle">工业质检数据管理平台</p>
          </div>
        </div>
      </div>

      <!-- 登录表单 -->
      <t-form
        ref="formRef"
        :data="formData"
        :rules="rules"
        @submit="handleSubmit"
        class="login-form"
      >
        <t-form-item name="username" label="用户名" class="form-item">
          <t-input
            v-model="formData.username"
            placeholder="请输入用户名"
            size="large"
            clearable
            class="login-input"
          >
            <template #prefix-icon>
              <t-icon name="user" />
            </template>
          </t-input>
        </t-form-item>

        <t-form-item name="password" label="密码" class="form-item">
          <t-input
            v-model="formData.password"
            type="password"
            placeholder="请输入密码"
            size="large"
            clearable
            class="login-input"
            @enter-key-down="handleSubmit"
          >
            <template #prefix-icon>
              <t-icon name="lock-on" />
            </template>
          </t-input>
        </t-form-item>

        <t-form-item class="submit-item">
          <t-button
            theme="primary"
            type="submit"
            size="large"
            block
            :loading="loading"
            class="login-btn"
          >
            <template #icon>
              <t-icon name="login" />
            </template>
            登录系统
          </t-button>
        </t-form-item>
      </t-form>

      <!-- 服务器设置入口 -->
      <div class="settings-area">
        <t-button 
          theme="default" 
          variant="text" 
          @click="openServerSettings"
          class="settings-btn"
        >
          <template #icon>
            <t-icon name="setting" />
          </template>
          服务器设置
        </t-button>
      </div>
    </div>

    <!-- 服务器设置弹窗 -->
    <t-dialog
      v-model:visible="settingsVisible"
      header="服务器设置"
      width="600px"
      :confirm-btn="null"
      :cancel-btn="null"
      class="settings-dialog"
    >
      <t-form :data="settingsData" label-width="120px" class="settings-form">
        <t-form-item label="服务器地址">
          <t-input
            v-model="settingsData.serverUrl"
            placeholder="例如: http://192.168.1.100:8080"
            clearable
            size="large"
          />
        </t-form-item>
        <t-form-item label="MQTT 地址">
          <t-input
            v-model="settingsData.mqttUrl"
            placeholder="例如: ws://192.168.1.100:1882"
            clearable
            size="large"
          />
        </t-form-item>
        <t-form-item label="说明">
          <div class="settings-tip">
            <p><t-icon name="info-circle" /> 请输入后端服务器的完整地址（包含协议和端口）</p>
            <p>• 本地开发: http://localhost:8080</p>
            <p>• 局域网访问: http://192.168.x.x:8080</p>
          </div>
        </t-form-item>
      </t-form>
      <template #footer>
        <div class="dialog-footer">
          <t-button variant="outline" size="large" @click="settingsVisible = false"
            >取消</t-button
          >
          <t-button theme="primary" size="large" @click="saveServerSettings">
            <template #icon>
              <t-icon name="save" />
            </template>
            确定
          </t-button>
        </div>
      </template>
    </t-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from "vue";
import { useRouter } from "vue-router";
import { MessagePlugin } from "tdesign-vue-next";
import type { FormInstanceFunctions, FormRule } from "tdesign-vue-next";
import { login } from "@/api";
import { useDeviceStore } from "@/stores/device";
import { storageService } from "@/utils/storage";

const router = useRouter();
const deviceStore = useDeviceStore();

const formRef = ref<FormInstanceFunctions>();
const loading = ref(false);

// 登录表单数据
const formData = reactive({
  username: "",
  password: "",
});

// 表单验证规则
const rules: Record<string, FormRule[]> = {
  username: [{ required: true, message: "请输入用户名" }],
  password: [{ required: true, message: "请输入密码", type: "error" }],
};

// 服务器设置相关
const settingsVisible = ref(false);
const settingsData = reactive({
  serverUrl: "",
  mqttUrl: "",
});

/**
 * 加载保存的服务器地址
 */
const loadServerSettings = async () => {
  const savedUrl = await storageService.getServerUrl();

  if (savedUrl && savedUrl.trim()) {
    settingsData.serverUrl = savedUrl.trim();
    console.log("加载到的服务器地址:", settingsData.serverUrl);
  } else {
    settingsData.serverUrl = "http://192.168.0.247:8300";
  }

  // 同时更新 request.ts 会读取的 localStorage
  localStorage.setItem("serverUrl", settingsData.serverUrl);

  const savedMqttUrl = localStorage.getItem("mqttURL");
  if (savedMqttUrl && savedMqttUrl.trim()) {
    settingsData.mqttUrl = savedMqttUrl.trim();
  } else {
    settingsData.mqttUrl = "ws://172.16.58.1:1901";
  }
};

/**
 * 打开服务器设置对话框
 */
const openServerSettings = () => {
  loadServerSettings();
  settingsVisible.value = true;
};

/**
 * 保存服务器设置
 */
const saveServerSettings = async () => {
  if (!settingsData.serverUrl.trim()) {
    MessagePlugin.warning("请输入服务器地址");
    return;
  }

  const urlToSave = settingsData.serverUrl.trim();
  const mqttUrlToSave = settingsData.mqttUrl.trim();

  // 使用 Capacitor Preferences 保存
  await storageService.setServerUrl(urlToSave);

  // 同时也保存到 localStorage，让 request.ts 能读取
  localStorage.setItem("serverUrl", urlToSave);
  if (mqttUrlToSave) {
    localStorage.setItem("mqttURL", mqttUrlToSave);
  } else {
    localStorage.removeItem("mqttURL");
  }

  MessagePlugin.success("服务器设置已保存");
  settingsVisible.value = false;
};

// 组件挂载时加载服务器设置
onMounted(() => {
  loadServerSettings();
});

/**
 * 提交登录表单
 */
const handleSubmit = async () => {
  const valid = await formRef.value?.validate();
  if (valid !== true) return;

  // 在登录前检查服务器设置
  const serverUrl = await storageService.getServerUrl();

  if (!serverUrl || !serverUrl.trim()) {
    MessagePlugin.warning("请先设置服务器地址");
    openServerSettings();
    return;
  }

  loading.value = true;

  try {
    const result = await login(formData);

    await storageService.setToken(result.token);
    localStorage.setItem("token", result.token);
    deviceStore.setUser(result.user);
    deviceStore.setLoggedIn(true);

    MessagePlugin.success("登录成功");
    router.push("/receiving-inspection");
  } catch (error) {
    console.error("登录失败:", error);
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
/* ========== 登录容器 ========== */
.login-container {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f0f4f8;
  position: relative;
  overflow: hidden;
}

/* ========== 装饰性背景 ========== */
.bg-decoration {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}

.bg-shape {
  position: absolute;
  border-radius: 50%;
  opacity: 0.08;
}

.shape-1 {
  width: 600px;
  height: 600px;
  background: #1a365d;
  top: -200px;
  right: -100px;
}

.shape-2 {
  width: 400px;
  height: 400px;
  background: #2c5282;
  bottom: -100px;
  left: -100px;
}

.shape-3 {
  width: 300px;
  height: 300px;
  background: #3182ce;
  bottom: 20%;
  right: 10%;
}

/* ========== 登录卡片 ========== */
.login-card {
  width: 440px;
  max-width: 90%;
  background: #ffffff;
  border-radius: 20px;
  box-shadow: 0 12px 48px rgba(26, 54, 93, 0.12);
  padding: 48px 40px;
  position: relative;
  z-index: 1;
}

/* ========== 头部区域 ========== */
.login-header {
  margin-bottom: 40px;
}

.logo-wrapper {
  display: flex;
  align-items: center;
  gap: 16px;
}

.logo-icon {
  width: 64px;
  height: 64px;
  background: linear-gradient(135deg, #1a365d 0%, #2c5282 100%);
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  box-shadow: 0 4px 16px rgba(26, 54, 93, 0.25);
}

.logo-text {
  flex: 1;
}

.title {
  font-size: 20px;
  font-weight: 700;
  color: #1a202c;
  margin: 0 0 4px 0;
  line-height: 1.3;
}

.subtitle {
  font-size: 13px;
  color: #718096;
  margin: 0;
}

/* ========== 表单样式 ========== */
.login-form {
  margin-bottom: 16px;
}

.form-item {
  margin-bottom: 24px;
}

/* 输入框样式 */
.login-input {
  height: 56px !important;
  font-size: 16px !important;
  border-radius: 12px !important;
  border: 2px solid #e2e8f0 !important;
  transition: all 0.25s ease !important;
}

.login-input:hover {
  border-color: #cbd5e0 !important;
}

.login-input:focus-within {
  border-color: #1a365d !important;
  box-shadow: 0 0 0 3px rgba(26, 54, 93, 0.1) !important;
}

.login-input :deep(.t-input__inner) {
  height: 52px !important;
  font-size: 16px !important;
}

/* 提交按钮 */
.login-btn {
  height: 56px !important;
  font-size: 17px !important;
  font-weight: 600 !important;
  border-radius: 12px !important;
  background: linear-gradient(135deg, #1a365d 0%, #2c5282 100%) !important;
  border: none !important;
  box-shadow: 0 4px 16px rgba(26, 54, 93, 0.3) !important;
  transition: all 0.25s ease !important;
}

.login-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 24px rgba(26, 54, 93, 0.4) !important;
}

.login-btn:active {
  transform: translateY(0);
}

/* ========== 设置区域 ========== */
.settings-area {
  margin-top: 24px;
  text-align: center;
}

.settings-btn {
  color: #718096 !important;
  font-size: 14px !important;
  height: 44px !important;
  border-radius: 8px !important;
  transition: all 0.2s ease !important;
}

.settings-btn:hover {
  color: #1a365d !important;
  background: #f7fafc !important;
}

.settings-tip {
  font-size: 13px;
  color: #718096;
  line-height: 1.8;
  padding: 16px;
  background: #f7fafc;
  border-radius: 10px;
}

.settings-tip p {
  margin: 4px 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding-top: 16px;
}

/* ========== 响应式适配 ========== */

/* 平板竖屏 */
@media screen and (max-width: 600px) and (orientation: portrait) {
  .login-card {
    width: 100%;
    max-width: 100%;
    height: 100%;
    border-radius: 0;
    padding: 32px 24px;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }

  .login-header {
    margin-bottom: 32px;
  }

  .logo-icon {
    width: 56px;
    height: 56px;
  }

  .title {
    font-size: 18px;
  }

  .form-item {
    margin-bottom: 20px;
  }

  .login-input {
    height: 52px !important;
  }

  .login-btn {
    height: 52px !important;
  }
}

/* 平板横屏 */
@media screen and (max-height: 600px) and (orientation: landscape) {
  .login-card {
    width: 380px;
    padding: 32px 28px;
  }

  .login-header {
    margin-bottom: 24px;
  }

  .logo-icon {
    width: 48px;
    height: 48px;
  }

  .title {
    font-size: 18px;
  }

  .subtitle {
    display: none;
  }

  .form-item {
    margin-bottom: 16px;
  }
}

/* 大屏幕 */
@media screen and (min-width: 1200px) {
  .login-card {
    width: 480px;
    padding: 56px 48px;
  }
}
</style>
