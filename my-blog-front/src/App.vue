<template>
  <!-- 键盘用户跳过导航直达主内容 -->
  <a class="skip-link" href="#main-content">跳转到主要内容</a>

  <router-view v-slot="{ Component, route }">
    <Suspense :key="route.path">
      <component :is="Component" v-if="Component" />
      <template #fallback>
        <div class="page-loading" role="status" aria-live="polite">加载中…</div>
      </template>
    </Suspense>
  </router-view>

  <!-- Toast 通知宿主 -->
  <ToastHost />
</template>

<script setup>
import { onMounted } from 'vue';
import { useThemeStore } from '@/stores/theme';
import ToastHost from '@/components/ToastHost.vue';

const themeStore = useThemeStore();

onMounted(() => {
  themeStore.init();
});
</script>

<style>
/* 全局样式，无需 scoped */
.page-loading {
  padding: 80px 0;
  text-align: center;
  color: var(--color-text-mute);
  font-size: 14px;
}
</style>