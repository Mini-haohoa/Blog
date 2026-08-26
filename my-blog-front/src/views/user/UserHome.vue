<template>
  <AppHeader />
  <main id="main-content" class="page" tabindex="-1">
    <div v-if="user" class="card profile-card">
      <div class="profile-head">
        <img v-if="user.avatar" :src="user.avatar" :alt="user.nickname || user.username" class="avatar" />
        <div v-else class="avatar-fallback" aria-hidden="true">
          {{ (user.nickname || user.username || 'U')[0] }}
        </div>
        <div class="profile-info">
          <h2 class="name">{{ user.nickname || user.username }}</h2>
          <p class="meta">@{{ user.username }} · 注册于 {{ formatDate(user.createdAt) }}</p>
          <p v-if="user.bio" class="bio">{{ user.bio }}</p>
        </div>
      </div>
    </div>

    <div class="card">
      <h3 class="section-title">
        <Icon name="article" :size="16" />
        发布的文章
        <span class="count">({{ articles.length }})</span>
      </h3>
      <ArticleCard v-for="a in articles" :key="a.id" :article="a" />
      <div v-if="!loading && articles.length === 0" class="empty">
        <Icon name="article" :size="32" />
        <p>该用户还没有发布文章</p>
      </div>
    </div>
    <AppFooter />
  </main>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import AppHeader from '@/components/AppHeader.vue';
import AppFooter from '@/components/AppFooter.vue';
import ArticleCard from '@/components/ArticleCard.vue';
import Icon from '@/components/Icon.vue';
import { userApi } from '@/api';

const route = useRoute();
const user = ref(null);
const articles = ref([]);
const loading = ref(false);

const load = async () => {
  loading.value = true;
  try {
    const id = Number(route.params.id);
    user.value = await userApi.getById(id);
    const data = await userApi.getArticles(id, { page: 1, pageSize: 50 });
    articles.value = data.list;
  } finally {
    loading.value = false;
  }
};

const formatDate = (d) => {
  if (!d) return '';
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

watch(() => route.params.id, load);
onMounted(load);
</script>

<style scoped>
.page {
  max-width: 900px;
  margin: 0 auto;
  padding: 0 4vw 40px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.page:focus { outline: none; }

.profile-card {
  padding: 30px;
}

.profile-head {
  display: flex;
  gap: 20px;
  align-items: center;
}

.avatar,
.avatar-fallback {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
  border: 3px solid var(--color-border-strong);
}

.avatar-fallback {
  background: var(--color-primary);
  color: #fff;
  font-size: 28px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

[data-theme='dark'] .avatar-fallback {
  color: #0a0a0b;
}

.profile-info {
  flex: 1;
  min-width: 0;
}

.name {
  color: var(--color-text-strong);
  font-size: 20px;
  margin-bottom: 4px;
  font-weight: 600;
}

.meta {
  color: var(--color-text-fade);
  font-size: 13px;
}

.bio {
  color: var(--color-text-soft);
  margin-top: 8px;
  font-size: 14px;
  line-height: 1.6;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--color-text-strong);
  margin-bottom: 16px;
  font-size: 16px;
  font-weight: 600;
}

.section-title :deep(svg) {
  color: var(--color-text-mute);
}

.count {
  color: var(--color-text-fade);
  font-size: 14px;
  font-weight: 400;
}

.empty {
  text-align: center;
  padding: 40px 20px;
  color: var(--color-text-fade);
}

.empty :deep(svg) {
  margin-bottom: 10px;
  opacity: 0.5;
}
</style>