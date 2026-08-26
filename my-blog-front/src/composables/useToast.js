/**
 * 全局 Toast 提示 composable
 * 用法：
 *   import { useToast } from '@/composables/useToast';
 *   const toast = useToast();
 *   toast.success('已保存');
 *   toast.error('保存失败');
 *   const ok = await toast.confirm('确定删除吗？');
 */
import { reactive, readonly } from 'vue';

// 模块级单例（不依赖 Pinia，避免循环依赖）
const state = reactive({
  items: [],
});
let counter = 0;

const ICON_MAP = {
  success: 'checkCircle',
  error: 'alert',
  warning: 'warning',
  info: 'info',
};

const push = (message, options = {}) => {
  const id = ++counter;
  const { type = 'info', duration = 3500, dismissible = true } = options;
  state.items.push({
    id,
    message,
    type,
    dismissible,
  });
  if (duration > 0) {
    setTimeout(() => remove(id), duration);
  }
  return id;
};

const remove = (id) => {
  const idx = state.items.findIndex((t) => t.id === id);
  if (idx > -1) state.items.splice(idx, 1);
};

const success = (msg, opts) => push(msg, { ...opts, type: 'success' });
const error   = (msg, opts) => push(msg, { ...opts, type: 'error' });
const warning = (msg, opts) => push(msg, { ...opts, type: 'warning' });
const info    = (msg, opts) => push(msg, { ...opts, type: 'info' });

/**
 * 自定义确认对话框（替代 window.confirm）
 * 返回 Promise<boolean>
 */
const confirm = (message, { title = '确认操作', okText = '确定', cancelText = '取消', danger = false } = {}) => {
  return new Promise((resolve) => {
    const id = ++counter;
    const item = {
      id,
      type: 'confirm',
      title,
      message,
      okText,
      cancelText,
      danger,
      resolved: false,
      onResolve: (val) => {
        if (item.resolved) return;
        item.resolved = true;
        resolve(val);
        remove(id);
      },
    };
    state.items.push(item);
  });
};

export function useToast() {
  return {
    items: readonly(state).items,
    iconFor: (type) => ICON_MAP[type] || 'info',
    push,
    remove,
    success,
    error,
    warning,
    info,
    confirm,
  };
}