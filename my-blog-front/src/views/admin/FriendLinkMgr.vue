<template>
  <div>
    <div class="toolbar">
      <select v-model="status" class="input" style="max-width:160px;">
        <option value="">全部</option>
        <option value="0">待审核</option>
        <option value="1">已通过</option>
      </select>
      <button class="btn" @click="load">查询</button>
    </div>
    <table class="data-table">
      <thead>
        <tr><th>名称</th><th>URL</th><th>描述</th><th>状态</th><th>排序</th><th>申请时间</th><th>操作</th></tr>
      </thead>
      <tbody>
        <tr v-for="l in list" :key="l.id">
          <td>{{ l.name }}</td>
          <td><a :href="l.url" target="_blank">{{ l.url }}</a></td>
          <td>{{ l.desc }}</td>
          <td>
            <span class="status" :class="`s-${l.status}`">{{ l.status === 1 ? '已通过' : '待审' }}</span>
          </td>
          <td>{{ l.sort }}</td>
          <td>{{ formatDate(l.createdAt) }}</td>
          <td>
            <a v-if="l.status !== 1" @click="audit(l, 1)">通过</a>
            <a v-if="l.status !== 0" @click="audit(l, 0)">待审</a>
            <a class="danger" @click="remove(l)">删除</a>
          </td>
        </tr>
        <tr v-if="list.length === 0"><td colspan="7" class="empty">暂无友链</td></tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { adminApi } from '@/api';

const list = ref([]);
const status = ref('');

const load = async () => {
  const data = await adminApi.friendLinks({ status: status.value });
  list.value = data;
};

const audit = async (l, s) => {
  await adminApi.auditFriendLink(l.id, { status: s, sort: l.sort });
  load();
};

const remove = async (l) => {
  if (!confirm(`删除友链「${l.name}」？`)) return;
  await adminApi.removeFriendLink(l.id);
  load();
};

const formatDate = (d) => d ? new Date(d).toISOString().slice(0, 10) : '-';

onMounted(load);
</script>

<style scoped>
.toolbar { display: flex; gap: 10px; margin-bottom: 16px; }
.data-table { width: 100%; border-collapse: collapse; background: var(--color-card); border: 1px solid var(--color-border); border-radius: 12px; overflow: hidden; }
.data-table th, .data-table td { padding: 12px 14px; text-align: left; font-size: 13px; border-bottom: 1px solid var(--color-border); }
.data-table th { background: var(--color-card-hover); color: var(--color-text-strong); font-weight: 500; }
.data-table a { color: var(--color-primary); cursor: pointer; margin-right: 8px; }
.data-table a.danger { color: #dc2626; }
.status { font-size: 11px; padding: 2px 8px; border-radius: 4px; }
.s-1 { background: rgba(34, 197, 94, 0.15); color: #16a34a; }
.s-0 { background: rgba(234, 179, 8, 0.15); color: #ca8a04; }
.empty { text-align: center; padding: 40px; color: var(--color-text-fade); }
</style>