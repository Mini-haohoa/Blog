/**
 * 站点配置 store
 */
import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { statsApi } from '@/api';
import { useUserStore } from './user';

export const useSiteStore = defineStore('site', () => {
  const config = ref(null);
  const stats = ref(null);
  const loaded = ref(false);

  const fetchConfig = async () => {
    const userStore = useUserStore();
    if (!userStore.isAdmin) {
      stats.value = {
        articleCount: 0, categoryCount: 0, tagCount: 0,
        commentCount: 0, userCount: 0, runningDays: 1,
        siteName: '我的个人博客',
      };
      loaded.value = true;
      return;
    }
    try {
      const c = await statsApi.site();
      stats.value = c;
      loaded.value = true;
    } catch (e) {
      stats.value = {
        articleCount: 0, categoryCount: 0, tagCount: 0,
        commentCount: 0, userCount: 0, runningDays: 1,
        siteName: '我的个人博客',
      };
    }
  };

  const siteName = computed(() => stats.value?.siteName || '我的个人博客');
  const siteDescription = computed(() => stats.value?.siteDescription || '');

  return {
    config,
    stats,
    loaded,
    siteName,
    siteDescription,
    fetchConfig,
  };
});