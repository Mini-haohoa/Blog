<!--
  Toast 渲染宿主组件
  放置在 App.vue 中，作为 toast 的 UI 出口
-->
<template>
  <Teleport to="body">
    <div class="toast-stack" role="region" aria-live="polite" aria-label="通知">
      <transition-group name="toast" tag="div" style="display: contents;">
        <!-- 普通 toast -->
        <div
          v-for="t in plainToasts"
          :key="t.id"
          class="toast"
          :class="t.type"
          role="status"
        >
          <Icon :name="toast.iconFor(t.type)" :size="16" />
          <span class="toast-msg">{{ t.message }}</span>
          <button
            v-if="t.dismissible"
            class="toast-close"
            @click="toast.remove(t.id)"
            aria-label="关闭通知"
          >
            <Icon name="close" :size="14" />
          </button>
        </div>

        <!-- 确认对话框 -->
        <div
          v-for="t in confirmToasts"
          :key="t.id"
          class="toast confirm"
          role="alertdialog"
          :aria-labelledby="`confirm-title-${t.id}`"
          :aria-describedby="`confirm-msg-${t.id}`"
        >
          <div class="confirm-body">
            <div :id="`confirm-title-${t.id}`" class="confirm-title">{{ t.title }}</div>
            <div :id="`confirm-msg-${t.id}`" class="confirm-msg">{{ t.message }}</div>
          </div>
          <div class="confirm-actions">
            <button class="btn btn-sm btn-ghost" @click="t.onResolve(false)">
              {{ t.cancelText }}
            </button>
            <button
              class="btn btn-sm"
              :class="t.danger ? 'btn-danger' : ''"
              @click="t.onResolve(true)"
            >
              {{ t.okText }}
            </button>
          </div>
        </div>
      </transition-group>
    </div>
  </Teleport>
</template>

<script setup>
import { computed } from 'vue';
import Icon from './Icon.vue';
import { useToast } from '@/composables/useToast';

const toast = useToast();

const plainToasts = computed(() => toast.items.filter((t) => t.type !== 'confirm'));
const confirmToasts = computed(() => toast.items.filter((t) => t.type === 'confirm'));
</script>

<style scoped>
.toast-msg {
  flex: 1;
  line-height: 1.5;
}

.toast.confirm {
  flex-direction: column;
  align-items: stretch;
  min-width: 320px;
  gap: 12px;
}

.confirm-body {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.confirm-title {
  font-weight: 600;
  color: var(--color-text-strong);
  font-size: 14px;
}

.confirm-msg {
  color: var(--color-text-soft);
  font-size: 13px;
  line-height: 1.55;
}

.confirm-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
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
  transform: translateY(-10px) scale(0.96);
}

.toast-leave-to {
  opacity: 0;
  transform: translateX(20px);
}
</style>