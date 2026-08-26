<template>
  <div>
    <div class="toolbar">
      <input v-model="keyword" class="input" placeholder="搜索用户..." style="max-width:240px;" />
      <button class="btn" @click="load">查询</button>
    </div>
    <table class="data-table">
      <thead>
        <tr>
          <th>ID</th><th>用户名</th><th>昵称</th><th>邮箱</th><th>角色</th><th>状态</th><th>注册时间</th><th>操作</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="u in list" :key="u.id">
          <td>{{ u.id }}</td>
          <td>{{ u.username }}</td>
          <td>{{ u.nickname }}</td>
          <td>{{ u.email }}</td>
          <td>
            <select :value="u.role" class="input" style="width:100px;padding:4px;" @change="changeRole(u, $event.target.value)">
              <option value="user">用户</option>
              <option value="admin">管理员</option>
            </select>
          </td>
          <td>
            <span :class="u.status === 1 ? 'on' : 'off'">{{ u.status === 1 ? '正常' : '禁言' }}</span>
            <a @click="toggleStatus(u)">{{ u.status === 1 ? '禁言' : '解禁' }}</a>
          </td>
          <td>{{ formatDate(u.createdAt) }}</td>
          <td>
            <a @click="resetPwd(u)">重置密码</a>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { adminApi } from '@/api';
import { useToast } from '@/composables/useToast';

const list = ref([]);
const keyword = ref('');
const toast = useToast();

const load = async () => {
  try {
    const data = await adminApi.users({ keyword: keyword.value, page: 1, pageSize: 100 });
    list.value = data.list || [];
  } catch (e) {
    console.error('[UserMgr] 加载失败:', e);
    toast.error(e.message || '加载用户列表失败');
  }
};

const changeRole = async (u, role) => {
  try {
    await adminApi.updateUser(u.id, { role });
    toast.success(`已将 ${u.username} 设为 ${role === 'admin' ? '管理员' : '普通用户'}`);
    load();
  } catch (e) {
    toast.error(e.message || '修改失败');
  }
};

const toggleStatus = async (u) => {
  const next = u.status === 1 ? 0 : 1;
  try {
    await adminApi.updateUser(u.id, { status: next });
    toast.success(next === 1 ? `${u.username} 已解禁` : `${u.username} 已禁言`);
    load();
  } catch (e) {
    toast.error(e.message || '操作失败');
  }
};

const resetPwd = async (u) => {
  const ok = await toast.confirm(
    `为用户「${u.username}」重置密码？\n\n新密码将设为：123456\n（用户下次登录后可自行修改）`,
    {
      title: '重置密码',
      okText: '确认重置',
      cancelText: '取消',
      danger: true,
    },
  );
  if (!ok) return;
  try {
    await adminApi.resetPassword(u.id, { newPassword: '123456' });
    toast.success(`密码已重置为 123456`, { duration: 6000 });
  } catch (e) {
    toast.error(e.message || '重置失败');
  }
};

const formatDate = (d) => {
  if (!d) return '-';
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return '-';
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

onMounted(load);
</script>

<style scoped>
.toolbar { display: flex; gap: 10px; margin-bottom: 16px; }
.data-table { width: 100%; border-collapse: collapse; background: var(--color-card); border: 1px solid var(--color-border); border-radius: 12px; overflow: hidden; }
.data-table th, .data-table td { padding: 12px 14px; text-align: left; font-size: 13px; border-bottom: 1px solid var(--color-border); }
.data-table th { background: var(--color-card-hover); color: var(--color-text-strong); font-weight: 500; }
.data-table a { color: var(--color-primary); cursor: pointer; margin-left: 6px; }
.on { color: #16a34a; }
.off { color: #dc2626; }
</style>