<template>
  <button
    class="theme-toggle"
    @click="toggle"
    :aria-label="isDark ? '切换到浅色主题' : '切换到深色主题'"
    :aria-pressed="isDark"
    :title="`当前：${isDark ? '深色' : '浅色'}`"
  >
    <Icon :name="isDark ? 'sun' : 'moon'" :size="18" />
  </button>
</template>

<script setup>
import { computed } from 'vue';
import { useThemeStore } from '@/stores/theme';
import Icon from './Icon.vue';

const themeStore = useThemeStore();
const isDark = computed(() => document.documentElement.getAttribute('data-theme') === 'dark');
const toggle = () => themeStore.toggle();
</script>

<style scoped>
.theme-toggle {
  width: 40px;          /* 提升至 40px，接近 iOS 44pt */
  height: 40px;
  border-radius: 50%;
  border: 1px solid var(--color-border-strong);
  background: var(--color-card);
  color: var(--color-text-soft);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.18s ease;
}

.theme-toggle:hover {
  background: var(--color-card-hover);
  color: var(--color-text-strong);
  border-color: var(--color-border-strong);
}

.theme-toggle:active {
  transform: scale(0.95);
}
</style>