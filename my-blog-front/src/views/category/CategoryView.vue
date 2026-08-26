<template>
  <AppHeader />
  <main id="main-content" class="page" tabindex="-1">
    <div class="card">
      <h1 class="page-title">
        <Icon name="folder" :size="20" />
        分类：<span class="slug">{{ slug }}</span>
      </h1>
      <ArticleCard v-for="a in list" :key="a.id" :article="a" />
      <div v-if="!loading && list.length === 0" class="empty">
        <Icon name="folder" :size="32" />
        <p>该分类暂无文章</p>
      </div>
      <Pagination
        v-if="total > pageSize"
        :page="page"
        :total="total"
        :page-size="pageSize"
        @change="changePage"
      />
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
import Pagination from '@/components/Pagination.vue';
import Icon from '@/components/Icon.vue';
import { categoryApi } from '@/api';

const route = useRoute();
const list = ref([]);
const total = ref(0);
const page = ref(1);
const pageSize = 10;
const slug = ref('');
const loading = ref(false);

const load = async () => {
  loading.value = true;
  try {
    slug.value = route.params.slug;
    const data = await categoryApi.articles(slug.value, { page: page.value, pageSize });
    list.value = data.list;
    total.value = data.total;
  } finally {
    loading.value = false;
  }
};

const changePage = (p) => {
  page.value = p;
  load();
};

watch(() => route.params.slug, () => {
  page.value = 1;
  load();
});
onMounted(load);
</script>

<style scoped>
.page {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 4vw 40px;
}

.page:focus { outline: none; }

.page-title {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--color-text-strong);
  margin-bottom: 24px;
  font-size: 22px;
  font-weight: 700;
}

.page-title :deep(svg) {
  color: var(--color-text-mute);
}

.slug {
  color: var(--color-accent);
  font-weight: 500;
}

.empty {
  text-align: center;
  padding: 60px 20px;
  color: var(--color-text-fade);
}

.empty :deep(svg) {
  margin-bottom: 12px;
  opacity: 0.5;
}
</style>