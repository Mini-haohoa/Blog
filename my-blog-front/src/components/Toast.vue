<!--
  轻量级 Toast 提示组件
  使用：
    import { useToast } from '@/components/Toast.vue';
    const toast = useToast();
    toast.success('保存成功');
    toast.error('操作失败');
-->
<template>
  <Teleport to="body">
    <div class="toast-stack" role="region" aria-live="polite" aria-label="通知">
      <transition-group name="toast" tag="div" style="display: contents;">
        <div
          v-for="t in items"
          :key="t.id"
          class="toast"
          :class="t.type"
          role="status"
        >
          <Icon :name="iconFor(t.type)" :size="16" />
          <span class="toast-msg">{{ t.message }}</span>
          <button
            v-if="t.dismissible"
            class="toast-close"
            @click="remove(t.id)"
            aria-label="关闭通知"
          >
            <Icon name="close" :size="14" />
          </button>
        </div>
      </transition-group>
    </div>
  </Teleport>
</template>

<script setup>
import { ref } from 'vue';
import Icon from './Icon.vue';

defineProps({});

const items = ref([]);
let counter = 0;

const iconFor = (type) => ({
  success: 'checkCircle',
  error: 'alert',
  warning: 'warning',
  info: 'info',
}[type] || 'info');

const push = (message, options = {}) => {
  const id = ++counter;
  const { type = 'info', duration = 3500, dismissible = true } = options;
  items.value.push({ id, message, type, dismissible });
  if (duration > 0) {
    setTimeout(() => remove(id), duration);
  }
  return id;
};

const remove = (id) => {
  const idx = items.value.findIndex((t) => t.id === id);
  if (idx > -1) items.value.splice(idx, 1);
};

const success = (msg, opts) => push(msg, { ...opts, type: 'success' });
const error   = (msg, opts) => push(msg, { ...opts, type: 'error' });
const warning = (msg, opts) => push(msg, { ...opts, type: 'warning' });
const info    = (msg, opts) => push(msg, { ...opts, type: 'info' });

const confirm = (message, { title = '确认', okText = '确定', cancelText = '取消', danger = false } = {}) => {
  return new Promise((resolve) => {
    const id = ++counter;
    items.value.push({
      id,
      type: 'confirm',
      message: `${title}：${message}`,
      dismissible: true,
      confirm: true,
      okText,
      cancelText,
      danger,
      resolve,
    });
    setTimeout(() => {
      // 5 秒未操作默认取消
      const item = items.value.find((t) => t.id === id);
      if (item && !item.resolved) {
        item.resolved = true;
        remove(id);
        resolve(false);
      }
    }, 5000);
  });
};

const resolveConfirm = (id, value) => {
  const item = items.value.find((t) => t.id === id);
  if (!item || item.resolved) return;
  item.resolved = true;
  item.resolve(value);
  remove(id);
};

defineExpose({ push, remove, success, error, warning, info, confirm, resolveConfirm });
</script>

<style scoped>
.toast-msg {
  flex: 1;
  line-height: 1.5;
}

.toast-close {
  background: transparent;
  border: none;
  color: var(--color-text-fade);
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  transition: color 0.15s ease, background 0.15s ease;
}

.toast-close:hover {
  color: var(--color-text-strong);
  background: var(--color-card-hover);
}

.toast-enter-active,
.toast-leave-active {
  transition: all 0.22s ease;
}

.toast-enter-from {
  opacity: 0;
  transform: translateY(-10px) scale(0.95);
}

.toast-leave-to {
  opacity: 0;
  transform: translateX(20px);
}
</style>