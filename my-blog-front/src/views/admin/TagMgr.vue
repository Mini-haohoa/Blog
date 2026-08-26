<template>
  <div>
    <div class="toolbar">
      <input v-model="newName" class="input" placeholder="新标签名" style="max-width:200px;" />
      <button class="btn" @click="create">+ 新增</button>
    </div>
    <div class="tag-list">
      <div v-for="t in list" :key="t.id" class="tag-item">
        <span>#{{ t.name }} ({{ t.articleCount }})</span>
        <a class="danger" @click="remove(t)">删除</a>
      </div>
      <div v-if="list.length === 0" class="empty">暂无标签</div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { tagApi } from '@/api';
import { useToast } from '@/composables/useToast';

const list = ref([]);
const newName = ref('');
const toast = useToast();

const load = async () => { list.value = await tagApi.list(); };

const create = async () => {
  const name = newName.value.trim();
  if (!name) {
    toast.warning('请输入标签名');
    return;
  }
  try {
    await tagApi.create({ name });
    newName.value = '';
    toast.success('标签已创建');
    load();
  } catch (e) {
    toast.error(e.message || '创建失败');
  }
};

const remove = async (t) => {
  const ok = await toast.confirm(`删除标签「${t.name}」?`, {
    title: '删除标签',
    okText: '删除',
    danger: true,
  });
  if (!ok) return;
  try {
    await tagApi.remove(t.id);
    toast.success('标签已删除');
    load();
  } catch (e) {
    toast.error(e.message || '删除失败');
  }
};

onMounted(load);
</script>

<style scoped>
.toolbar { display: flex; gap: 10px; margin-bottom: 16px; }
.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  padding: 16px;
}
.tag-item {
  background: var(--color-card-hover);
  border: 1px solid var(--color-border);
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 13px;
  display: flex;
  align-items: center;
  gap: 8px;
}
.tag-item .danger {
  color: #dc2626;
  font-size: 12px;
  cursor: pointer;
}
.empty { width: 100%; text-align: center; color: var(--color-text-fade); padding: 20px; }
</style>