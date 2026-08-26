<template>
  <div class="pagination">
    <a :class="{ disabled: page <= 1 }" @click="go(page - 1)">‹ 上一页</a>
    <span v-for="p in pages" :key="p" :class="{ active: p === page }" @click="go(p)">{{ p }}</span>
    <a :class="{ disabled: page >= totalPages }" @click="go(page + 1)">下一页 ›</a>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  page: { type: Number, required: true },
  total: { type: Number, required: true },
  pageSize: { type: Number, default: 10 },
});
const emit = defineEmits(['change']);

const totalPages = computed(() => Math.max(1, Math.ceil(props.total / props.pageSize)));

const pages = computed(() => {
  const cur = props.page;
  const last = totalPages.value;
  const arr = [];
  for (let i = Math.max(1, cur - 2); i <= Math.min(last, cur + 2); i += 1) arr.push(i);
  return arr;
});

const go = (p) => {
  if (p < 1 || p > totalPages.value || p === props.page) return;
  emit('change', p);
};
</script>

<style scoped>
.pagination {
  display: flex;
  justify-content: center;
  gap: 8px;
  padding: 30px 0 10px;
}
.pagination a,
.pagination span {
  display: inline-block;
  padding: 6px 12px;
  min-width: 36px;
  text-align: center;
  border: 1px solid var(--color-border);
  border-radius: 6px;
  color: var(--color-text-mute);
  cursor: pointer;
  font-size: 13px;
  transition: all 0.25s ease;
}
.pagination a:hover,
.pagination span.active {
  background: var(--color-primary);
  color: #fff;
  border-color: var(--color-primary);
}
.pagination a.disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
</style>