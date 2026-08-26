/**
 * 主题状态管理（浅色 / 深色 / 跟随系统）
 */
import { defineStore } from 'pinia';
import { ref } from 'vue';

const THEME_KEY = 'blog_theme';

export const useThemeStore = defineStore('theme', () => {
  const theme = ref(localStorage.getItem(THEME_KEY) || 'light'); // light | dark | system

  const applyTheme = (val) => {
    let actual = val;
    if (val === 'system') {
      actual = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    document.documentElement.setAttribute('data-theme', actual);
  };

  const init = () => {
    applyTheme(theme.value);
    // 监听系统主题变化
    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        if (theme.value === 'system') applyTheme('system');
      });
    }
  };

  const setTheme = (val) => {
    theme.value = val;
    localStorage.setItem(THEME_KEY, val);
    applyTheme(val);
  };

  const toggle = () => {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    setTheme(current === 'light' ? 'dark' : 'light');
  };

  return { theme, init, setTheme, toggle };
});