<template>
  <div>
    <div class="toolbar">
      <select v-model="status" class="input" style="max-width:160px;">
        <option value="">全部</option>
        <option value="0">待审核</option>
        <option value="1">已通过</option>
        <option value="-1">垃圾</option>
      </select>
      <button class="btn" @click="load">查询</button>
    </div>

    <ul class="comment-list">
      <li v-for="c in list" :key="c.id" class="comment-item">
        <div class="c-head">
          <b>{{ c.user?.nickname || c.nickname || '匿名' }}</b>
          <span class="c-time">{{ formatDate(c.createdAt) }}</span>
          <span class="c-status" :class="`s-${c.status}`">{{ statusText(c.status) }}</span>
        </div>
        <div class="c-article">文章：{{ c.article?.title }}</div>
        <div class="c-content">{{ c.content }}</div>
        <div class="c-actions">
          <a v-if="c.status !== 1" @click="audit(c, 1)">通过</a>
          <a v-if="c.status !== 0" @click="audit(c, 0)">待审</a>
          <a v-if="c.status !== -1" @click="audit(c, -1)">垃圾</a>
          <a class="danger" @click="remove(c)">删除</a>
        </div>
      </li>
      <li v-if="list.length === 0" class="empty">暂无评论</li>
    </ul>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { commentApi } from '@/api';

const list = ref([]);
const status = ref('');

const load = async () => {
  const data = await commentApi.adminList({ status: status.value, page: 1, pageSize: 100 });
  list.value = data.list;
};

const audit = async (c, s) => {
  await commentApi.audit(c.id, { status: s });
  load();
};

const remove = async (c) => {
  if (!confirm('确定删除该评论？')) return;
  await commentApi.remove(c.id);
  load();
};

const statusText = (s) => ({ 1: '已通过', 0: '待审', '-1': '垃圾' }[s]);
const formatDate = (d) => d ? new Date(d).toLocaleString('zh-CN', { hour12: false }) : '';

onMounted(load);
</script>

<style scoped>
.toolbar { display: flex; gap: 10px; margin-bottom: 16px; }
.comment-list {
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  list-style: none;
  overflow: hidden;
}
.comment-item { padding: 14px 18px; border-bottom: 1px solid var(--color-border); }
.comment-item:last-child { border-bottom: none; }
.c-head { display: flex; align-items: center; gap: 10px; }
.c-head b { color: var(--color-text-strong); }
.c-time { font-size: 12px; color: var(--color-text-fade); }
.c-status {
  font-size: 11px;
  padding: 1px 6px;
  border-radius: 4px;
  margin-left: auto;
}
.s-1 { background: rgba(34, 197, 94, 0.15); color: #16a34a; }
.s-0 { background: rgba(234, 179, 8, 0.15); color: #ca8a04; }
.s-_1 { background: rgba(239, 68, 68, 0.15); color: #dc2626; }
.c-article { font-size: 12px; color: var(--color-text-mute); margin: 6px 0; }
.c-content { color: var(--color-text); line-height: 1.7; margin: 6px 0; }
.c-actions { margin-top: 8px; }
.c-actions a {
  font-size: 12px;
  color: var(--color-primary);
  cursor: pointer;
  margin-right: 12px;
}
.c-actions a.danger { color: #dc2626; }
.empty { padding: 40px; text-align: center; color: var(--color-text-fade); list-style: none; }
</style>