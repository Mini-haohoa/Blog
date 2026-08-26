<template>
  <AppHeader />
  <main id="main-content" class="page" tabindex="-1">
    <div class="card">
      <h2 class="page-title">
        <Icon name="link" :size="18" />
        友情链接
      </h2>
      <p class="hint">以下为站长精选的友情链接,欢迎互换交流。</p>
      <div class="link-grid">
        <a
          v-for="l in links"
          :key="l.id"
          :href="l.url"
          target="_blank"
          rel="noopener"
          class="link-card"
        >
          <img v-if="l.logo" :src="l.logo" :alt="l.name" class="link-logo" loading="lazy" />
          <div v-else class="link-logo-fallback" aria-hidden="true">{{ l.name[0] }}</div>
          <div class="link-info">
            <div class="link-name">{{ l.name }}</div>
            <div class="link-desc">{{ l.desc }}</div>
          </div>
          <Icon name="chevronRight" :size="14" class="link-arrow" />
        </a>
        <div v-if="!loading && links.length === 0" class="empty">
          <Icon name="link" :size="32" />
          <p>暂无友链</p>
        </div>
      </div>
    </div>

    <div class="card apply-card">
      <h3 class="apply-title">
        <Icon name="plus" :size="16" />
        申请友链
      </h3>
      <p class="hint">请先在贵站添加本站链接,然后填写以下表单:</p>
      <form @submit.prevent="apply" class="apply-form">
        <div class="field">
          <label for="friend-name">站点名称 <span class="req">*</span></label>
          <input
            id="friend-name"
            v-model="form.name"
            class="input"
            placeholder="例如：某人的博客"
            required
          />
        </div>
        <div class="field">
          <label for="friend-url">站点链接 <span class="req">*</span></label>
          <input
            id="friend-url"
            v-model="form.url"
            class="input"
            type="url"
            placeholder="https://example.com"
            required
          />
        </div>
        <div class="field">
          <label for="friend-logo">站点 Logo（可选）</label>
          <input
            id="friend-logo"
            v-model="form.logo"
            class="input"
            placeholder="https://example.com/logo.png"
          />
        </div>
        <div class="field">
          <label for="friend-desc">站点描述</label>
          <textarea
            id="friend-desc"
            v-model="form.desc"
            class="textarea"
            placeholder="一句话介绍你的站点"
            maxlength="200"
            rows="2"
          ></textarea>
        </div>
        <button type="submit" class="btn" :disabled="submitting">
          {{ submitting ? '提交中…' : '提交申请' }}
        </button>
      </form>
    </div>

    <AppFooter />
  </main>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import AppHeader from '@/components/AppHeader.vue';
import AppFooter from '@/components/AppFooter.vue';
import Icon from '@/components/Icon.vue';
import { friendlinkApi } from '@/api';
import { useToast } from '@/composables/useToast';

const links = ref([]);
const loading = ref(false);
const submitting = ref(false);
const form = reactive({ name: '', url: '', logo: '', desc: '' });
const toast = useToast();

const load = async () => {
  loading.value = true;
  try {
    links.value = await friendlinkApi.list();
  } catch (e) { /* ignore */ }
  finally { loading.value = false; }
};

const apply = async () => {
  if (!form.name.trim() || !form.url.trim()) {
    toast.warning('请填写站点名和链接');
    return;
  }
  submitting.value = true;
  try {
    await friendlinkApi.apply({ ...form });
    toast.success('申请已提交,等待审核');
    Object.assign(form, { name: '', url: '', logo: '', desc: '' });
  } catch (e) {
    toast.error(e.message || '提交失败');
  } finally {
    submitting.value = false;
  }
};

onMounted(load);
</script>

<style scoped>
.page {
  max-width: 1100px;
  margin: 0 auto;
  padding: 0 4vw 40px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.page:focus { outline: none; }

.page-title,
.apply-title {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--color-text-strong);
  margin-bottom: 12px;
  font-size: 20px;
  font-weight: 600;
}

.page-title :deep(svg),
.apply-title :deep(svg) {
  color: var(--color-text-mute);
}

.hint {
  color: var(--color-text-mute);
  font-size: 13px;
  margin-bottom: 18px;
}

.link-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 14px;
}

.link-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px;
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  transition: all 0.2s ease;
  position: relative;
}

.link-card:hover {
  transform: translateY(-2px);
  background: var(--color-card-hover);
  border-color: var(--color-border-strong);
  box-shadow: var(--shadow-card);
}

.link-logo,
.link-logo-fallback {
  flex: 0 0 44px;
  width: 44px;
  height: 44px;
  border-radius: 8px;
  object-fit: cover;
  flex-shrink: 0;
}

.link-logo-fallback {
  background: var(--color-primary);
  color: #fff;
  font-weight: 700;
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
}

[data-theme='dark'] .link-logo-fallback {
  color: #0a0a0b;
}

.link-info {
  flex: 1;
  min-width: 0;
}

.link-name {
  font-weight: 600;
  color: var(--color-text-strong);
  font-size: 15px;
  margin-bottom: 2px;
}

.link-desc {
  font-size: 12px;
  color: var(--color-text-mute);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.link-arrow {
  color: var(--color-text-fade);
  transition: transform 0.18s ease, color 0.18s ease;
}

.link-card:hover .link-arrow {
  color: var(--color-text-strong);
  transform: translateX(2px);
}

.empty {
  grid-column: 1 / -1;
  text-align: center;
  padding: 40px 20px;
  color: var(--color-text-fade);
}

.empty :deep(svg) {
  margin-bottom: 8px;
  opacity: 0.5;
}

.apply-card {
  padding: 30px;
}

.apply-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
  max-width: 500px;
}

.field label {
  display: block;
  margin-bottom: 6px;
  color: var(--color-text-soft);
  font-size: 13px;
  font-weight: 500;
}

.req {
  color: var(--color-danger);
}
</style>