<template>
  <div class="article-edit">
    <div class="toolbar">
      <button class="btn" :disabled="saving" @click="save">{{ saving ? '保存中…' : '保存' }}</button>
      <button class="btn btn-ghost" @click="saveAndPublish">保存并发布</button>
      <button class="btn btn-ghost" @click="back">返回列表</button>
    </div>

    <div class="card">
      <input v-model="form.title" class="input title-input" placeholder="文章标题" />
      <div class="meta-form">
        <input v-model="form.summary" class="input" placeholder="摘要（留空自动截取）" />
        <input v-model="form.cover" class="input" placeholder="封面 URL" />
        <select v-model="form.status" class="input">
          <option value="draft">草稿</option>
          <option value="published">发布</option>
        </select>
        <select v-model="form.categoryId" class="input">
          <option :value="null">未分类</option>
          <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
        </select>
      </div>

      <div class="tag-selector">
        <span v-for="t in tags" :key="t.id"
          class="tag"
          :class="{ active: form.tagIds.includes(t.id) }"
          @click="toggleTag(t.id)"
        >#{{ t.name }}</span>
      </div>

      <div class="editor-area">
        <textarea
          v-model="form.content"
          class="textarea md-input"
          placeholder="开始用 Markdown 写作…"
          rows="20"
        ></textarea>
        <div class="preview" v-html="renderedHtml"></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { marked } from 'marked';
import { articleApi, categoryApi, tagApi } from '@/api';
import { useToast } from '@/composables/useToast';

const route = useRoute();
const router = useRouter();
const toast = useToast();

const id = computed(() => route.params.id ? Number(route.params.id) : null);
const categories = ref([]);
const tags = ref([]);
const saving = ref(false);

const form = reactive({
  title: '',
  summary: '',
  cover: '',
  content: '',
  status: 'draft',
  categoryId: null,
  tagIds: [],
});

const renderedHtml = computed(() => {
  // 后端入库时会做 XSS 过滤，前端预览仅做基础 Markdown 渲染
  return marked.parse(form.content || '', { breaks: true });
});

const toggleTag = (tid) => {
  const i = form.tagIds.indexOf(tid);
  if (i >= 0) form.tagIds.splice(i, 1);
  else form.tagIds.push(tid);
};

const loadMeta = async () => {
  const [c, t] = await Promise.all([categoryApi.list(), tagApi.list()]);
  categories.value = c;
  tags.value = t;
};

const loadArticle = async () => {
  if (!id.value) return;
  try {
    const a = await articleApi.detail(id.value);
    Object.assign(form, {
      title: a.title,
      summary: a.summary || '',
      cover: a.cover || '',
      content: a.content,
      status: a.status,
      categoryId: a.categoryId,
      tagIds: a.tags?.map((t) => t.id) || [],
    });
  } catch (e) {
    toast.error('加载文章失败');
  }
};

const save = async (publish = false) => {
  if (!form.title.trim()) {
    toast.warning('请输入标题');
    return;
  }
  if (!form.content.trim()) {
    toast.warning('请输入内容');
    return;
  }
  saving.value = true;
  try {
    if (publish) form.status = 'published';
    if (id.value) {
      await articleApi.update(id.value, form);
      toast.success('已保存');
    } else {
      const a = await articleApi.create(form);
      router.replace(`/admin/articles/${a.id}/edit`);
      toast.success('已创建,继续编辑');
    }
  } catch (e) {
    toast.error(e.message || '保存失败');
  } finally {
    saving.value = false;
  }
};

const saveAndPublish = () => save(true);
const back = () => router.push('/admin/articles');

watch(() => route.params.id, loadArticle);
onMounted(async () => {
  await loadMeta();
  await loadArticle();
});
</script>

<style scoped>
.toolbar { display: flex; gap: 10px; margin-bottom: 16px; }
.title-input {
  font-size: 22px;
  padding: 14px;
  font-weight: 600;
  margin-bottom: 14px;
}
.meta-form {
  display: grid;
  grid-template-columns: 1fr 1fr 140px 160px;
  gap: 10px;
  margin-bottom: 14px;
}
.tag-selector {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 16px;
  padding: 10px;
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: 8px;
}
.tag-selector .tag {
  cursor: pointer;
  user-select: none;
}
.tag-selector .tag.active {
  background: var(--color-primary);
  color: #fff;
  border-color: var(--color-primary);
}
.editor-area {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  min-height: 600px;
}
.md-input {
  font-family: 'Cascadia Code', 'Consolas', monospace;
  font-size: 14px;
  line-height: 1.7;
  min-height: 600px;
}
.preview {
  padding: 16px;
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  overflow-y: auto;
  max-height: 800px;
  line-height: 1.8;
}
.preview :deep(h1), .preview :deep(h2), .preview :deep(h3) {
  color: var(--color-text-strong);
  margin: 16px 0 10px;
}
.preview :deep(p) { margin-bottom: 12px; }
.preview :deep(code) {
  background: var(--color-code-bg);
  padding: 2px 6px;
  border-radius: 4px;
}
.preview :deep(pre) {
  background: var(--color-code-bg);
  padding: 14px;
  border-radius: 8px;
  overflow-x: auto;
}
@media (max-width: 1024px) {
  .editor-area { grid-template-columns: 1fr; }
  .meta-form { grid-template-columns: 1fr; }
}
</style>