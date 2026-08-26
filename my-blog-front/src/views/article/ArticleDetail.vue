<template>
  <ReadingProgress target=".article-detail" />
  <AppHeader />
  <main id="main-content" class="article-detail" tabindex="-1">
    <nav class="back-nav" aria-label="文章导航">
      <button class="back-btn" @click="goBack" :aria-label="backLabel">
        <Icon name="arrowLeft" :size="14" /> {{ backLabel }}
      </button>
    </nav>

    <article v-if="article" class="card article-card">
      <header class="article-header">
        <h1 class="title">{{ article.title }}</h1>
        <div class="meta">
          <span v-if="article.author?.nickname" class="meta-item">
            <Icon name="user" :size="13" />
            {{ article.author.nickname }}
          </span>
          <span v-if="article.publishedAt" class="meta-item">
            <Icon name="clock" :size="13" />
            {{ formatDate(article.publishedAt) }}
          </span>
          <span v-if="article.category?.name" class="meta-item">
            <Icon name="folder" :size="13" />
            <router-link :to="`/c/${article.category.slug}`">
              {{ article.category.name }}
            </router-link>
          </span>
          <span class="meta-item">
            <Icon name="eye" :size="13" />
            {{ formatCount(article.viewCount) }} 阅读
          </span>
          <span v-if="article.readingTime" class="meta-item">
            <Icon name="clock" :size="13" />
            {{ article.readingTime }} 分钟
          </span>
        </div>
      </header>

      <figure v-if="article.cover" class="cover">
        <img
          :src="article.cover"
          :alt="article.title"
          loading="lazy"
        />
      </figure>

      <div v-if="article.tags?.length" class="tags">
        <router-link
          v-for="t in article.tags"
          :key="t.id"
          :to="`/t/${t.slug}`"
          class="tag"
        >
          #{{ t.name }}
        </router-link>
      </div>

      <!-- 正文 -->
      <div class="content markdown-body" v-html="article.htmlContent"></div>

      <!-- 操作栏 -->
      <div class="actions">
        <button
          class="like-btn"
          :class="{ liked }"
          :aria-pressed="liked"
          :aria-label="liked ? '取消点赞' : '点赞'"
          @click="toggleLike"
        >
          <Icon :name="liked ? 'heart' : 'heart'" :size="16" />
          <span>{{ liked ? '已点赞' : '点赞' }}</span>
          <span class="like-count">({{ formatCount(article.likeCount) }})</span>
        </button>

        <button
          class="action-btn"
          @click="copyLink"
          aria-label="复制文章链接"
        >
          <Icon name="copy" :size="16" />
          <span>{{ copied ? '已复制' : '复制链接' }}</span>
        </button>

        <button
          class="action-btn back-to-top"
          @click="scrollToTop"
          aria-label="返回顶部"
        >
          <Icon name="arrowUp" :size="16" />
          <span>顶部</span>
        </button>
      </div>
    </article>

    <!-- 文章未加载时显示骨架屏 -->
    <div v-else class="card skeleton-article">
      <div class="skeleton" style="height: 32px; width: 80%; margin-bottom: 16px;"></div>
      <div class="skeleton" style="height: 14px; width: 50%; margin-bottom: 28px;"></div>
      <div class="skeleton" style="height: 240px; width: 100%; margin-bottom: 28px; border-radius: 12px;"></div>
      <div class="skeleton" style="height: 14px; width: 100%; margin-bottom: 8px;"></div>
      <div class="skeleton" style="height: 14px; width: 95%; margin-bottom: 8px;"></div>
      <div class="skeleton" style="height: 14px; width: 70%;"></div>
    </div>

    <CommentSection v-if="article" :article-id="article.id" />

    <AppFooter />
  </main>
</template>

<script setup>
import { ref, onMounted, watch, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import AppHeader from '@/components/AppHeader.vue';
import AppFooter from '@/components/AppFooter.vue';
import CommentSection from '@/components/CommentSection.vue';
import Icon from '@/components/Icon.vue';
import ReadingProgress from '@/components/ReadingProgress.vue';
import { articleApi } from '@/api';
import { useToast } from '@/composables/useToast';

const route = useRoute();
const router = useRouter();
const toast = useToast();

const article = ref(null);
const liked = ref(false);
const copied = ref(false);

const backLabel = computed(() => {
  if (route.query.from === 'category') return '返回分类';
  if (route.query.from === 'tag') return '返回标签';
  if (route.query.from === 'search') return '返回搜索';
  return '返回上一页';
});

const goBack = () => {
  // 优先使用 referrer history；否则兜底回首页
  if (window.history.length > 1 && document.referrer && document.referrer.includes(window.location.host)) {
    router.back();
  } else {
    router.push('/');
  }
};

const load = async () => {
  try {
    const data = await articleApi.detail(route.params.idOrSlug);
    article.value = data;
    liked.value = !!data.liked;
  } catch (e) {
    toast.error('文章加载失败,请稍后再试');
  }
};

const toggleLike = async () => {
  if (!article.value) return;
  try {
    const result = await articleApi.like(article.value.id);
    liked.value = result.liked;
    if (typeof result.likeCount === 'number') {
      article.value.likeCount = result.likeCount;
    } else {
      article.value.likeCount += result.liked ? 1 : -1;
    }
    if (liked.value) toast.success('已点赞 ❤️');
  } catch (e) {
    toast.error(e.message || '点赞失败');
  }
};

const copyLink = async () => {
  try {
    await navigator.clipboard.writeText(window.location.href);
    copied.value = true;
    toast.success('链接已复制到剪贴板');
    setTimeout(() => { copied.value = false; }, 2000);
  } catch (e) {
    toast.error('复制失败,请手动复制地址栏链接');
  }
};

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const formatDate = (d) => {
  if (!d) return '';
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

const formatCount = (n) => {
  if (!n) return '0';
  if (n < 1000) return String(n);
  if (n < 10000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return `${(n / 10000).toFixed(1).replace(/\.0$/, '')}w`;
};

watch(() => route.params.idOrSlug, load);
onMounted(load);
</script>

<style scoped>
.article-detail {
  max-width: 860px;
  margin: 0 auto;
  padding: 0 4vw 40px;
}

.article-detail:focus { outline: none; }

.back-nav {
  margin-bottom: 18px;
}

.back-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  padding: 0 14px;
  background: transparent;
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-md);
  color: var(--color-text-mute);
  font-size: 13px;
  cursor: pointer;
  transition: all 0.18s ease;
}

.back-btn:hover {
  color: var(--color-text-strong);
  background: var(--color-card-hover);
  border-color: var(--color-border-strong);
}

.article-card {
  padding: 40px 36px 32px;
}

.article-header {
  margin-bottom: 24px;
}

.title {
  font-size: 30px;
  color: var(--color-text-strong);
  font-weight: 700;
  margin-bottom: 16px;
  line-height: 1.35;
  letter-spacing: -0.5px;
}

.meta {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  font-size: 13px;
  color: var(--color-text-fade);
}

.meta-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.meta-item a {
  color: var(--color-text-soft);
}

.meta-item a:hover {
  color: var(--color-accent);
}

.cover {
  margin: 0 0 24px;
  border-radius: var(--radius-lg);
  overflow: hidden;
  background: var(--color-card);
}

.cover img {
  width: 100%;
  max-height: 400px;
  object-fit: cover;
  display: block;
}

.tags {
  margin-bottom: 28px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

/* —— 正文 markdown 排版 —— */
.content {
  font-size: 16px;
  line-height: 1.85;
  color: var(--color-text);
  word-break: break-word;
}

.content :deep(h1),
.content :deep(h2),
.content :deep(h3) {
  color: var(--color-text-strong);
  margin: 32px 0 14px;
  font-weight: 600;
  line-height: 1.4;
}

.content :deep(h1) { font-size: 26px; }
.content :deep(h2) { font-size: 22px; }
.content :deep(h3) { font-size: 18px; }

.content :deep(p) {
  margin-bottom: 18px;
}

.content :deep(pre) {
  background: var(--color-code-bg);
  border: 1px solid var(--color-border);
  padding: 16px 18px;
  border-radius: var(--radius-md);
  overflow-x: auto;
  font-size: 14px;
  line-height: 1.55;
  margin: 18px 0;
}

.content :deep(code) {
  background: var(--color-code-bg);
  padding: 2px 7px;
  border-radius: 4px;
  font-size: 0.88em;
  font-family: 'SF Mono', Menlo, Consolas, monospace;
}

.content :deep(pre code) {
  background: transparent;
  padding: 0;
}

.content :deep(blockquote) {
  border-left: 3px solid var(--color-primary);
  padding: 10px 18px;
  background: var(--color-card);
  margin: 18px 0;
  color: var(--color-text-soft);
  border-radius: 0 var(--radius-md) var(--radius-md) 0;
  font-style: italic;
}

.content :deep(img) {
  max-width: 100%;
  border-radius: var(--radius-md);
  margin: 12px 0;
}

.content :deep(table) {
  border-collapse: collapse;
  width: 100%;
  margin: 18px 0;
  font-size: 14px;
}

.content :deep(th),
.content :deep(td) {
  border: 1px solid var(--color-border-strong);
  padding: 8px 12px;
  text-align: left;
}

.content :deep(th) {
  background: var(--color-card-hover);
  font-weight: 600;
}

/* —— 操作栏 —— */
.actions {
  margin-top: 32px;
  padding-top: 20px;
  border-top: 1px solid var(--color-border);
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.like-btn,
.action-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 40px;
  padding: 0 16px;
  background: var(--color-card);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-md);
  color: var(--color-text-soft);
  font-size: 14px;
  cursor: pointer;
  transition: all 0.18s ease;
}

.like-btn:hover,
.action-btn:hover {
  background: var(--color-card-hover);
  color: var(--color-text-strong);
  border-color: var(--color-border-strong);
}

.like-btn.liked {
  background: rgba(236, 72, 153, 0.08);
  border-color: var(--color-accent);
  color: var(--color-accent);
}

.like-btn.liked :deep(svg) {
  fill: var(--color-accent);
}

.like-btn:not(.liked) :deep(svg) {
  fill: none;
}

.like-count {
  color: var(--color-text-fade);
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}

.back-to-top {
  margin-left: auto;
}

.skeleton-article {
  padding: 40px 36px;
}

@media (max-width: 640px) {
  .article-card {
    padding: 28px 20px 24px;
  }
  .title { font-size: 24px; }
  .content { font-size: 15px; }
}
</style>