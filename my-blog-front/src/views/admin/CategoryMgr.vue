<template>
  <div>
    <div class="toolbar">
      <button class="btn" @click="openCreate">+ 新增分类</button>
    </div>
    <table class="data-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>名称</th>
          <th>Slug</th>
          <th>文章数</th>
          <th>排序</th>
          <th>操作</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="c in list" :key="c.id">
          <td>{{ c.id }}</td>
          <td>{{ c.name }}</td>
          <td><code>{{ c.slug }}</code></td>
          <td>{{ c.articleCount }}</td>
          <td>{{ c.sort }}</td>
          <td>
            <a @click="openEdit(c)">编辑</a>
            <a class="danger" @click="remove(c)">删除</a>
          </td>
        </tr>
      </tbody>
    </table>

    <!-- 编辑弹层 -->
    <div v-if="editing" class="modal-mask" @click.self="editing = null">
      <div class="modal card">
        <h3>{{ form.id ? '编辑分类' : '新增分类' }}</h3>
        <div class="field"><label>名称 *</label><input v-model="form.name" class="input" /></div>
        <div class="field"><label>Slug（留空自动生成）</label><input v-model="form.slug" class="input" /></div>
        <div class="field"><label>描述</label><input v-model="form.description" class="input" /></div>
        <div class="field"><label>排序</label><input v-model.number="form.sort" type="number" class="input" /></div>
        <div class="modal-actions">
          <button class="btn" @click="save">保存</button>
          <button class="btn btn-ghost" @click="editing = null">取消</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { categoryApi } from '@/api';
import { useToast } from '@/composables/useToast';

const list = ref([]);
const editing = ref(false);
const form = reactive({ id: null, name: '', slug: '', description: '', sort: 0 });
const toast = useToast();

const load = async () => { list.value = await categoryApi.list(); };

const openCreate = () => {
  editing.value = true;
  Object.assign(form, { id: null, name: '', slug: '', description: '', sort: 0 });
};

const openEdit = (c) => {
  editing.value = true;
  Object.assign(form, c);
};

const save = async () => {
  try {
    if (form.id) {
      await categoryApi.update(form.id, form);
      toast.success('分类已更新');
    } else {
      await categoryApi.create(form);
      toast.success('分类已创建');
    }
    editing.value = false;
    load();
  } catch (e) {
    toast.error(e.message || '操作失败');
  }
};

const remove = async (c) => {
  const ok = await toast.confirm(`删除分类「${c.name}」？关联文章将变为"未分类"`, {
    title: '删除分类',
    okText: '删除',
    cancelText: '取消',
    danger: true,
  });
  if (!ok) return;
  try {
    await categoryApi.remove(c.id);
    toast.success('分类已删除');
    load();
  } catch (e) {
    toast.error(e.message || '删除失败');
  }
};

onMounted(load);
</script>

<style scoped>
.toolbar { display: flex; gap: 10px; margin-bottom: 16px; }
.data-table {
  width: 100%;
  border-collapse: collapse;
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  overflow: hidden;
}
.data-table th, .data-table td {
  padding: 12px 14px;
  text-align: left;
  font-size: 13px;
  border-bottom: 1px solid var(--color-border);
}
.data-table th {
  background: var(--color-card-hover);
  color: var(--color-text-strong);
  font-weight: 500;
}
.data-table a { color: var(--color-primary); cursor: pointer; margin-right: 8px; }
.data-table a.danger { color: #dc2626; }
code { background: var(--color-code-bg); padding: 2px 6px; border-radius: 4px; font-size: 12px; }
.modal-mask {
  position: fixed; inset: 0;
  background: rgba(0,0,0,0.4);
  display: flex; align-items: center; justify-content: center;
  z-index: 200;
}
.modal { width: 420px; max-width: 90vw; padding: 24px; }
.modal h3 { color: var(--color-text-strong); margin-bottom: 18px; }
.field { margin-bottom: 12px; }
.field label { display: block; font-size: 13px; color: var(--color-text-mute); margin-bottom: 4px; }
.modal-actions { display: flex; gap: 8px; margin-top: 20px; }
</style>