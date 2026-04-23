<template>
  <div class="inspection-container">
    <t-layout class="full-height">
      <!-- 侧边栏 -->
      <t-aside class="sidebar" :class="{ collapsed: sidebarCollapsed }">
        <div class="logo">
          <div class="logo-brand" v-if="!sidebarCollapsed">
            <div class="logo-icon-small">
              <t-icon name="chart-bar" size="20px" />
            </div>
            <h2>检测录入</h2>
          </div>
          <t-button
            :theme="sidebarCollapsed ? 'primary' : 'default'"
            variant="text"
            size="large"
            @click="toggleSidebar"
            class="sidebar-toggle"
          >
            <template #icon>
              <t-icon :name="sidebarCollapsed ? 'menu-unfold' : 'menu-fold'" />
            </template>
          </t-button>
        </div>
        <t-menu v-model="activeMenu" class="menu" :collapsed="sidebarCollapsed">
          <t-menu-item value="inspection">
            <template #icon>
              <t-icon name="check-circle" />
            </template>
            <span v-if="!sidebarCollapsed">检测录入</span>
          </t-menu-item>
          <t-menu-item value="history" @click="handleBack">
            <template #icon>
              <t-icon name="list" />
            </template>
            <span v-if="!sidebarCollapsed">返回列表</span>
          </t-menu-item>
        </t-menu>

        <!-- 收起时的快捷操作 -->
        <div v-if="sidebarCollapsed" class="collapsed-actions">
          <t-button
            theme="primary"
            variant="text"
            size="large"
            @click="handleBack"
            class="action-btn"
          >
            <template #icon>
              <t-icon name="arrow-left" />
            </template>
          </t-button>
        </div>
      </t-aside>

      <!-- 主内容区 -->
      <t-content class="content">
        <InspectionEntryHeader
          :page-title="pageTitle"
          :task-info="taskInfo"
          :device-code="currentDevice?.code"
          :submitting="submitting"
          @submit="handleSubmit"
        />

        <InspectionThumbnails
          :images="inspectionImages"
          @open="openImageViewer"
        />

        <!-- 表格区域 -->
        <div class="table-wrapper">
          <div class="table-header">
            <h3 class="table-title">
              <t-icon name="table" size="20px" />
              检测数据
            </h3>
            <div class="table-stats" v-if="inspectionData.length > 0">
              <span class="stat-item">
                <span class="stat-label">总计</span>
                <span class="stat-value">{{ inspectionData.length }}</span>
              </span>
              <span class="stat-item stat-ok">
                <span class="stat-label">合格</span>
                <span class="stat-value">{{ okCount }}</span>
              </span>
              <span class="stat-item stat-ng">
                <span class="stat-label">不合格</span>
                <span class="stat-value">{{ ngCount }}</span>
              </span>
            </div>
          </div>

          <div class="table-scroll">
            <table class="inspection-table">
              <thead>
                <tr>
                  <th style="width: 60px">No.</th>
                  <th style="width: 140px">检测项</th>
                  <th style="width: 90px">规格值</th>
                  <th style="width: 90px">检查方法</th>
                  <th style="width: 100px">检查仪器</th>
                  <th style="width: 70px">检查频次</th>
                  <th style="width: 70px">判定</th>
                  <th v-for="n in maxDataNum" :key="n" style="width: 100px">
                    试料{{ n }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(item, idx) in inspectionData"
                  :key="item.standardId"
                  :class="{
                    'row-ok': isItemOK(item),
                    'row-ng': isItemNG(item),
                  }"
                >
                  <td class="cell-no">{{ item.no }}</td>
                  <td class="cell-name">{{ item.standardName }}</td>
                  <td class="cell-spec">{{ item.spec }}</td>
                  <td class="cell-method">{{ item.method }}</td>
                  <td class="cell-device-name">{{ item.devTypeName }}</td>
                  <td class="cell-data-num">{{ item.dataNum }}</td>
                  <td class="cell-judgment">
                    <t-tag
                      v-if="getItemJudgment(item) === 'OK'"
                      theme="success"
                      variant="light"
                      size="medium"
                      >OK</t-tag
                    >
                    <t-tag
                      v-else-if="getItemJudgment(item) === 'NG'"
                      theme="danger"
                      variant="light"
                      size="medium"
                      >NG</t-tag
                    >
                    <span v-else class="pending-dash">-</span>
                  </td>
                  <td
                    v-for="n in item.dataNum"
                    :key="`data-${idx}-${n}`"
                    class="cell-input"
                    :class="{
                      'is-readonly': isCellReadOnly(item, n),
                      'is-filled': getTestDataValue(item, n),
                    }"
                    @click="openInputModal(item, n)"
                  >
                    <div
                      class="input-display"
                      :class="[
                        getTestDataStatus(item, n) === 'NG' ? 'is-error' : '',
                        { 'is-empty': !getTestDataValue(item, n) },
                      ]"
                    >
                      {{ getTestDataValue(item, n) || "点击录入" }}
                    </div>
                  </td>
                  <td
                    v-for="n in maxDataNum - item.dataNum"
                    :key="`empty-${idx}-${n}`"
                    class="cell-empty"
                  ></td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- 空状态 -->
          <div
            v-if="!loading && inspectionData.length === 0"
            class="empty-state"
          >
            <div class="empty-icon">
              <t-icon name="clipboard" size="64px" />
            </div>
            <p class="empty-text">暂无检测数据</p>
            <p class="empty-hint">请在任务列表中选择检查任务</p>
          </div>

          <!-- 加载状态 -->
          <div v-if="loading" class="loading-state">
            <t-loading size="large" text="加载检测数据中..." />
          </div>
        </div>
      </t-content>
    </t-layout>

    <!-- 图片查看器 -->
    <ImageViewer
      v-model:visible="imageViewerVisible"
      :images="inspectionImages"
      :initial-index="imageViewerIndex"
    />

    <!-- 录入模态框 -->
    <t-dialog
      v-model:visible="inputModalVisible"
      :header="inputModalTitle"
      width="720px"
      :close-on-overlay-click="false"
      :footer="false"
      @close="closeInputModal"
      class="large-input-dialog"
    >
      <div v-if="currentInputItem" class="input-modal-content">
        <!-- 规格信息卡片 -->
        <div class="spec-info-card">
          <div class="spec-row">
            <div class="spec-item">
              <span class="spec-label">规格值</span>
              <span class="spec-value">{{ currentInputItem.spec }}</span>
            </div>
            <div class="spec-item" v-if="isNumericType(currentInputItem)">
              <span class="spec-label">规格范围</span>
              <span class="spec-value range"
                >{{ currentInputItem.specDown }} ~
                {{ currentInputItem.specUp }}</span
              >
            </div>
          </div>
        </div>

        <!-- 设备选择区域 -->
        <div class="device-select-area">
          <div class="select-header">
            <span class="required-star">*</span>
            <span class="select-label">检查设备</span>
          </div>
          <t-cascader
            v-model="selectedMeasuringDevice"
            :options="measuringDeviceCascaderOptions"
            placeholder="请选择检查仪器"
            value-mode="onlyLeaf"
            value-type="single"
            :loading="measuringDeviceLoading"
            class="device-select"
            size="large"
          />
          <div v-if="!selectedMeasuringDevice" class="device-warning">
            <t-icon name="warning" size="16px" />
            请先选择检查设备
          </div>
        </div>

        <!-- 输入模式切换 -->
        <div class="input-area" v-if="isNumericType(currentInputItem)">
          <div class="input-mode-switch">
            <t-radio-group
              v-model="inputMode"
              variant="default-filled"
              @change="handleInputModeChange"
            >
              <t-radio-button value="manual">
                <t-icon name="edit" size="18px" />
                手动录入
              </t-radio-button>
              <t-radio-button value="auto">
                <t-icon name="wifi" size="18px" />
                自动录入
              </t-radio-button>
            </t-radio-group>
          </div>

          <!-- 手动输入区域 -->
          <div v-if="inputMode === 'manual'" class="manual-input">
            <div class="keyboard-input-area">
              <input
                ref="keyboardInputRef"
                type="text"
                class="hidden-input"
                v-model="keyboardInputValue"
                readonly
                @focus="handleInputFocus"
                @blur="handleInputBlur"
              />
              <div class="display-layer" @click="handleDisplayLayerClick">
                <div
                  class="display-value"
                  :class="{ 'has-value': keyboardInputValue }"
                >
                  {{ keyboardInputValue || "点击此处输入测量值" }}
                </div>
                <t-button
                  v-if="keyboardInputValue"
                  theme="default"
                  variant="text"
                  size="large"
                  class="clear-btn"
                  @mousedown.prevent.stop="clearKeyboardInput"
                >
                  <template #icon>
                    <t-icon name="close-circle-filled" size="24px" />
                  </template>
                </t-button>
              </div>
            </div>
          </div>

          <!-- 自动输入区域 -->
          <div v-else class="auto-input">
            <t-alert
              v-if="!selectedMeasuringDevice"
              theme="warning"
              message="请先选择检查设备后，再查看可用自动录入设备并进行配对"
            />
            <template v-else>
              <t-alert
                v-if="autoDevices.length === 0"
                theme="info"
                message="当前检查设备暂无可用自动录入设备"
              />
              <div v-else class="auto-device-list">
                <div class="list-title">可用自动录入设备</div>
                <div
                  v-for="device in autoDevices"
                  :key="device.id"
                  class="auto-device-item"
                  :class="{
                    'is-paired': device.status === 'paired',
                    'is-pairing': device.status === 'pairing',
                    'is-timeout': device.status === 'timeout',
                  }"
                  @click="pairDevice(device)"
                >
                  <div class="device-info">
                    <div class="device-icon-wrapper">
                      <t-icon name="wifi" size="22px" />
                    </div>
                    <div class="device-text">
                      <div class="device-name">{{ device.name }}</div>
                      <div class="device-no">{{ device.no }}</div>
                    </div>
                  </div>
                  <div class="device-status">
                    <span v-if="device.status === 'unpaired'">未配对</span>
                    <span v-else-if="device.status === 'pairing'">
                      <t-loading size="small" text="配对中..." />
                    </span>
                    <span
                      v-else-if="device.status === 'paired'"
                      class="status-success"
                    >
                      <t-icon name="check-circle-filled" />
                      已配对
                    </span>
                    <span
                      v-else-if="device.status === 'timeout'"
                      class="status-error"
                    >
                      配对超时
                    </span>
                  </div>
                </div>
              </div>

              <div class="auto-reading-animation" v-if="hasPairedDevice">
                <t-loading
                  v-if="isReading"
                  text="等待量具传输数据..."
                  size="small"
                />
                <div
                  v-else
                  class="reading-result"
                  :class="{ 'is-ng': isCurrentValueNG }"
                >
                  <span class="value-text">{{
                    tempInputValue || "请使用量具测量..."
                  }}</span>
                  <t-icon
                    v-if="isCurrentValueNG"
                    name="error-circle-filled"
                    class="ng-icon"
                    size="28px"
                  />
                  <t-icon
                    v-else-if="tempInputValue"
                    name="check-circle-filled"
                    class="ok-icon"
                    size="28px"
                  />
                </div>
              </div>
            </template>
          </div>
        </div>

        <!-- 非数值类型输入（OK/NG选择） -->
        <div class="input-area" v-else>
          <div class="manual-input">
            <t-radio-group v-model="tempInputValue" size="large">
              <t-radio-button value="OK" class="ok-button">OK</t-radio-button>
              <t-radio-button value="NG" class="ng-button">NG</t-radio-button>
            </t-radio-group>
          </div>
        </div>

        <!-- 状态指示器 -->
        <div class="status-indicator" v-if="tempInputValue">
          <t-alert
            v-if="isCurrentValueNG"
            theme="error"
            message="测量值不在规格范围内，判定为 NG！"
          />
          <t-alert
            v-else
            theme="success"
            message="测量值在规格范围内，判定为 OK。"
          />
        </div>

        <!-- 操作按钮 -->
        <div class="modal-actions">
          <t-button
            theme="default"
            size="large"
            @click="closeInputModal"
            class="cancel-btn"
          >
            取消
          </t-button>
          <t-button
            theme="primary"
            size="large"
            @click="confirmInput"
            :loading="inputSubmitting"
            :disabled="isConfirmDisabled"
            :title="confirmDisabledTitle"
            class="confirm-btn"
          >
            <template #icon>
              <t-icon name="check" />
            </template>
            确定
          </t-button>
        </div>
      </div>
    </t-dialog>

    <!-- 虚拟键盘组件 -->
    <VirtualKeyboard
      v-model:visible="showVirtualKeyboard"
      v-model="keyboardInputValue"
      type="number"
      :position="keyboardPosition"
      @confirm="handleKeyboardConfirm"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch } from "vue";
import { useRouter } from "vue-router";
import { useDeviceStore } from "@/stores/device";
import { MessagePlugin } from "tdesign-vue-next";
import {
  addProLotsData,
  commitProLotsToExamine,
  getInspectionData,
  getProLotsInspectionData,
  submitInspectionData,
  updateProLotsData,
} from "@/api/inspection";
import type { InspectionData, InspectionItemData, TestDatum } from "@/types";
import ImageViewer from "@/components/ImageViewer.vue";
import request from "@/utils/request";
import InspectionEntryHeader from "@/components/InspectionEntryHeader.vue";
import InspectionThumbnails from "@/components/InspectionThumbnails.vue";
import VirtualKeyboard from "@/components/VirtualKeyboard.vue";
import mqtt from "mqtt";

const router = useRouter();
const deviceStore = useDeviceStore();

const route = useRouter().currentRoute.value;
const pageTitle = computed(() => {
  if (route.query.module === "receiving") return "受入检查录入";
  if (route.query.module === "shipping") return "出货检查录入";
  if (route.query.module === "process") return "工程检查录入";
  return "检测录入";
});

const taskInfo = ref<any>(null);
if (route.query.taskId) {
  taskInfo.value = {
    id: route.query.taskId,
    partName: "轴承A型",
    partNo: "PN-A-1001",
  };
}

const inputModalVisible = ref(false);
const inputModalTitle = ref("");
const currentInputItem = ref<InspectionItemData | null>(null);
const currentInputIndex = ref<number>(1);
const inputSubmitting = ref(false);

const selectedMeasuringDevice = ref("");

interface MeasuringDeviceItem {
  deviceId: number;
  deviceName: string;
  deviceNumber: string;
  modelNumber: string;
  mac: string;
  combinedName: string;
  connectType: number;
  receiveDataType: number;
}

interface MeasuringDeviceGroup {
  deviceType: string;
  deviceTypeName: string;
  devices: MeasuringDeviceItem[] | null;
}

interface MeasuringDeviceListRes {
  list: MeasuringDeviceGroup[];
}

const measuringDeviceLoading = ref(false);
const measuringDeviceGroups = ref<MeasuringDeviceGroup[]>([]);
const selectedMeasuringDeviceMeta = ref<
  (MeasuringDeviceItem & { deviceTypeName: string }) | null
>(null);

const requiredDeviceTypeName = computed(() =>
  String(currentInputItem.value?.devTypeName || "").trim(),
);

const filteredMeasuringDeviceGroups = computed(() => {
  const required = requiredDeviceTypeName.value;
  if (!required) return [];
  const requiredTrimmed = required.trim();
  return measuringDeviceGroups.value.filter(
    (g) => String(g.deviceTypeName || g.deviceType).trim() === requiredTrimmed,
  );
});

const measuringDeviceMetaMap = computed(() => {
  const map = new Map<
    string,
    MeasuringDeviceItem & { deviceTypeName: string }
  >();
  filteredMeasuringDeviceGroups.value.forEach((g) => {
    const devices = g.devices || [];
    devices.forEach((d) => {
      map.set(d.deviceNumber, { ...d, deviceTypeName: g.deviceTypeName });
    });
  });
  return map;
});

const measuringDeviceCascaderOptions = computed(() => {
  return filteredMeasuringDeviceGroups.value.map((g) => {
    const devices = g.devices || [];
    if (!devices.length) {
      return {
        label: g.deviceTypeName,
        value: g.deviceTypeName,
      };
    }

    return {
      label: g.deviceTypeName,
      value: g.deviceTypeName,
      children: devices.map((d) => ({
        label: d.combinedName || d.deviceName || d.deviceNumber,
        value: d.deviceNumber,
      })),
    };
  });
});

const fetchMeasuringDeviceList = async () => {
  if (measuringDeviceLoading.value) return;
  measuringDeviceLoading.value = true;
  try {
    const res = (await request.get(
      "/api/v1/service/device/device_list",
    )) as MeasuringDeviceListRes;
    measuringDeviceGroups.value = res.list || [];
  } catch (e) {
    measuringDeviceGroups.value = [];
    MessagePlugin.error("获取检查设备列表失败");
    console.error("fetchMeasuringDeviceList failed:", e);
  } finally {
    measuringDeviceLoading.value = false;
  }
};

interface AutoDevice {
  id: string;
  name: string;
  no: string;
  status: "unpaired" | "pairing" | "paired" | "timeout";
}
let pairingTimer: ReturnType<typeof setTimeout> | null = null;

const inputModeMemory = ref<Record<string, "manual" | "auto">>({});
const inputMode = ref<"manual" | "auto">("manual");

const tempInputValue = ref<any>(null);
const isReading = ref(false);

const keyboardInputValue = ref<string>("");
const showVirtualKeyboard = ref(false);
const keyboardInputRef = ref<HTMLInputElement | null>(null);
const keyboardPosition = ref<{ top?: number; left?: number; bottom?: number }>({
  bottom: 20,
});

const clearKeyboardInput = () => {
  keyboardInputValue.value = "";
};

const handleDisplayLayerClick = () => {
  keyboardInputRef.value?.focus();
};

const handleInputFocus = () => {
  if (
    currentInputItem.value &&
    isNumericType(currentInputItem.value) &&
    inputMode.value === "manual"
  ) {
    if (keyboardInputRef.value) {
      const rect = keyboardInputRef.value.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const keyboardHeight = 400;

      if (rect.bottom + keyboardHeight > viewportHeight) {
        keyboardPosition.value = {
          top: rect.top - keyboardHeight - 20,
          left: rect.left + rect.width / 2,
        };
      } else {
        keyboardPosition.value = {
          top: rect.bottom + 20,
          left: rect.left + rect.width / 2,
        };
      }
    }

    showVirtualKeyboard.value = true;
  }
};

const handleInputBlur = () => {
  setTimeout(() => {
    const activeEl = document.activeElement;
    const keyboardEl = document.querySelector(".virtual-keyboard-wrapper");
    if (keyboardEl && keyboardEl.contains(activeEl)) {
      return;
    }
    showVirtualKeyboard.value = false;
  }, 300);
};

const handleKeyboardConfirm = (value: string) => {
  if (value) {
    tempInputValue.value = Number(value);
  }
  showVirtualKeyboard.value = false;
};

const getAutoDevicesForSelectedMeasuringDevice = (): AutoDevice[] => {
  const meta = selectedMeasuringDeviceMeta.value;
  if (!meta) return [];
  if (!currentInputItem.value || !isNumericType(currentInputItem.value))
    return [];
  if (meta.connectType !== 3) return [];

  return [
    {
      id: String(meta.deviceId),
      name: meta.deviceName,
      no: meta.deviceNumber,
      status: "unpaired",
    },
  ];
};

const autoDevices = ref<AutoDevice[]>([]);
const hasPairedDevice = computed(() =>
  autoDevices.value.some((d) => d.status === "paired"),
);

const mqttClient = ref<any>(null);
const mqttConnected = ref(false);
const currentSubscribedDevId = ref<number | null>(null);
const reconnectAttempts = ref(0);
const maxReconnectAttempts = 5;

const getMqttURL = (): string => {
  const w = window as any;
  return (
    w.ipConfigUrl?.mqttURL ||
    localStorage.getItem("mqttURL") ||
    "ws://172.16.58.1:1901"
  );
};

const getRandomString = (length = 6) => {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const maxLength = chars.length;
  let str = "";
  for (let i = 0; i < length; i++) {
    str += chars.charAt(Math.floor(Math.random() * maxLength));
  }
  return str;
};

const mqttOptions = {
  clean: true,
  connectTimeout: 10000,
  clientId: getRandomString(6),
  username: "admin",
  password: "13579@$^*)",
  reconnectPeriod: 5000,
};

const mqttSubscribe = (client: any, topic: string) => {
  console.log("[MQTT] 准备订阅主题:", topic);
  if (client && mqttConnected.value) {
    client.subscribe(topic, { qos: 1 }, (err: Error | null) => {
      if (err) {
        console.error(`[MQTT] 订阅主题 [${topic}] 失败:`, err);
        MessagePlugin.error(`订阅主题失败：${err.message}`);
      } else {
        console.log(`[MQTT] ✓ 成功订阅主题 [${topic}]`);
      }
    });
  }
};

const mqttUnsubscribe = (client: any, topic: string): Promise<void> => {
  return new Promise((resolve) => {
    if (client) {
      client.unsubscribe(topic, (err: Error | null) => {
        if (err) {
          console.error(`[MQTT] 取消订阅主题 [${topic}] 失败:`, err);
        } else {
          console.log(`[MQTT] ✓ 已取消订阅主题 [${topic}]`);
        }
        resolve();
      });
    } else {
      resolve();
    }
  });
};

const handleReconnect = () => {
  if (reconnectAttempts.value < maxReconnectAttempts) {
    console.log(
      `[MQTT] 尝试重新连接 (${reconnectAttempts.value + 1}/${maxReconnectAttempts})`,
    );
    setTimeout(() => {
      if (mqttClient.value) {
        mqttClient.value.reconnect();
      }
    }, 5000);
  } else {
    console.log("[MQTT] 达到最大重连次数，停止尝试");
    MessagePlugin.warning("MQTT 连接失败，请检查网络或服务器状态");
    disconnectMqtt();
  }
};

const initMqtt = (devId?: number) => {
  const targetDevId = devId ?? currentSubscribedDevId.value;

  if (!targetDevId) {
    console.warn("[MQTT] 未指定设备 ID，无法初始化");
    return;
  }

  if (!mqttClient.value) {
    try {
      const baseClientId = getRandomString(6);
      mqttOptions.clientId = `${baseClientId}/${targetDevId}`;

      const currentMqttURL = getMqttURL();
      console.log("[MQTT] 初始化连接配置:", {
        url: currentMqttURL,
        username: mqttOptions.username,
        clientId: mqttOptions.clientId,
        reconnectPeriod: mqttOptions.reconnectPeriod,
        targetDevId,
      });

      const client = mqtt.connect(currentMqttURL, mqttOptions);
      mqttClient.value = client;

      client.on("connect", () => {
        console.log("[MQTT] ✓ Broker 连接成功");
        mqttConnected.value = true;
        reconnectAttempts.value = 0;

        const topic = `devAdapter/${targetDevId}/#`;
        mqttSubscribe(client, topic);
      });

      client.on("message", (topic: string, message: any) => {
        const payload =
          typeof message === "string" ? message : message.toString();
        console.log("[MQTT] ← 收到消息:", {
          topic,
          payload,
          parsed: JSON.parse(payload),
        });
        handleMqttMessage(topic, payload);
      });

      client.on("error", (err: Error) => {
        console.error("[MQTT] ✗ 错误:", err);
        MessagePlugin.error(`MQTT 错误：${err.message}`);
      });

      client.on("close", () => {
        console.log("[MQTT] ✗ 连接断开");
        mqttConnected.value = false;

        if (inputModalVisible.value) {
          handleReconnect();
        }
      });

      client.on("reconnect", () => {
        console.log("[MQTT] 正在重连...");
        reconnectAttempts.value += 1;
      });
    } catch (err) {
      console.error("[MQTT] 初始化失败:", err);
      MessagePlugin.error("MQTT 初始化失败");
    }
  } else if (!mqttConnected.value) {
    handleReconnect();
  } else {
    const topic = `devAdapter/${targetDevId}/#`;
    mqttSubscribe(mqttClient.value, topic);
  }
};

const handleMqttMessage = (_topic: string, payload: string) => {
  try {
    const data = JSON.parse(payload);
    console.log("[MQTT] 解析消息数据:", data);

    if (!data.devId || data.measureValue === undefined) {
      console.warn("[MQTT] 收到无效数据格式:", data);
      return;
    }

    const devId = Number(data.devId);
    if (!Number.isFinite(devId)) {
      console.warn("[MQTT] 无效的 devId:", data.devId);
      return;
    }

    if (currentSubscribedDevId.value !== devId) {
      console.log("[MQTT] 更新订阅设备 ID:", {
        from: currentSubscribedDevId.value,
        to: devId,
      });
      currentSubscribedDevId.value = devId;
    }

    const rawValue = data.measureValue ?? data.value ?? data.number;
    console.log("[MQTT] 提取测量值:", {
      rawValue,
      sourceField:
        data.measureValue !== undefined
          ? "measureValue"
          : data.value !== undefined
            ? "value"
            : data.number !== undefined
              ? "number"
              : "unknown",
    });

    if (rawValue !== undefined && rawValue !== null && rawValue !== "") {
      tempInputValue.value = isNumericType(currentInputItem.value as any)
        ? Number(rawValue)
        : String(rawValue);
      console.log("[MQTT] ✓ 更新测量值:", tempInputValue.value);
      isReading.value = false;

      const pairingDevice = autoDevices.value.find(
        (d) => d.status === "pairing",
      );
      if (pairingDevice) {
        console.log("[MQTT] ✓ 设备配对成功:", pairingDevice.name);
        pairingDevice.status = "paired";
        autoDevices.value = [pairingDevice];
        if (pairingTimer) clearTimeout(pairingTimer);
        pairingTimer = null;
        MessagePlugin.success(`${pairingDevice.name} 配对成功`);
      }
    }
  } catch (e) {
    console.error("[MQTT] 处理消息出错:", e, payload);
  }
};

const disconnectMqtt = async () => {
  if (mqttClient.value) {
    if (currentSubscribedDevId.value !== null) {
      const topic = `devAdapter/${currentSubscribedDevId.value}/#`;
      await mqttUnsubscribe(mqttClient.value, topic);
    }

    mqttClient.value.end(true, () => {
      console.log("[MQTT] ✓ 客户端已断开");
      mqttClient.value = null;
      mqttConnected.value = false;
      currentSubscribedDevId.value = null;
      reconnectAttempts.value = 0;
    });
  }
};

const resetAutoPairing = () => {
  if (pairingTimer) clearTimeout(pairingTimer);
  pairingTimer = null;
  isReading.value = false;
  autoDevices.value = getAutoDevicesForSelectedMeasuringDevice();
  currentSubscribedDevId.value = null;
};

const isConfirmDisabled = computed(() => {
  if (inputSubmitting.value) return true;
  if (!selectedMeasuringDevice.value) return true;

  if (inputMode.value === "manual" && isNumericType(currentInputItem.value!)) {
    if (
      !keyboardInputValue.value &&
      (tempInputValue.value === null || tempInputValue.value === "")
    ) {
      return true;
    }
  } else {
    if (tempInputValue.value === null || tempInputValue.value === "")
      return true;
  }

  if (
    currentInputItem.value &&
    isNumericType(currentInputItem.value) &&
    inputMode.value === "auto"
  ) {
    if (!hasPairedDevice.value) return true;
    if (isReading.value) return true;
  }
  return false;
});

const confirmDisabledTitle = computed(() => {
  if (!selectedMeasuringDevice.value) return "请先选择检查设备";
  if (
    currentInputItem.value &&
    isNumericType(currentInputItem.value) &&
    inputMode.value === "auto"
  ) {
    if (!hasPairedDevice.value) return "请先配对量具";
    if (isReading.value) return "正在读取数据";
  }
  if (inputMode.value === "manual" && isNumericType(currentInputItem.value!)) {
    if (
      !keyboardInputValue.value &&
      (tempInputValue.value === null || tempInputValue.value === "")
    ) {
      return "请先录入测量值";
    }
  } else {
    if (tempInputValue.value === null || tempInputValue.value === "")
      return "请先录入测量值";
  }
  return "";
});

const handleInputModeChange = (val: "manual" | "auto") => {
  console.log("[MQTT] 录入模式切换:", val);
  if (currentInputItem.value) {
    inputModeMemory.value[currentInputItem.value.standardId] = val;
  }

  if (val === "auto") {
    console.log("[MQTT] 切换到自动录入模式，初始化 MQTT");
    tempInputValue.value = null;
    keyboardInputValue.value = "";
    showVirtualKeyboard.value = false;
    resetAutoPairing();
    initMqtt();
  } else {
    console.log("[MQTT] 切换到手动录入模式，清理 MQTT");
    if (pairingTimer) clearTimeout(pairingTimer);
    pairingTimer = null;
    isReading.value = false;
    keyboardInputValue.value = "";
    showVirtualKeyboard.value = false;
  }
};

const pairDevice = (device: AutoDevice) => {
  if (device.status === "paired") {
    console.log("[MQTT] 设备已配对，无需重复操作:", device.name);
    return;
  }
  if (!selectedMeasuringDevice.value) {
    MessagePlugin.warning("请先选择检查设备");
    console.warn("[MQTT] 未选择检查设备，无法配对");
    return;
  }

  console.log("[MQTT] 开始配对设备:", {
    deviceId: device.id,
    deviceName: device.name,
    deviceNo: device.no,
  });

  autoDevices.value.forEach((d) => {
    if (d.id !== device.id) d.status = "unpaired";
  });

  device.status = "pairing";
  const targetDevId = Number(device.id);
  currentSubscribedDevId.value = targetDevId;
  console.log("[MQTT] 设置当前订阅设备 ID:", currentSubscribedDevId.value);

  initMqtt(targetDevId);

  if (pairingTimer) clearTimeout(pairingTimer);

  console.log("[MQTT] 启动配对超时计时器 (10 秒)");
  pairingTimer = setTimeout(() => {
    if (device.status === "pairing") {
      console.warn("[MQTT] 配对超时，设备 ID:", device.id);
      device.status = "timeout";
      currentSubscribedDevId.value = null;
      MessagePlugin.error(`${device.name} 配对超时，请重试`);
    }
  }, 10000);
};

const isNumericType = (item: InspectionItemData) => {
  return item.dataType === 1;
};

const isCurrentValueNG = computed(() => {
  if (!currentInputItem.value || !tempInputValue.value) return false;

  if (isNumericType(currentInputItem.value)) {
    const val = Number(tempInputValue.value);
    const min = Number(currentInputItem.value.specDown);
    const max = Number(currentInputItem.value.specUp);
    return isNaN(val) || val < min || val > max;
  } else {
    return tempInputValue.value === "NG";
  }
});

const isLotsInProgress = computed(() => {
  const module = String(route.query.module || "").trim();
  if (module !== "receiving") return false;
  const lotsStatus = Number(route.query.lotsStatus);
  return lotsStatus === 1;
});

const isCellReadOnly = (item: InspectionItemData, index: number) => {
  if (!isLotsInProgress.value) return false;
  return !!getTestDataValue(item, index);
};

const openInputModal = (item: InspectionItemData, index: number) => {
  if (!measuringDeviceGroups.value.length) {
    fetchMeasuringDeviceList();
  }
  const wasVisible = inputModalVisible.value;
  const isSameItem = currentInputItem.value?.standardId === item.standardId;
  if (!isSameItem) {
    selectedMeasuringDevice.value = "";
    resetAutoPairing();
  }
  if (isCellReadOnly(item, index)) {
    MessagePlugin.warning("录入中状态下已录入的数据不可修改");
    return;
  }
  currentInputItem.value = item;
  currentInputIndex.value = index;
  inputModalTitle.value = `${item.standardName} - 试料 ${index}`;

  const existingVal = getTestDataValue(item, index);
  if (existingVal) {
    tempInputValue.value = isNumericType(item)
      ? Number(existingVal)
      : existingVal;
    if (isNumericType(item)) {
      keyboardInputValue.value = existingVal;
    }
  } else {
    tempInputValue.value = null;
    keyboardInputValue.value = "";
  }

  showVirtualKeyboard.value = false;

  if (inputModeMemory.value[item.standardId]) {
    inputMode.value = inputModeMemory.value[item.standardId];
  } else {
    inputMode.value = "manual";
  }
  if (!isNumericType(item)) {
    inputMode.value = "manual";
  }

  isReading.value = false;
  if (inputMode.value === "auto" && !wasVisible) {
    resetAutoPairing();
  }
  inputModalVisible.value = true;
};

const closeInputModal = () => {
  console.log("[MQTT] 关闭模态框，清理资源");
  inputModalVisible.value = false;
  currentInputItem.value = null;
  tempInputValue.value = null;

  keyboardInputValue.value = "";
  showVirtualKeyboard.value = false;

  disconnectMqtt();
  resetAutoPairing();
};

watch(
  selectedMeasuringDevice,
  (val, oldVal) => {
    console.log("[MQTT] 检查设备变更:", {
      from: oldVal || "(空)",
      to: val || "(空)",
    });
    selectedMeasuringDeviceMeta.value =
      measuringDeviceMetaMap.value.get(String(val)) || null;
    resetAutoPairing();
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  console.log("[MQTT] 组件卸载，清理连接");
  disconnectMqtt();
});

const confirmInput = async () => {
  if (
    inputMode.value === "manual" &&
    isNumericType(currentInputItem.value!) &&
    keyboardInputValue.value
  ) {
    tempInputValue.value = Number(keyboardInputValue.value);
  }

  if (currentInputItem.value && tempInputValue.value !== null) {
    if (selectedMeasuringDevice.value) {
      const meta = selectedMeasuringDeviceMeta.value;
      if (meta) {
        currentInputItem.value.devTypeName = meta.deviceTypeName;
        currentInputItem.value.devSn = meta.deviceNumber;
      } else {
        currentInputItem.value.devTypeName = selectedMeasuringDevice.value;
        currentInputItem.value.devSn = "";
      }
    }

    const valStr = String(tempInputValue.value);
    if (currentInputItem.value.dataType === 2) {
      if (!currentInputItem.value.data[currentInputIndex.value - 1]) {
        currentInputItem.value.data[currentInputIndex.value - 1] = {
          dataId: 0,
          name: "",
          number: "",
          okng: 0,
        };
      }
      currentInputItem.value.data[currentInputIndex.value - 1].number = "";
      currentInputItem.value.data[currentInputIndex.value - 1].okng =
        valStr === "NG" ? 2 : 1;
    } else {
      setTestDataValue(currentInputItem.value, currentInputIndex.value, valStr);
      validateInput(currentInputItem.value, currentInputIndex.value);
    }

    const taskIdStr = String(route.query.taskId || "").trim();
    if (taskIdStr) {
      const module = String(route.query.module || "").trim();
      const type = module === "shipping" ? 2 : module === "process" ? 3 : 1;
      const lotsStatus = Number(route.query.lotsStatus);
      const lotId = Number(taskIdStr);
      if (!Number.isFinite(lotId)) {
        MessagePlugin.error("任务ID无效，无法提交");
        return;
      }

      for (let i = 1; i <= currentInputItem.value.dataNum; i++) {
        validateInput(currentInputItem.value, i);
      }

      const devId =
        selectedMeasuringDeviceMeta.value?.deviceId ??
        currentInputItem.value.devTypeId ??
        0;
      const dataList: TestDatum[] = Array.from(
        { length: currentInputItem.value.dataNum },
        (_, idx) => {
          const d = currentInputItem.value!.data?.[idx];
          return {
            dataId: d?.dataId ?? 0,
            name: d?.name ?? "",
            number: d?.number ?? "",
            okng: d?.okng ?? 0,
          };
        },
      );

      inputSubmitting.value = true;
      try {
        if (lotsStatus === 4) {
          await updateProLotsData({
            id: lotId,
            type,
            devId,
            standardId: currentInputItem.value.standardId,
            dataList,
          });
        } else {
          await addProLotsData({
            id: lotId,
            type,
            devId,
            data: [
              {
                standardId: currentInputItem.value.standardId,
                dataList,
              },
            ],
          });
        }
      } catch (e) {
        console.error("addProLotsData failed:", e);
        MessagePlugin.error("提交失败，请重试");
        return;
      } finally {
        inputSubmitting.value = false;
      }
    }

    if (currentInputIndex.value < currentInputItem.value.dataNum) {
      let nextIndex = currentInputIndex.value + 1;
      while (
        nextIndex <= currentInputItem.value.dataNum &&
        isCellReadOnly(currentInputItem.value, nextIndex)
      ) {
        nextIndex += 1;
      }
      if (nextIndex > currentInputItem.value.dataNum) {
        closeInputModal();
        return;
      }
      setTimeout(() => {
        openInputModal(currentInputItem.value!, nextIndex);
        if (
          inputMode.value === "auto" &&
          isNumericType(currentInputItem.value!)
        ) {
          console.log("[MQTT] 下一个试料，等待量具传输数据...");
        }
      }, 300);
    } else {
      closeInputModal();
    }
  }
};

const activeMenu = ref("inspection");
const selectedDate = ref(new Date().toISOString().slice(0, 10));
const sidebarCollapsed = ref(false);
const submitting = ref(false);
const loading = ref(false);

const inspectionData = ref<InspectionItemData[]>([]);
const inspectionImages = ref<string[]>([]);

const imageViewerVisible = ref(false);
const imageViewerIndex = ref(0);

const currentDevice = computed(() => deviceStore.device);

const okCount = computed(
  () => inspectionData.value.filter((item) => isItemOK(item)).length,
);
const ngCount = computed(
  () => inspectionData.value.filter((item) => isItemNG(item)).length,
);

const maxDataNum = computed(() => {
  if (inspectionData.value.length === 0) return 5;
  return Math.max(...inspectionData.value.map((item) => item.dataNum));
});

const getAbsoluteUrl = (url: string): string => {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;

  // @ts-ignore
  if (import.meta.env?.DEV) {
    return url;
  }

  const savedUrl =
    localStorage.getItem("serverUrl")?.trim() || "http://192.168.0.204:8246";
  const base =
    savedUrl.startsWith("http://") || savedUrl.startsWith("https://")
      ? savedUrl
      : `http://${savedUrl}`;

  const normalizedBase = base.replace(/\/$/, "");
  if (url.startsWith("/")) return `${normalizedBase}${url}`;
  return `${normalizedBase}/${url}`;
};

const getItemJudgment = (item: InspectionItemData): "OK" | "NG" | "" => {
  if (!item.data || item.data.length === 0) return "";

  const allEntered =
    item.data.length >= item.dataNum &&
    item.data.every((d) => {
      if (item.dataType === 2) return d.okng === 1 || d.okng === 2;
      return d.number !== "";
    });
  if (!allEntered) return "";

  let hasNG = false;
  for (let i = 1; i <= item.dataNum; i++) {
    if (getDatumOkng(item, i) === 2) {
      hasNG = true;
      break;
    }
  }
  return hasNG ? "NG" : "OK";
};

const isItemOK = (item: InspectionItemData): boolean => {
  return getItemJudgment(item) === "OK";
};

const isItemNG = (item: InspectionItemData): boolean => {
  return getItemJudgment(item) === "NG";
};

const getTestDataValue = (item: InspectionItemData, index: number): string => {
  if (!item.data || item.data.length < index) return "";
  const datum = item.data[index - 1];
  if (!datum) return "";
  if (datum.number) return datum.number;
  if (item.dataType === 2) {
    if (datum.okng === 1) return "OK";
    if (datum.okng === 2) return "NG";
  }
  return "";
};

const setTestDataValue = (
  item: InspectionItemData,
  index: number,
  value: string,
) => {
  if (!item.data[index - 1]) {
    item.data[index - 1] = {
      dataId: 0,
      name: "",
      number: value,
      okng: 0,
    };
  } else {
    item.data[index - 1].number = value;
  }
};

const getTestDataStatus = (
  item: InspectionItemData,
  index: number,
): "OK" | "NG" => {
  if (!item.data || item.data.length < index) return "OK";
  return getDatumOkng(item, index) === 2 ? "NG" : "OK";
};

const getDatumOkng = (item: InspectionItemData, index: number): number => {
  if (!item.data || item.data.length < index) return 0;
  const datum = item.data[index - 1];
  if (!datum) return 0;

  if (item.dataType === 1) {
    const value = datum.number;
    if (!value) return datum.okng ?? 0;

    const numValue = parseFloat(value);
    const specUp = parseFloat(item.specUp);
    const specDown = parseFloat(item.specDown);

    if (isNaN(numValue) || isNaN(specUp) || isNaN(specDown))
      return datum.okng ?? 0;
    return numValue < specDown || numValue > specUp ? 2 : 1;
  }

  return datum.okng ?? 0;
};

const validateInput = (item: InspectionItemData, index: number) => {
  const value = getTestDataValue(item, index);
  if (!value) return;

  if (isNumericType(item)) {
    const numValue = parseFloat(value);
    const specUp = parseFloat(item.specUp);
    const specDown = parseFloat(item.specDown);

    if (!isNaN(numValue) && !isNaN(specUp) && !isNaN(specDown)) {
      item.data[index - 1].okng =
        numValue < specDown || numValue > specUp ? 2 : 1;
    }
  } else {
    item.data[index - 1].okng = value === "NG" ? 2 : 1;
  }
};

const loadInspectionData = async () => {
  loading.value = true;
  try {
    const taskIdStr = String(route.query.taskId || "").trim();
    const module = String(route.query.module || "").trim();
    const type = module === "shipping" ? 2 : module === "process" ? 3 : 1;

    if (taskIdStr) {
      const data: InspectionData = await getProLotsInspectionData(
        Number(taskIdStr),
        type,
      );
      inspectionData.value = (data?.Info?.data || []).map((item) => {
        const dataNum = Number(item.dataNum) || item.data?.length || 0;
        item.dataNum = dataNum;
        if (!Array.isArray(item.data)) item.data = [];
        while (item.data.length < dataNum) {
          item.data.push({ dataId: 0, name: "", number: "", okng: 0 });
        }
        for (let i = 1; i <= dataNum; i++) {
          validateInput(item, i);
        }
        return item;
      });
      inspectionImages.value = (data?.Info?.imgs || []).map(getAbsoluteUrl);
      return;
    }

    if (currentDevice.value?.id) {
      const data = await getInspectionData(
        currentDevice.value.id,
        selectedDate.value,
      );
      inspectionData.value = (data?.Info?.data || []).map((item) => {
        const dataNum = Number(item.dataNum) || item.data?.length || 0;
        item.dataNum = dataNum;
        if (!Array.isArray(item.data)) item.data = [];
        while (item.data.length < dataNum) {
          item.data.push({ dataId: 0, name: "", number: "", okng: 0 });
        }
        for (let i = 1; i <= dataNum; i++) {
          validateInput(item, i);
        }
        return item;
      });
      inspectionImages.value = (data?.Info?.imgs || []).map(getAbsoluteUrl);
      return;
    }

    inspectionData.value = [];
    inspectionImages.value = [];
  } catch (error) {
    console.error("Failed to load inspection data:", error);
    MessagePlugin.error("加载检测数据失败");
  } finally {
    loading.value = false;
  }
};

const openImageViewer = (index: number) => {
  imageViewerIndex.value = index;
  imageViewerVisible.value = true;
};

const handleSubmit = async () => {
  const taskIdStr = String(route.query.taskId || "").trim();
  const module = String(route.query.module || "").trim();
  const type = module === "shipping" ? 2 : module === "process" ? 3 : 1;

  const incompleteItems = inspectionData.value.filter(
    (item) => getItemJudgment(item) === "",
  );

  if (incompleteItems.length > 0) {
    MessagePlugin.warning(
      `还有 ${incompleteItems.length} 个检测项未完成，请继续填写`,
    );
    return;
  }

  submitting.value = true;
  try {
    if (taskIdStr) {
      const lotId = Number(taskIdStr);
      if (!Number.isFinite(lotId)) {
        MessagePlugin.error("任务ID无效，无法提交审批");
        return;
      }
      await commitProLotsToExamine({ id: lotId, type });
      MessagePlugin.success("提交审批成功");
      await router.push("/receiving-inspection");
    } else {
      if (!currentDevice.value) return;
      await submitInspectionData({
        deviceId: currentDevice.value.id,
        date: selectedDate.value,
        items: inspectionData.value,
      });
      MessagePlugin.success("提交成功");
    }
  } catch (error) {
    console.error("Failed to submit data:", error);
    MessagePlugin.error("提交失败，请重试");
  } finally {
    submitting.value = false;
  }
};

const handleBack = () => {
  const module = route.query.module;
  if (module === "receiving") {
    router.push("/receiving-inspection");
  } else if (module === "shipping") {
    router.push("/shipping-inspection");
  } else if (module === "process") {
    router.push("/process-inspection");
  } else {
    router.push("/receiving-inspection");
  }
};

const toggleSidebar = () => {
  sidebarCollapsed.value = !sidebarCollapsed.value;
};

onMounted(() => {
  loadInspectionData();
});
</script>

<style scoped>
.full-height {
  height: 100vh;
  overflow: hidden;
}

.sidebar {
  width: 220px;
  background: #ffffff;
  flex-shrink: 0;
  transition: width 0.3s ease;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.sidebar.collapsed {
  width: 72px;
}

.logo {
  height: 72px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 12px;
  border-bottom: 1px solid #e2e8f0;
  flex-shrink: 0;
  box-sizing: border-box;
  width: 100%;
}

.logo-brand {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo-icon-small {
  width: 36px;
  height: 36px;
  background: linear-gradient(135deg, #1a365d 0%, #2c5282 100%);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
}

.logo h2 {
  font-size: 17px;
  font-weight: 700;
  color: #1a202c;
  margin: 0;
}

.sidebar-toggle {
  width: 44px !important;
  height: 44px !important;
  min-width: 44px !important;
  padding: 0 !important;
  border-radius: 10px !important;
  color: #718096 !important;
  transition: all 0.2s ease !important;
}

.sidebar-toggle:hover {
  background: #f7fafc !important;
  color: #1a365d !important;
}

.sidebar.collapsed .logo {
  justify-content: center;
  padding: 0 12px;
}

.sidebar.collapsed .logo-brand {
  display: none;
}

.sidebar.collapsed .sidebar-toggle {
  margin: 0 auto;
}

.menu {
  flex: 1;
  overflow-y: auto;
  border: none !important;
  padding: 12px 12px;
  align-self: stretch;
  box-sizing: border-box;
  width: 100%;
}

.menu :deep(.t-menu) {
  height: 100%;
}

.menu :deep(.t-menu__content) {
  padding: 0;
}

.collapsed-actions {
  padding: 12px 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: center;
  border-top: 1px solid #e2e8f0;
  box-sizing: border-box;
  width: 100%;
}

.action-btn {
  width: 48px !important;
  height: 48px !important;
  min-width: 48px !important;
  padding: 0 !important;
  border-radius: 10px !important;
}

.content {
  display: flex;
  flex-direction: column;
  background: #f0f4f8;
  overflow: hidden;
  height: 100%;
  padding: 20px;
}

.table-wrapper {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  background: #ffffff;
  border-radius: 16px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #e2e8f0;
  flex-shrink: 0;
}

.table-title {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0;
  font-size: 17px;
  font-weight: 600;
  color: #1a202c;
}

.table-title .t-icon {
  color: #1a365d;
}

.table-stats {
  display: flex;
  gap: 16px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  background: #f7fafc;
  border-radius: 8px;
  font-size: 14px;
}

.stat-label {
  color: #718096;
}

.stat-value {
  font-weight: 600;
  color: #1a202c;
}

.stat-item.stat-ok {
  background: #f0fff4;
}

.stat-item.stat-ok .stat-value {
  color: #276749;
}

.stat-item.stat-ng {
  background: #fff5f5;
}

.stat-item.stat-ng .stat-value {
  color: #c53030;
}

.table-scroll {
  flex: 1;
  overflow: auto;
  padding: 0 24px 20px;
}

.inspection-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  font-size: 15px;
}

.inspection-table thead {
  position: sticky;
  top: 0;
  z-index: 10;
}

.inspection-table th {
  background: #f7fafc;
  padding: 14px 12px;
  text-align: center;
  border: none;
  border-bottom: 2px solid #e2e8f0;
  font-weight: 600;
  color: #4a5568;
  font-size: 14px;
  white-space: nowrap;
}

.inspection-table th:first-child {
  border-radius: 10px 0 0 0;
}

.inspection-table th:last-child {
  border-radius: 0 10px 0 0;
}

.inspection-table td {
  padding: 0;
  border: none;
  border-bottom: 1px solid #e2e8f0;
  background: #ffffff;
  transition: background 0.15s ease;
}

.inspection-table tbody tr:hover td {
  background: #f7fafc;
}

.inspection-table tbody tr.row-ok td {
  background: #f0fff4;
}

.inspection-table tbody tr.row-ok:hover td {
  background: #c6f6d5;
}

.inspection-table tbody tr.row-ng td {
  background: #fff5f5;
}

.inspection-table tbody tr.row-ng:hover td {
  background: #fed7d7;
}

.cell-no {
  text-align: center;
  font-weight: 600;
  color: #718096;
  padding: 14px 12px !important;
  width: 60px;
}

.cell-name {
  font-weight: 600;
  color: #1a202c;
  padding: 14px 12px !important;
  text-align: left;
}

.cell-spec,
.cell-spec-up,
.cell-spec-down {
  text-align: center;
  color: #4a5568;
  padding: 14px 8px !important;
}

.cell-method,
.cell-device-name,
.cell-data-num {
  text-align: center;
  color: #718096;
  padding: 14px 8px !important;
  font-size: 14px;
}

.cell-judgment {
  text-align: center;
  padding: 14px 8px !important;
}

.pending-dash {
  color: #cbd5e0;
  font-size: 18px;
}

.cell-input {
  padding: 8px !important;
  cursor: pointer;
}

.cell-input:hover {
  background: rgba(26, 54, 93, 0.05) !important;
}

.cell-input.is-readonly {
  cursor: not-allowed;
  background: #f7fafc !important;
}

.cell-empty {
  background: #fafbfc;
}

.input-display {
  width: 100%;
  height: 44px;
  line-height: 44px;
  text-align: center;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  cursor: pointer;
  background: #ffffff;
  transition: all 0.2s ease;
  font-weight: 600;
  font-size: 15px;
}

.input-display:hover {
  border-color: #1a365d;
  box-shadow: 0 2px 8px rgba(26, 54, 93, 0.1);
}

.cell-input.is-filled .input-display {
  border-color: #48bb78;
  background: #f0fff4;
}

.input-display.is-empty {
  color: #a0aec0;
  font-weight: 500;
  background: #f7fafc;
}

.input-display.is-error {
  border-color: #fc8181;
  background: #fff5f5;
  color: #c53030;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 0;
  color: #a0aec0;
  text-align: center;
}

.loading-state {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 0;
  color: #a0aec0;
  text-align: center;
  background: rgba(255, 255, 255, 0.95);
  z-index: 10;
}

.empty-icon {
  width: 100px;
  height: 100px;
  background: #f7fafc;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24px;
}

.empty-icon .t-icon {
  color: #cbd5e0;
}

.empty-text {
  font-size: 18px;
  font-weight: 600;
  color: #718096;
  margin: 0 0 8px;
}

.empty-hint {
  font-size: 14px;
  color: #a0aec0;
  margin: 0;
}

.input-modal-content {
  padding: 8px 0;
}

.spec-info-card {
  background: linear-gradient(135deg, #f7fafc 0%, #edf2f7 100%);
  padding: 20px;
  border-radius: 14px;
  margin-bottom: 24px;
}

.spec-row {
  display: flex;
  gap: 32px;
}

.spec-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.spec-label {
  font-size: 13px;
  color: #718096;
  font-weight: 500;
}

.spec-value {
  font-size: 18px;
  font-weight: 700;
  color: #1a202c;
}

.spec-value.range {
  font-size: 16px;
  font-weight: 600;
  color: #2c5282;
}

.device-select-area {
  background: #f7fafc;
  padding: 20px;
  border-radius: 14px;
  margin-bottom: 24px;
}

.select-header {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 12px;
}

.required-star {
  color: #e53e3e;
  font-size: 16px;
  font-weight: 700;
}

.select-label {
  font-size: 15px;
  font-weight: 600;
  color: #1a202c;
}

.device-select {
  width: 100%;
  height: 56px !important;
  font-size: 16px !important;
}

.device-warning {
  color: #c05621;
  font-size: 13px;
  margin-top: 10px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.input-area {
  margin-bottom: 20px;
}

.input-mode-switch {
  margin-bottom: 20px;
  display: flex;
  justify-content: center;
}

.input-mode-switch :deep(.t-radio-button),
.input-mode-switch :deep(.t-radio-group .t-radio-button) {
  height: 52px !important;
  padding: 0 28px !important;
  font-size: 16px !important;
  font-weight: 600 !important;
  border: 2px solid #e2e8f0 !important;
  background: #ffffff !important;
  transition: all 0.25s ease !important;
  display: flex !important;
  align-items: center !important;
  gap: 8px !important;
}

.input-mode-switch :deep(.t-radio-button--checked),
.input-mode-switch :deep(.t-radio-group .t-radio-button--checked) {
  background: linear-gradient(135deg, #1a365d 0%, #2c5282 100%) !important;
  border-color: #1a365d !important;
  color: #ffffff !important;
  box-shadow: 0 4px 16px rgba(26, 54, 93, 0.3) !important;
}

.input-mode-switch :deep(.t-radio-button:not(.t-radio-button--checked):hover) {
  border-color: #1a365d !important;
  background: rgba(26, 54, 93, 0.05) !important;
}

.manual-input {
  display: flex;
  justify-content: center;
  padding: 16px 0;
}

.keyboard-input-area {
  position: relative;
  width: 100%;
  max-width: 480px;
}

.hidden-input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
}

.display-layer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #ffffff;
  border: 3px solid #1a365d;
  border-radius: 14px;
  padding: 20px 24px;
  width: 100%;
  cursor: pointer;
  transition: all 0.25s ease;
  box-shadow: 0 4px 16px rgba(26, 54, 93, 0.12);
}

.display-layer:hover {
  box-shadow: 0 6px 24px rgba(26, 54, 93, 0.18);
  transform: translateY(-2px);
}

.display-value {
  font-size: 28px;
  font-weight: 600;
  color: #a0aec0;
  flex: 1;
  text-align: center;
}

.display-value.has-value {
  color: #1a365d;
}

.clear-btn {
  color: #a0aec0 !important;
}

.clear-btn:hover {
  color: #e53e3e !important;
}

.auto-input {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 20px;
  background: #f7fafc;
  border-radius: 14px;
  border: 2px dashed #e2e8f0;
}

.auto-device-list {
  width: 100%;
}

.list-title {
  font-size: 14px;
  color: #718096;
  margin-bottom: 14px;
  font-weight: 600;
}

.auto-device-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: #ffffff;
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  margin-bottom: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.auto-device-item:hover {
  border-color: #1a365d;
  box-shadow: 0 4px 16px rgba(26, 54, 93, 0.1);
}

.auto-device-item.is-paired {
  border-color: #48bb78;
  background: #f0fff4;
}

.auto-device-item.is-timeout {
  border-color: #fc8181;
  background: #fff5f5;
}

.device-info {
  display: flex;
  align-items: center;
  gap: 14px;
}

.device-icon-wrapper {
  width: 44px;
  height: 44px;
  background: linear-gradient(135deg, #1a365d 0%, #2c5282 100%);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
}

.is-paired .device-icon-wrapper {
  background: linear-gradient(135deg, #276749 0%, #38a169 100%);
}

.device-name {
  font-size: 16px;
  font-weight: 600;
  color: #1a202c;
}

.device-no {
  font-size: 13px;
  color: #718096;
  margin-top: 2px;
}

.device-status {
  font-size: 14px;
  color: #718096;
}

.status-success {
  color: #276749;
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 600;
}

.status-error {
  color: #c53030;
  font-weight: 600;
}

.auto-reading-animation {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.reading-result {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 28px;
  font-weight: 700;
  color: #1a202c;
}

.reading-result.is-ng .value-text {
  color: #c53030;
}

.ok-icon {
  color: #276749;
}

.ng-icon {
  color: #c53030;
}

.status-indicator {
  margin-bottom: 24px;
}

.ok-button,
.ng-button {
  min-width: 120px !important;
  height: 60px !important;
  font-size: 22px !important;
  font-weight: 700 !important;
  border-radius: 14px !important;
}

.ok-button.t-radio-button--checked,
.ok-button.t-is-checked {
  background: linear-gradient(135deg, #276749 0%, #38a169 100%) !important;
  border-color: #276749 !important;
  box-shadow: 0 4px 16px rgba(39, 103, 73, 0.35) !important;
}

.ng-button.t-radio-button--checked,
.ng-button.t-is-checked {
  background: linear-gradient(135deg, #c53030 0%, #e53e3e 100%) !important;
  border-color: #c53030 !important;
  box-shadow: 0 4px 16px rgba(197, 48, 48, 0.35) !important;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 16px;
  margin-top: 28px;
  padding-top: 20px;
  border-top: 1px solid #e2e8f0;
}

.cancel-btn {
  min-width: 120px;
  height: 52px !important;
  font-size: 16px !important;
  border-radius: 12px !important;
}

.confirm-btn {
  min-width: 140px;
  height: 52px !important;
  font-size: 17px !important;
  font-weight: 600 !important;
  border-radius: 12px !important;
  background: linear-gradient(135deg, #1a365d 0%, #2c5282 100%) !important;
  border: none !important;
  box-shadow: 0 4px 16px rgba(26, 54, 93, 0.3) !important;
}

.confirm-btn:hover:not(:disabled) {
  box-shadow: 0 6px 24px rgba(26, 54, 93, 0.4) !important;
}

.large-input-dialog :deep(.t-dialog__header) {
  font-size: 22px !important;
  font-weight: 700 !important;
  padding: 24px 28px !important;
  border-bottom: 1px solid #e2e8f0;
}

.large-input-dialog :deep(.t-dialog__body) {
  padding: 24px 28px !important;
}

.large-input-dialog :deep(.t-dialog__close-btn) {
  width: 44px !important;
  height: 44px !important;
  top: 20px !important;
  right: 20px !important;
}

@media screen and (max-width: 1200px) {
  .sidebar {
    width: 200px;
  }

  .sidebar.collapsed {
    width: 64px;
  }

  .content {
    padding: 16px;
  }

  .table-header {
    padding: 16px 20px;
  }

  .table-scroll {
    padding: 0 20px 16px;
  }
}

@media screen and (max-width: 992px) {
  .sidebar {
    width: 180px;
  }

  .sidebar.collapsed {
    width: 60px;
  }

  .table-stats {
    display: none;
  }

  .spec-row {
    flex-direction: column;
    gap: 16px;
  }
}

@media screen and (max-width: 768px) {
  .sidebar {
    position: absolute;
    z-index: 1000;
    height: 100%;
    transform: translateX(-100%);
    width: 240px !important;
    box-shadow: 4px 0 20px rgba(0, 0, 0, 0.15);
  }

  .sidebar:not(.collapsed) {
    transform: translateX(0);
  }

  .sidebar.collapsed {
    transform: translateX(-100%);
    width: 60px !important;
  }

  .content {
    padding: 12px;
  }

  .table-header {
    padding: 12px 16px;
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .table-scroll {
    padding: 0 12px 12px;
  }

  .inspection-table {
    font-size: 13px;
  }

  .inspection-table th {
    padding: 10px 6px;
    font-size: 12px;
  }

  .cell-name {
    padding: 10px 8px !important;
  }

  .input-display {
    height: 36px;
    line-height: 36px;
    font-size: 13px;
    border-radius: 6px;
  }

  .spec-info-card {
    padding: 16px;
  }

  .spec-value {
    font-size: 16px;
  }

  .device-select-area {
    padding: 16px;
  }

  .modal-actions {
    flex-direction: column;
  }

  .cancel-btn,
  .confirm-btn {
    width: 100%;
    min-width: unset !important;
  }
}

@media screen and (max-height: 600px) and (orientation: landscape) {
  .sidebar {
    width: 60px !important;
  }

  .logo-brand,
  .menu :deep(.t-menu__item-text) {
    display: none;
  }

  .content {
    padding: 10px;
  }

  .table-header {
    padding: 10px 16px;
    margin-bottom: 10px;
  }

  .input-display {
    height: 32px;
    line-height: 32px;
    font-size: 12px;
  }
}
</style>
