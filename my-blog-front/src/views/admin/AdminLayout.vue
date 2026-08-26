<template>
  <div class="admin-layout">
    <aside class="sidebar" :class="{ collapsed }" :aria-label="collapsed ? '后台导航（已收起）' : '后台导航'">
      <div class="brand">
        <span class="brand-mark" aria-hidden="true">M</span>
        <span v-if="!collapsed" class="brand-text">博客后台</span>
      </div>

      <nav>
        <router-link to="/admin" exact-active-class="router-link-active">
          <Icon name="barChart" :size="16" />
          <span v-if="!collapsed">数据看板</span>
        </router-link>
        <router-link to="/admin/articles">
          <Icon name="article" :size="16" />
          <span v-if="!collapsed">文章管理</span>
        </router-link>
        <router-link to="/admin/categories">
          <Icon name="folder" :size="16" />
          <span v-if="!collapsed">分类管理</span>
        </router-link>
        <router-link to="/admin/tags">
          <Icon name="tag" :size="16" />
          <span v-if="!collapsed">标签管理</span>
        </router-link>
        <router-link to="/admin/comments">
          <Icon name="message" :size="16" />
          <span v-if="!collapsed">评论管理</span>
        </router-link>
        <router-link to="/admin/users">
          <Icon name="users" :size="16" />
          <span v-if="!collapsed">用户管理</span>
        </router-link>
        <router-link to="/admin/friend-links">
          <Icon name="link" :size="16" />
          <span v-if="!collapsed">友链审核</span>
        </router-link>
        <router-link to="/admin/settings">
          <Icon name="settings" :size="16" />
          <span v-if="!collapsed">站点设置</span>
        </router-link>

        <div class="divider"></div>

        <router-link to="/">
          <Icon name="home" :size="16" />
          <span v-if="!collapsed">返回前台</span>
        </router-link>
        <button class="nav-action" @click="logout">
          <Icon name="logOut" :size="16" />
          <span v-if="!collapsed">退出登录</span>
        </button>
      </nav>

      <button
        class="collapse-btn"
        @click="collapsed = !collapsed"
        :aria-label="collapsed ? '展开侧栏' : '收起侧栏'"
        :aria-expanded="!collapsed"
      >
        <Icon :name="collapsed ? 'chevronRight' : 'chevronLeft'" :size="14" />
      </button>
    </aside>

    <main class="content">
      <header class="topbar">
        <h2>{{ $route.meta.title || '后台' }}</h2>
        <div class="user-info" v-if="userStore.user">
          <Icon name="user" :size="14" />
          {{ userStore.user.nickname }}
        </div>
      </header>
      <div class="page-wrap">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '@/stores/user';
import { useToast } from '@/composables/useToast';
import Icon from '@/components/Icon.vue';

const collapsed = ref(false);
const router = useRouter();
const userStore = useUserStore();
const toast = useToast();

const logout = async () => {
  const ok = await toast.confirm('确定退出当前账号吗？', {
    title: '退出登录',
    okText: '退出',
    cancelText: '再想想',
    danger: true,
  });
  if (!ok) return;
  userStore.logout();
  toast.success('已退出');
  router.push('/');
};
</script>

<style scoped>
.admin-layout {
  display: flex;
  min-height: 100vh;
  background: var(--color-bg);
}

.sidebar {
  width: 210px;
  background: var(--color-card);
  border-right: 1px solid var(--color-border);
  padding: 18px 0;
  position: fixed;
  top: 0;
  bottom: 0;
  left: 0;
  overflow-y: auto;
  transition: width 0.25s ease;
  z-index: 50;
}

.sidebar.collapsed { width: 64px; }

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 18px 18px;
  border-bottom: 1px solid var(--color-border);
  margin-bottom: 12px;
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
  flex-shrink: 0;
}

[data-theme='dark'] .brand-mark { color: #0a0a0b; }

.brand-text {
  font-size: 15px;
  font-weight: 600;
  color: var(--color-text-strong);
  white-space: nowrap;
  overflow: hidden;
}

nav {
  display: flex;
  flex-direction: column;
  padding: 0 10px;
  gap: 2px;
}

nav a,
.nav-action {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 40px;
  padding: 0 12px;
  border-radius: var(--radius-md);
  color: var(--color-text-mute);
  font-size: 14px;
  cursor: pointer;
  background: transparent;
  border: none;
  text-align: left;
  width: 100%;
  transition: all 0.18s ease;
}

nav a:hover,
.nav-action:hover {
  background: var(--color-card-hover);
  color: var(--color-text-strong);
}

nav a.router-link-active {
  background: var(--color-primary);
  color: #fff;
}

[data-theme='dark'] nav a.router-link-active {
  color: #0a0a0b;
}

nav a :deep(svg),
.nav-action :deep(svg) {
  flex-shrink: 0;
}

.divider {
  height: 1px;
  background: var(--color-border);
  margin: 12px 10px;
}

.collapse-btn {
  position: absolute;
  bottom: 20px;
  right: -14px;
  width: 28px;
  height: 28px;
  padding: 0;
  border-radius: 50%;
  border: 1px solid var(--color-border-strong);
  background: var(--color-card);
  color: var(--color-text-mute);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.18s ease;
}

.collapse-btn:hover {
  background: var(--color-card-hover);
  color: var(--color-text-strong);
}

.content {
  flex: 1;
  margin-left: 210px;
  transition: margin-left 0.25s ease;
  min-height: 100vh;
}

.sidebar.collapsed + .content {
  margin-left: 64px;
}

.topbar {
  position: sticky;
  top: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 28px;
  background: var(--color-card);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--color-border);
  z-index: 40;
}

.topbar h2 {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text-strong);
}

.user-info {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--color-text-mute);
}

.page-wrap {
  padding: 24px;
}

@media (max-width: 768px) {
  .sidebar { width: 64px; }
  .sidebar .brand-text,
  .sidebar nav a span:not(:deep(svg)) { display: none; }
  .sidebar .nav-action span { display: none; }
  .content { margin-left: 64px; }
  .page-wrap { padding: 16px; }
}
</style>