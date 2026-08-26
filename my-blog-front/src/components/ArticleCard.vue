<template>
  <article class="article-card">
    <router-link
      v-if="article.cover"
      :to="`/p/${article.slug || article.id}`"
      class="cover"
      :aria-label="`阅读文章：${article.title}`"
    >
      <img
        :src="article.cover"
        :alt="article.title"
        loading="lazy"
        width="200"
        height="130"
      />
    </router-link>
    <div class="content">
      <h2 class="title">
        <router-link :to="`/p/${article.slug || article.id}`">
          {{ article.title }}
        </router-link>
      </h2>
      <div class="meta">
        <span v-if="article.publishedAt" class="meta-item">
          <Icon name="clock" :size="12" />
          {{ formatDate(article.publishedAt) }}
        </span>
        <span v-if="article.category?.name" class="meta-item">
          <Icon name="folder" :size="12" />
          {{ article.category.name }}
        </span>
        <span v-if="article.readingTime" class="meta-item">
          {{ article.readingTime }} 分钟
        </span>
      </div>
      <p v-if="article.summary" class="summary">{{ article.summary }}</p>
      <div class="footer">
        <div class="tags">
          <router-link
            v-for="tag in article.tags"
            :key="tag.id"
            :to="`/t/${tag.slug}`"
            class="tag"
            @click.stop
          >
            #{{ tag.name }}
          </router-link>
        </div>
        <div class="stats" aria-label="文章统计">
          <span class="stat-item" :title="`${article.viewCount || 0} 次阅读`">
            <Icon name="eye" :size="13" />
            {{ formatCount(article.viewCount) }}
          </span>
          <span class="stat-item" :title="`${article.likeCount || 0} 个赞`">
            <Icon name="heart" :size="13" />
            {{ formatCount(article.likeCount) }}
          </span>
          <span class="stat-item" :title="`${article.commentCount || 0} 条评论`">
            <Icon name="message" :size="13" />
            {{ formatCount(article.commentCount) }}
          </span>
        </div>
      </div>
    </div>
  </article>
</template>

<script setup>
import Icon from './Icon.vue';

defineProps({
  article: { type: Object, required: true },
});

const formatDate = (d) => {
  if (!d) return '';
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return '';
  // 使用本地时区格式化 YYYY-MM-DD
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

// 1.2k / 3.4w 这种紧凑显示
const formatCount = (n) => {
  if (!n) return '0';
  if (n < 1000) return String(n);
  if (n < 10000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return `${(n / 10000).toFixed(1).replace(/\.0$/, '')}w`;
};
</script>

<style scoped>
.article-card {
  display: flex;
  gap: 20px;
  padding: 22px 0;
  border-bottom: 1px solid var(--color-border);
  transition: background 0.18s ease;
}

.article-card:last-child {
  border-bottom: none;
}

.cover {
  flex: 0 0 200px;
  height: 130px;
  border-radius: var(--radius-md);
  overflow: hidden;
  background: var(--color-card);
  display: block;
}

.cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease;
}

.cover:hover img {
  transform: scale(1.05);
}

.content {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.title {
  font-size: 18px;
  margin-bottom: 8px;
  font-weight: 500;
  line-height: 1.4;
}

.title a {
  color: var(--color-text-strong);
  transition: color 0.18s ease;
}

.title a:hover {
  color: var(--color-accent);
}

.meta {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  font-size: 12px;
  color: var(--color-text-fade);
  margin-bottom: 10px;
}

.meta-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.summary {
  color: var(--color-text-soft);
  font-size: 14px;
  line-height: 1.65;
  margin: 6px 0 12px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: auto;
  flex-wrap: wrap;
  gap: 8px;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.stats {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  font-size: 12px;
  color: var(--color-text-fade);
}

.stat-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

@media (max-width: 768px) {
  .article-card {
    flex-direction: column;
  }
  .cover {
    flex: 0 0 auto;
    width: 100%;
    height: 180px;
  }
}
</style>