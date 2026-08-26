<template>
  <header class="app-header">
    <div class="header-wrap">
      <div class="brand">
        <router-link to="/" aria-label="返回首页">
          <span class="brand-mark">M</span>
          <span class="brand-text">{{ siteName }}</span>
        </router-link>
      </div>

      <nav class="nav" aria-label="主导航">
        <router-link to="/">首页</router-link>
        <router-link to="/archive">归档</router-link>
        <router-link to="/friends">友链</router-link>
        <router-link to="/about">关于</router-link>
      </nav>

      <div class="actions">
        <div class="search-wrap">
          <Icon name="search" :size="14" class="search-icon" />
          <input
            v-model="keyword"
            class="search-input"
            placeholder="搜索文章…"
            aria-label="搜索文章"
            @keyup.enter="goSearch"
          />
        </div>
        <ThemeToggle />
        <div
          v-if="userStore.isLogged"
          class="user-menu"
          @mouseenter="showDropdown"
          @mouseleave="scheduleHide"
          @focusin="showDropdown"
          @focusout="scheduleHide"
        >
          <button
            class="user-trigger"
            :aria-expanded="dropdownOpen"
            aria-haspopup="menu"
            :aria-label="`用户菜单：${userStore.user?.nickname || '当前用户'}`"
          >
            <img
              v-if="userStore.user?.avatar"
              :src="userStore.user.avatar"
              :alt="userStore.user.nickname || '用户头像'"
              class="avatar"
            />
            <span v-else class="avatar-fallback">
              {{ (userStore.user?.nickname || 'U')[0] }}
            </span>
          </button>
          <div
            class="user-dropdown"
            v-show="dropdownOpen"
            role="menu"
          >
            <router-link
              v-if="userStore.isAdmin"
              to="/admin"
              role="menuitem"
              @click="dropdownOpen = false"
            >
              <Icon name="settings" :size="14" /> 后台
            </router-link>
            <router-link
              :to="`/u/${userStore.user.id}`"
              role="menuitem"
              @click="dropdownOpen = false"
            >
              <Icon name="user" :size="14" /> 个人主页
            </router-link>
            <button class="dropdown-action" role="menuitem" @click="logout">
              <Icon name="logOut" :size="14" /> 退出
            </button>
          </div>
        </div>
        <router-link v-else to="/login" class="btn btn-ghost btn-sm">
          <Icon name="logIn" :size="14" /> 登录
        </router-link>
      </div>
    </div>
  </header>
</template>

<script setup>
import { ref, computed, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '@/stores/user';
import { useSiteStore } from '@/stores/site';
import { useToast } from '@/composables/useToast';
import ThemeToggle from './ThemeToggle.vue';
import Icon from './Icon.vue';

const router = useRouter();
const userStore = useUserStore();
const siteStore = useSiteStore();
const toast = useToast();

const keyword = ref('');
const siteName = computed(() => siteStore.siteName || '博客');

// 头像下拉框:鼠标进入立即显示,离开延迟 200ms 消失
const dropdownOpen = ref(false);
let hideTimer = null;

const showDropdown = () => {
  if (hideTimer) {
    clearTimeout(hideTimer);
    hideTimer = null;
  }
  dropdownOpen.value = true;
};

const scheduleHide = () => {
  if (hideTimer) clearTimeout(hideTimer);
  hideTimer = setTimeout(() => {
    dropdownOpen.value = false;
    hideTimer = null;
  }, 200);
};

onUnmounted(() => {
  if (hideTimer) clearTimeout(hideTimer);
});

const goSearch = () => {
  const q = keyword.value.trim();
  if (q) router.push({ path: '/search', query: { q } });
};

const logout = async () => {
  dropdownOpen.value = false;
  const ok = await toast.confirm('确定退出当前账号吗？', {
    title: '退出登录',
    okText: '退出',
    cancelText: '再想想',
    danger: true,
  });
  if (!ok) return;
  userStore.logout();
  toast.success('已退出登录');
  router.push('/');
};
</script>

<style scoped>
.app-header {
  width: 100%;
  padding: 18px 4vw;
  border-bottom: 1px solid var(--color-border);
  background: var(--color-card);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-radius: 0 0 20px 20px;
  position: sticky;
  top: 0;
  z-index: 100;
  box-shadow: var(--shadow-card);
}

.header-wrap {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1400px;
  margin: 0 auto;
  gap: 20px;
}

.brand a {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 600;
  color: var(--color-text-strong);
}

.brand-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background: var(--color-primary);
  color: #fff;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 700;
}

[data-theme='dark'] .brand-mark {
  color: #0a0a0b;
}

.nav {
  display: flex;
  gap: 4px;
}

.nav a {
  position: relative;
  display: inline-flex;
  align-items: center;
  min-height: 40px;
  padding: 0 14px;
  border-radius: var(--radius-md);
  color: var(--color-text-mute);
  font-size: 15px;
  transition: all 0.18s ease;
}

.nav a:hover {
  color: var(--color-text-strong);
  background: var(--color-card-hover);
}

.nav a.router-link-active {
  color: var(--color-text-strong);
  font-weight: 500;
}

.nav a.router-link-active::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 50%;
  transform: translateX(-50%);
  width: 16px;
  height: 2px;
  background: var(--color-primary);
  border-radius: 2px;
}

[data-theme='dark'] .nav a.router-link-active::after {
  background: var(--color-text-strong);
}

.actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.search-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  left: 12px;
  color: var(--color-text-fade);
  pointer-events: none;
}

.search-input {
  width: 200px;
  height: 40px;
  padding: 0 14px 0 34px;
  background: var(--color-card);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-md);
  color: var(--color-text);
  font-size: 13px;
  outline: none;
  transition: all 0.18s ease;
}

.search-input:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px var(--ring-color);
}

.search-input::placeholder {
  color: var(--color-text-fade);
}

.user-menu {
  position: relative;
}

.user-trigger {
  width: 40px;
  height: 40px;
  padding: 0;
  border-radius: 50%;
  border: 1px solid var(--color-border-strong);
  background: transparent;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.18s ease;
}

.user-trigger:hover {
  background: var(--color-card-hover);
  border-color: var(--color-border-strong);
}

.avatar,
.avatar-fallback {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
}

.avatar-fallback {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--color-primary);
  color: #fff;
  font-weight: 600;
  font-size: 14px;
}

[data-theme='dark'] .avatar-fallback {
  color: #0a0a0b;
}

.user-dropdown {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  min-width: 180px;
  background: var(--color-card);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-md);
  padding: 6px;
  box-shadow: var(--shadow-elevated);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  z-index: 110;
}

.user-dropdown a,
.dropdown-action {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 8px 12px;
  border: none;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-text);
  font-size: 14px;
  cursor: pointer;
  text-align: left;
  transition: all 0.15s ease;
}

.user-dropdown a:hover,
.dropdown-action:hover {
  background: var(--color-card-hover);
  color: var(--color-text-strong);
}

@media (max-width: 768px) {
  .nav { display: none; }
  .search-input { width: 140px; }
  .brand-text { display: none; }
}
</style>