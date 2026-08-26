<template>
  <div class="admin-articles">
    <div class="toolbar">
      <input v-model="keyword" class="input" placeholder="搜索标题..." style="max-width: 240px;" />
      <select v-model="status" class="input" style="max-width: 140px;">
        <option value="">全部状态</option>
        <option value="published">已发布</option>
        <option value="draft">草稿</option>
        <option value="archived">已归档</option>
      </select>
      <button class="btn" @click="load">查询</button>
      <router-link to="/admin/articles/new" class="btn" style="margin-left: auto;">+ 写新文章</router-link>
    </div>

    <table class="data-table">
      <thead>
        <tr>
          <th>标题</th>
          <th>作者</th>
          <th>分类</th>
          <th>状态</th>
          <th>阅读</th>
          <th>评论</th>
          <th>发布时间</th>
          <th>操作</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="a in list" :key="a.id">
          <td>
            <router-link :to="`/p/${a.slug || a.id}`" target="_blank">{{ a.title }}</router-link>
          </td>
          <td>{{ a.author?.nickname || a.author?.username }}</td>
          <td>{{ a.category?.name || '-' }}</td>
          <td>
            <span class="status" :class="`s-${a.status}`">{{ statusText(a.status) }}</span>
          </td>
          <td>{{ a.viewCount }}</td>
          <td>{{ a.commentCount }}</td>
          <td>{{ formatDate(a.publishedAt || a.createdAt) }}</td>
          <td>
            <router-link :to="`/admin/articles/${a.id}/edit`">编辑</router-link>
            <a class="danger" @click="remove(a)">删除</a>
          </td>
        </tr>
        <tr v-if="list.length === 0">
          <td colspan="8" class="empty">暂无文章</td>
        </tr>
      </tbody>
    </table>

    <Pagination :page="page" :total="total" :page-size="pageSize" @change="(p) => { page = p; load(); }" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { adminApi, articleApi } from '@/api';
import Pagination from '@/components/Pagination.vue';
import { useToast } from '@/composables/useToast';

const list = ref([]);
const total = ref(0);
const page = ref(1);
const pageSize = 20;
const keyword = ref('');
const status = ref('');
const toast = useToast();

const load = async () => {
  try {
    const data = await adminApi.articles({
      page: page.value, pageSize, keyword: keyword.value, status: status.value,
    });
    list.value = data.list;
    total.value = data.total;
  } catch (e) {
    toast.error(e.message || '加载失败');
  }
};

const remove = async (a) => {
  const ok = await toast.confirm(`确定删除文章「${a.title}」吗?此操作不可恢复`, {
    title: '删除文章',
    okText: '删除',
    cancelText: '取消',
    danger: true,
  });
  if (!ok) return;
  try {
    await articleApi.remove(a.id);
    toast.success('文章已删除');
    load();
  } catch (e) {
    toast.error(e.message || '删除失败');
  }
};

const statusText = (s) => ({ published: '已发布', draft: '草稿', archived: '已归档' }[s] || s);
const formatDate = (d) => {
  if (!d) return '-';
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return '-';
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

onMounted(load);
</script>

<style scoped>
.toolbar {
  display: flex;
  gap: 10px;
  margin-bottom: 18px;
  flex-wrap: wrap;
}
.data-table {
  width: 100%;
  border-collapse: collapse;
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  overflow: hidden;
}
.data-table th,
.data-table td {
  padding: 12px 14px;
  text-align: left;
  border-bottom: 1px solid var(--color-border);
  font-size: 13px;
}
.data-table th {
  background: var(--color-card-hover);
  color: var(--color-text-strong);
  font-weight: 500;
}
.data-table tbody tr:hover {
  background: var(--color-card-hover);
}
.data-table a {
  color: var(--color-primary);
  cursor: pointer;
  margin-right: 8px;
}
.data-table a.danger {
  color: #dc2626;
}
.status {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 4px;
}
.s-published { background: rgba(34, 197, 94, 0.15); color: #16a34a; }
.s-draft { background: rgba(234, 179, 8, 0.15); color: #ca8a04; }
.s-archived { background: rgba(148, 163, 184, 0.2); color: var(--color-text-mute); }
.empty { text-align: center; padding: 40px; color: var(--color-text-fade); }
</style>